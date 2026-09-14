import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';

// ======================================================
// OBTENER TODAS LAS VENTAS
// GET /api/ventas
// ======================================================

export async function GET() {
  try {
    const [ventas] = await pool.query(`
      SELECT
        v.id_venta AS id,
        v.cliente,
        v.cantidad_vendida,
        v.valor_venta,
        v.fecha_venta,
        v.id_producto,
        v.id_usuario,

        p.nombre_producto AS producto,
        u.nombre_usuario AS usuario

      FROM ventas v

      LEFT JOIN productos p
        ON v.id_producto = p.id_producto

      INNER JOIN usuarios u
        ON v.id_usuario = u.id_usuario

      ORDER BY v.id_venta DESC
    `);

    return NextResponse.json(ventas);

  } catch (error) {
    console.error('Error al obtener ventas:', error);

    return NextResponse.json(
      {
        error: 'Error al obtener las ventas',
        detalle: error.message,
      },
      {
        status: 500,
      }
    );
  }
}

// ======================================================
// REGISTRAR UNA VENTA
// POST /api/ventas
//
// La venta queda relacionada con:
// - productos
// - usuarios
// - stock
// ======================================================

export async function POST(request) {
  const connection = await pool.getConnection();

  try {
    const body = await request.json();

    // ==================================================
    // VALIDACIONES
    // ==================================================

    if (!body.cliente || !body.cliente.trim()) {
      return NextResponse.json(
        {
          error: 'El cliente es obligatorio',
        },
        {
          status: 400,
        }
      );
    }

    const cantidad = Number(body.cantidad_vendida);
    const valor = Number(body.valor_venta);
    const idProducto = Number(body.id_producto);
    const idUsuario = Number(body.id_usuario);

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      return NextResponse.json(
        {
          error: 'La cantidad vendida debe ser mayor que 0',
        },
        {
          status: 400,
        }
      );
    }

    if (Number.isNaN(valor) || valor < 0) {
      return NextResponse.json(
        {
          error: 'Debes ingresar un valor válido para la venta',
        },
        {
          status: 400,
        }
      );
    }

    if (!body.fecha_venta) {
      return NextResponse.json(
        {
          error: 'La fecha de venta es obligatoria',
        },
        {
          status: 400,
        }
      );
    }

    if (!Number.isInteger(idProducto) || idProducto <= 0) {
      return NextResponse.json(
        {
          error: 'Debes seleccionar un producto',
        },
        {
          status: 400,
        }
      );
    }

    if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
      return NextResponse.json(
        {
          error: 'Debes seleccionar un usuario',
        },
        {
          status: 400,
        }
      );
    }

    // ==================================================
    // INICIAR TRANSACCIÓN
    // ==================================================

    await connection.beginTransaction();

    // ==================================================
    // COMPROBAR PRODUCTO
    // ==================================================

    const [productos] = await connection.query(
      `
      SELECT
        id_producto,
        nombre_producto
      FROM productos
      WHERE id_producto = ?
      `,
      [idProducto]
    );

    if (productos.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          error: 'El producto seleccionado no existe',
        },
        {
          status: 400,
        }
      );
    }

    // ==================================================
    // COMPROBAR USUARIO
    // ==================================================

    const [usuarios] = await connection.query(
      `
      SELECT
        id_usuario,
        nombre_usuario
      FROM usuarios
      WHERE id_usuario = ?
      `,
      [idUsuario]
    );

    if (usuarios.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          error: 'El usuario seleccionado no existe',
        },
        {
          status: 400,
        }
      );
    }

    // ==================================================
    // COMPROBAR STOCK
    // ==================================================

    const [stock] = await connection.query(
      `
      SELECT
        id_stock,
        id_producto,
        cantidad
      FROM stock
      WHERE id_producto = ?
      FOR UPDATE
      `,
      [idProducto]
    );

    if (stock.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          error:
            'El producto no tiene un registro de stock. Debes registrar su stock antes de realizar la venta.',
        },
        {
          status: 400,
        }
      );
    }

    const cantidadDisponible = Number(stock[0].cantidad);

    if (cantidadDisponible < cantidad) {
      await connection.rollback();

      return NextResponse.json(
        {
          error:
            `Stock insuficiente. Disponible: ${cantidadDisponible} unidades.`,
        },
        {
          status: 400,
        }
      );
    }

    // ==================================================
    // REGISTRAR VENTA
    // ==================================================

    const [resultado] = await connection.query(
      `
      INSERT INTO ventas
      (
        cliente,
        cantidad_vendida,
        valor_venta,
        fecha_venta,
        id_producto,
        id_usuario
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        body.cliente.trim(),
        cantidad,
        valor,
        body.fecha_venta,
        idProducto,
        idUsuario,
      ]
    );

    // ==================================================
    // DESCONTAR STOCK
    // ==================================================

    await connection.query(
      `
      UPDATE stock
      SET cantidad = cantidad - ?
      WHERE id_producto = ?
      `,
      [
        cantidad,
        idProducto,
      ]
    );

    // ==================================================
    // OBTENER VENTA CREADA
    // ==================================================

    const [nuevaVenta] = await connection.query(
      `
      SELECT
        v.id_venta AS id,
        v.cliente,
        v.cantidad_vendida,
        v.valor_venta,
        v.fecha_venta,
        v.id_producto,
        v.id_usuario,

        p.nombre_producto AS producto,
        u.nombre_usuario AS usuario

      FROM ventas v

      LEFT JOIN productos p
        ON v.id_producto = p.id_producto

      INNER JOIN usuarios u
        ON v.id_usuario = u.id_usuario

      WHERE v.id_venta = ?
      `,
      [resultado.insertId]
    );

    await connection.commit();

    return NextResponse.json(
      nuevaVenta[0],
      {
        status: 201,
      }
    );

  } catch (error) {
    await connection.rollback();

    console.error('Error al crear venta:', error);

    return NextResponse.json(
      {
        error: 'Error al crear la venta',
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