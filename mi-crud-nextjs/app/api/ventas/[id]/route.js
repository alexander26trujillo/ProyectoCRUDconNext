import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';

// ======================================================
// OBTENER UNA VENTA
// GET /api/ventas/[id]
// ======================================================

export async function GET(request, context) {
  try {
    const { id } = await context.params;

    const [ventas] = await pool.query(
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
      [id]
    );

    if (ventas.length === 0) {
      return NextResponse.json(
        {
          error: 'Venta no encontrada',
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(ventas[0]);

  } catch (error) {
    console.error('Error al obtener venta:', error);

    return NextResponse.json(
      {
        error: 'Error al obtener la venta',
        detalle: error.message,
      },
      {
        status: 500,
      }
    );
  }
}

// ======================================================
// EDITAR UNA VENTA
// PUT /api/ventas/[id]
//
// Si cambia la cantidad o producto:
// 1. Devuelve al stock la cantidad de la venta anterior.
// 2. Comprueba el nuevo stock.
// 3. Descuenta la nueva cantidad.
// 4. Actualiza la venta.
//
// Todo se hace dentro de una transacción.
// ======================================================

export async function PUT(request, context) {
  const connection = await pool.getConnection();

  try {
    const { id } = await context.params;
    const body = await request.json();

    const cantidadNueva = Number(body.cantidad_vendida);
    const valorNuevo = Number(body.valor_venta);
    const idProductoNuevo = Number(body.id_producto);
    const idUsuarioNuevo = Number(body.id_usuario);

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

    if (
      !Number.isInteger(cantidadNueva) ||
      cantidadNueva <= 0
    ) {
      return NextResponse.json(
        {
          error:
            'La cantidad vendida debe ser mayor que 0',
        },
        {
          status: 400,
        }
      );
    }

    if (
      Number.isNaN(valorNuevo) ||
      valorNuevo < 0
    ) {
      return NextResponse.json(
        {
          error:
            'Debes ingresar un valor válido para la venta',
        },
        {
          status: 400,
        }
      );
    }

    if (!body.fecha_venta) {
      return NextResponse.json(
        {
          error:
            'La fecha de venta es obligatoria',
        },
        {
          status: 400,
        }
      );
    }

    if (
      !Number.isInteger(idProductoNuevo) ||
      idProductoNuevo <= 0
    ) {
      return NextResponse.json(
        {
          error:
            'Debes seleccionar un producto',
        },
        {
          status: 400,
        }
      );
    }

    if (
      !Number.isInteger(idUsuarioNuevo) ||
      idUsuarioNuevo <= 0
    ) {
      return NextResponse.json(
        {
          error:
            'Debes seleccionar un usuario',
        },
        {
          status: 400,
        }
      );
    }

    await connection.beginTransaction();

    // ==================================================
    // OBTENER VENTA ACTUAL
    // ==================================================

    const [ventasActuales] = await connection.query(
      `
      SELECT
        id_venta,
        cantidad_vendida,
        id_producto
      FROM ventas
      WHERE id_venta = ?
      FOR UPDATE
      `,
      [id]
    );

    if (ventasActuales.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          error: 'Venta no encontrada',
        },
        {
          status: 404,
        }
      );
    }

    const ventaAnterior = ventasActuales[0];

    const cantidadAnterior = Number(
      ventaAnterior.cantidad_vendida
    );

    const idProductoAnterior = Number(
      ventaAnterior.id_producto
    );

    // ==================================================
    // COMPROBAR USUARIO
    // ==================================================

    const [usuarios] = await connection.query(
      `
      SELECT id_usuario
      FROM usuarios
      WHERE id_usuario = ?
      `,
      [idUsuarioNuevo]
    );

    if (usuarios.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          error:
            'El usuario seleccionado no existe',
        },
        {
          status: 400,
        }
      );
    }

    // ==================================================
    // COMPROBAR PRODUCTO
    // ==================================================

    const [productos] = await connection.query(
      `
      SELECT id_producto
      FROM productos
      WHERE id_producto = ?
      `,
      [idProductoNuevo]
    );

    if (productos.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          error:
            'El producto seleccionado no existe',
        },
        {
          status: 400,
        }
      );
    }

    // ==================================================
    // DEVOLVER AL STOCK LA VENTA ANTERIOR
    // ==================================================

    const [stockAnterior] = await connection.query(
      `
      SELECT
        id_stock,
        cantidad
      FROM stock
      WHERE id_producto = ?
      FOR UPDATE
      `,
      [idProductoAnterior]
    );

    if (stockAnterior.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          error:
            'El producto de la venta anterior no tiene registro de stock.',
        },
        {
          status: 400,
        }
      );
    }

    await connection.query(
      `
      UPDATE stock
      SET cantidad = cantidad + ?
      WHERE id_producto = ?
      `,
      [
        cantidadAnterior,
        idProductoAnterior,
      ]
    );

    // ==================================================
    // COMPROBAR STOCK DEL NUEVO PRODUCTO
    // ==================================================

    const [stockNuevo] = await connection.query(
      `
      SELECT
        id_stock,
        cantidad
      FROM stock
      WHERE id_producto = ?
      FOR UPDATE
      `,
      [idProductoNuevo]
    );

    if (stockNuevo.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          error:
            'El nuevo producto no tiene un registro de stock.',
        },
        {
          status: 400,
        }
      );
    }

    const cantidadDisponibleNueva =
      Number(stockNuevo[0].cantidad);

    if (
      cantidadDisponibleNueva <
      cantidadNueva
    ) {
      await connection.rollback();

      return NextResponse.json(
        {
          error:
            `Stock insuficiente. Disponible: ${cantidadDisponibleNueva} unidades.`,
        },
        {
          status: 400,
        }
      );
    }

    // ==================================================
    // DESCONTAR NUEVO STOCK
    // ==================================================

    await connection.query(
      `
      UPDATE stock
      SET cantidad = cantidad - ?
      WHERE id_producto = ?
      `,
      [
        cantidadNueva,
        idProductoNuevo,
      ]
    );

    // ==================================================
    // ACTUALIZAR VENTA
    // ==================================================

    await connection.query(
      `
      UPDATE ventas
      SET
        cliente = ?,
        cantidad_vendida = ?,
        valor_venta = ?,
        fecha_venta = ?,
        id_producto = ?,
        id_usuario = ?
      WHERE id_venta = ?
      `,
      [
        body.cliente.trim(),
        cantidadNueva,
        valorNuevo,
        body.fecha_venta,
        idProductoNuevo,
        idUsuarioNuevo,
        id,
      ]
    );

    // ==================================================
    // OBTENER VENTA ACTUALIZADA
    // ==================================================

    const [ventaActualizada] =
      await connection.query(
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
        [id]
      );

    await connection.commit();

    return NextResponse.json(
      ventaActualizada[0]
    );

  } catch (error) {
    await connection.rollback();

    console.error(
      'Error al actualizar venta:',
      error
    );

    return NextResponse.json(
      {
        error:
          'Error al actualizar la venta',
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

// ======================================================
// ELIMINAR UNA VENTA
// DELETE /api/ventas/[id]
//
// Al eliminar:
// 1. Se recupera la cantidad vendida al stock.
// 2. Se elimina la venta.
// ======================================================

export async function DELETE(request, context) {
  const connection = await pool.getConnection();

  try {
    const { id } = await context.params;

    await connection.beginTransaction();

    // ==================================================
    // BUSCAR VENTA
    // ==================================================

    const [ventas] = await connection.query(
      `
      SELECT
        id_venta,
        cantidad_vendida,
        id_producto
      FROM ventas
      WHERE id_venta = ?
      FOR UPDATE
      `,
      [id]
    );

    if (ventas.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          error: 'Venta no encontrada',
        },
        {
          status: 404,
        }
      );
    }

    const venta = ventas[0];

    // ==================================================
    // DEVOLVER CANTIDAD AL STOCK
    // ==================================================

    const [stock] = await connection.query(
      `
      SELECT id_stock
      FROM stock
      WHERE id_producto = ?
      FOR UPDATE
      `,
      [venta.id_producto]
    );

    if (stock.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          error:
            'El producto de esta venta no tiene registro de stock.',
        },
        {
          status: 400,
        }
      );
    }

    await connection.query(
      `
      UPDATE stock
      SET cantidad = cantidad + ?
      WHERE id_producto = ?
      `,
      [
        Number(venta.cantidad_vendida),
        venta.id_producto,
      ]
    );

    // ==================================================
    // ELIMINAR VENTA
    // ==================================================

    await connection.query(
      `
      DELETE FROM ventas
      WHERE id_venta = ?
      `,
      [id]
    );

    await connection.commit();

    return NextResponse.json({
      mensaje:
        'Venta eliminada correctamente',
    });

  } catch (error) {
    await connection.rollback();

    console.error(
      'Error al eliminar venta:',
      error
    );

    // Si Detalle de Venta está relacionado
    // con esta venta mediante una FK.
    if (
      error.code ===
        'ER_ROW_IS_REFERENCED_2' ||
      error.code ===
        'ER_ROW_IS_REFERENCED'
    ) {
      return NextResponse.json(
        {
          error:
            'No se puede eliminar esta venta porque tiene detalles de venta relacionados. Elimina primero sus detalles.',
        },
        {
          status: 400,
        }
      );
    }

    return NextResponse.json(
      {
        error:
          'Error al eliminar la venta',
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