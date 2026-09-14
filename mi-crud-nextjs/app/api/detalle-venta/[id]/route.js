import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';


// ==========================================
// GET /api/detalle-venta/[id]
// Obtener un detalle específico
// ==========================================
export async function GET(request, context) {
  try {
    const { id } = await context.params;

    const [detalles] = await pool.query(
      `
      SELECT
        d.id_detalle,
        d.id_venta,
        d.id_producto,
        d.cantidad,
        d.precio_unitario,
        d.detalle,

        v.cliente,
        p.nombre_producto AS producto

      FROM detalle_venta d

      INNER JOIN ventas v
        ON d.id_venta = v.id_venta

      INNER JOIN productos p
        ON d.id_producto = p.id_producto

      WHERE d.id_detalle = ?
      `,
      [id]
    );

    if (detalles.length === 0) {
      return NextResponse.json(
        {
          error:
            'Detalle de venta no encontrado',
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(
      detalles[0]
    );

  } catch (error) {
    console.error(
      'Error al obtener detalle:',
      error
    );

    return NextResponse.json(
      {
        error:
          'Error al obtener el detalle de venta',
        detalle: error.message,
      },
      {
        status: 500,
      }
    );
  }
}


// ==========================================
// PUT /api/detalle-venta/[id]
// Actualizar un detalle
// ==========================================
export async function PUT(request, context) {
  try {
    const { id } = await context.params;

    const body = await request.json();

    console.log(
      'Datos recibidos para editar detalle:',
      body
    );

    // ======================================
    // VALIDAR DATOS
    // ======================================

    if (
      body.id_venta === undefined ||
      body.id_venta === null ||
      body.id_producto === undefined ||
      body.id_producto === null ||
      body.cantidad === undefined ||
      body.cantidad === null ||
      body.precio_unitario === undefined ||
      body.precio_unitario === null
    ) {
      return NextResponse.json(
        {
          error:
            'Venta, producto, cantidad y precio unitario son obligatorios',
        },
        {
          status: 400,
        }
      );
    }

    // ======================================
    // COMPROBAR QUE EXISTE
    // ======================================

    const [existente] = await pool.query(
      `
      SELECT id_detalle
      FROM detalle_venta
      WHERE id_detalle = ?
      `,
      [id]
    );

    if (existente.length === 0) {
      return NextResponse.json(
        {
          error:
            'Detalle de venta no encontrado',
        },
        {
          status: 404,
        }
      );
    }

    // ======================================
    // ACTUALIZAR
    // ======================================

    await pool.query(
      `
      UPDATE detalle_venta

      SET
        id_venta = ?,
        id_producto = ?,
        cantidad = ?,
        precio_unitario = ?,
        detalle = ?

      WHERE id_detalle = ?
      `,
      [
        Number(body.id_venta),
        Number(body.id_producto),
        Number(body.cantidad),
        Number(body.precio_unitario),
        body.detalle || null,
        id,
      ]
    );

    // ======================================
    // OBTENER ACTUALIZADO
    // ======================================

    const [detalleActualizado] =
      await pool.query(
        `
        SELECT
          d.id_detalle,
          d.id_venta,
          d.id_producto,
          d.cantidad,
          d.precio_unitario,
          d.detalle,

          v.cliente,
          p.nombre_producto AS producto

        FROM detalle_venta d

        INNER JOIN ventas v
          ON d.id_venta = v.id_venta

        INNER JOIN productos p
          ON d.id_producto = p.id_producto

        WHERE d.id_detalle = ?
        `,
        [id]
      );

    return NextResponse.json(
      detalleActualizado[0]
    );

  } catch (error) {
    console.error(
      'Error al actualizar detalle:',
      error
    );

    return NextResponse.json(
      {
        error:
          'Error al actualizar el detalle de venta',
        detalle: error.message,
      },
      {
        status: 500,
      }
    );
  }
}


// ==========================================
// DELETE /api/detalle-venta/[id]
// Eliminar un detalle
// ==========================================
export async function DELETE(
  request,
  context
) {
  try {
    const { id } = await context.params;

    const [resultado] = await pool.query(
      `
      DELETE FROM detalle_venta
      WHERE id_detalle = ?
      `,
      [id]
    );

    if (resultado.affectedRows === 0) {
      return NextResponse.json(
        {
          error:
            'Detalle de venta no encontrado',
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      mensaje:
        'Detalle de venta eliminado correctamente',
    });

  } catch (error) {
    console.error(
      'Error al eliminar detalle:',
      error
    );

    return NextResponse.json(
      {
        error:
          'Error al eliminar el detalle de venta',
        detalle: error.message,
      },
      {
        status: 500,
      }
    );
  }
}