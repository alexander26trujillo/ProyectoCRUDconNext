import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';

// ==========================================
// GET /api/productos/[id]
// Obtener un producto
// ==========================================
export async function GET(request, context) {
  try {
    const { id } = await context.params;

    const [productos] = await pool.query(
      `
      SELECT
        p.id_producto AS id,
        p.nombre_producto AS nombre,
        p.categoria_producto AS categoria,
        p.precio_producto AS precio,
        p.observaciones_producto AS observaciones,
        p.id_proveedor,
        p.id_usuario,
        pr.nombre_proveedor,
        u.nombre_usuario
      FROM productos p

      LEFT JOIN proveedores pr
        ON p.id_proveedor = pr.id_proveedor

      LEFT JOIN usuarios u
        ON p.id_usuario = u.id_usuario

      WHERE p.id_producto = ?
      `,
      [id]
    );

    if (productos.length === 0) {
      return NextResponse.json(
        {
          error: 'Producto no encontrado',
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(productos[0]);

  } catch (error) {
    console.error('Error al obtener producto:', error);

    return NextResponse.json(
      {
        error: 'Error al obtener el producto',
      },
      {
        status: 500,
      }
    );
  }
}


// ==========================================
// PUT /api/productos/[id]
// Actualizar producto
// ==========================================
export async function PUT(request, context) {
  try {
    const { id } = await context.params;

    const body = await request.json();

    if (
      !body.nombre ||
      !body.categoria ||
      body.precio === undefined ||
      body.id_proveedor === undefined ||
      body.id_proveedor === null ||
      body.id_usuario === undefined ||
      body.id_usuario === null
    ) {
      return NextResponse.json(
        {
          error:
            'Nombre, categoría, proveedor, usuario y precio son obligatorios',
        },
        {
          status: 400,
        }
      );
    }

    // ==========================================
    // Verificar que el proveedor exista
    // ==========================================
    const [proveedor] = await pool.query(
      `
      SELECT id_proveedor
      FROM proveedores
      WHERE id_proveedor = ?
      `,
      [Number(body.id_proveedor)]
    );

    if (proveedor.length === 0) {
      return NextResponse.json(
        {
          error: 'El proveedor no existe',
        },
        {
          status: 404,
        }
      );
    }

    // ==========================================
    // Verificar que el usuario exista
    // ==========================================
    const [usuario] = await pool.query(
      `
      SELECT id_usuario
      FROM usuarios
      WHERE id_usuario = ?
      `,
      [Number(body.id_usuario)]
    );

    if (usuario.length === 0) {
      return NextResponse.json(
        {
          error: 'El usuario no existe',
        },
        {
          status: 404,
        }
      );
    }

    // ==========================================
    // Actualizar producto
    // ==========================================
    const [resultado] = await pool.query(
      `
      UPDATE productos
      SET
        nombre_producto = ?,
        categoria_producto = ?,
        precio_producto = ?,
        id_proveedor = ?,
        id_usuario = ?
      WHERE id_producto = ?
      `,
      [
        body.nombre,
        body.categoria,
        body.precio,
        Number(body.id_proveedor),
        Number(body.id_usuario),
        id,
      ]
    );

    if (resultado.affectedRows === 0) {
      return NextResponse.json(
        {
          error: 'Producto no encontrado',
        },
        {
          status: 404,
        }
      );
    }

    // ==========================================
    // Obtener producto actualizado
    // ==========================================
    const [productos] = await pool.query(
      `
      SELECT
        p.id_producto AS id,
        p.nombre_producto AS nombre,
        p.categoria_producto AS categoria,
        p.precio_producto AS precio,
        p.observaciones_producto AS observaciones,
        p.id_proveedor,
        p.id_usuario,
        pr.nombre_proveedor,
        u.nombre_usuario
      FROM productos p

      LEFT JOIN proveedores pr
        ON p.id_proveedor = pr.id_proveedor

      LEFT JOIN usuarios u
        ON p.id_usuario = u.id_usuario

      WHERE p.id_producto = ?
      `,
      [id]
    );

    return NextResponse.json(productos[0]);

  } catch (error) {
    console.error('Error al actualizar producto:', error);

    return NextResponse.json(
      {
        error: 'Error al actualizar el producto',
        detalle: error.message,
      },
      {
        status: 500,
      }
    );
  }
}


// ==========================================
// DELETE /api/productos/[id]
// Eliminar producto
// ==========================================
export async function DELETE(request, context) {
  const connection = await pool.getConnection();

  try {
    const { id } = await context.params;

    await connection.beginTransaction();

    // Primero eliminamos el registro de stock
    await connection.query(
      `
      DELETE FROM stock
      WHERE id_producto = ?
      `,
      [id]
    );

    // Después eliminamos el producto
    const [resultado] = await connection.query(
      `
      DELETE FROM productos
      WHERE id_producto = ?
      `,
      [id]
    );

    if (resultado.affectedRows === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          error: 'Producto no encontrado',
        },
        {
          status: 404,
        }
      );
    }

    await connection.commit();

    return NextResponse.json({
      mensaje: 'Producto eliminado correctamente',
    });

  } catch (error) {
    await connection.rollback();

    console.error('Error al eliminar producto:', error);

    return NextResponse.json(
      {
        error:
          'No se puede eliminar el producto porque tiene información relacionada.',
        detalle: error.message,
      },
      {
        status: 500,
      }
    );

  } finally {
    connection.release();
  }
}