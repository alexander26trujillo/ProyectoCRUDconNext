import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';


// ==========================================
// GET /api/stock/[id]
// Obtener un registro de stock
// ==========================================
export async function GET(request, context) {
  try {
    const { id } = await context.params;

    const [stock] = await pool.query(
      `
      SELECT
        s.id_stock AS id,
        s.id_producto,
        s.cantidad,
        p.nombre_producto AS producto
      FROM stock s
      INNER JOIN productos p
        ON s.id_producto = p.id_producto
      WHERE s.id_stock = ?
      `,
      [id]
    );

    if (stock.length === 0) {
      return NextResponse.json(
        {
          error: 'Registro de stock no encontrado',
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(stock[0]);

  } catch (error) {
    console.error(
      'Error al obtener registro de stock:',
      error
    );

    return NextResponse.json(
      {
        error:
          'Error al obtener el registro de stock',
      },
      {
        status: 500,
      }
    );
  }
}


// ==========================================
// PUT /api/stock/[id]
// Actualizar stock
// ==========================================
export async function PUT(request, context) {
  try {
    const { id } = await context.params;

    const body = await request.json();

    if (
      body.id_producto === undefined ||
      body.id_producto === null ||
      body.cantidad === undefined ||
      body.cantidad === null
    ) {
      return NextResponse.json(
        {
          error:
            'Producto y cantidad son obligatorios',
        },
        {
          status: 400,
        }
      );
    }

    if (Number(body.cantidad) < 0) {
      return NextResponse.json(
        {
          error:
            'La cantidad no puede ser negativa',
        },
        {
          status: 400,
        }
      );
    }

    // Verificar que el producto exista
    const [producto] = await pool.query(
      `
      SELECT id_producto
      FROM productos
      WHERE id_producto = ?
      `,
      [Number(body.id_producto)]
    );

    if (producto.length === 0) {
      return NextResponse.json(
        {
          error: 'El producto no existe',
        },
        {
          status: 404,
        }
      );
    }

    // Verificar si otro registro ya usa ese producto
    const [stockRepetido] = await pool.query(
      `
      SELECT id_stock
      FROM stock
      WHERE id_producto = ?
      AND id_stock <> ?
      `,
      [
        Number(body.id_producto),
        id,
      ]
    );

    if (stockRepetido.length > 0) {
      return NextResponse.json(
        {
          error:
            'Ese producto ya tiene otro registro de stock',
        },
        {
          status: 400,
        }
      );
    }

    const [resultado] = await pool.query(
      `
      UPDATE stock
      SET
        id_producto = ?,
        cantidad = ?
      WHERE id_stock = ?
      `,
      [
        Number(body.id_producto),
        Number(body.cantidad),
        id,
      ]
    );

    if (resultado.affectedRows === 0) {
      return NextResponse.json(
        {
          error:
            'Registro de stock no encontrado',
        },
        {
          status: 404,
        }
      );
    }

    const [stockActualizado] = await pool.query(
      `
      SELECT
        s.id_stock AS id,
        s.id_producto,
        s.cantidad,
        p.nombre_producto AS producto
      FROM stock s
      INNER JOIN productos p
        ON s.id_producto = p.id_producto
      WHERE s.id_stock = ?
      `,
      [id]
    );

    return NextResponse.json(
      stockActualizado[0]
    );

  } catch (error) {
    console.error(
      'Error al actualizar stock:',
      error
    );

    return NextResponse.json(
      {
        error:
          'Error al actualizar el registro de stock',
      },
      {
        status: 500,
      }
    );
  }
}


// ==========================================
// DELETE /api/stock/[id]
// Eliminar stock
// ==========================================
export async function DELETE(request, context) {
  try {
    const { id } = await context.params;

    const [resultado] = await pool.query(
      `
      DELETE FROM stock
      WHERE id_stock = ?
      `,
      [id]
    );

    if (resultado.affectedRows === 0) {
      return NextResponse.json(
        {
          error:
            'Registro de stock no encontrado',
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      mensaje:
        'Registro de stock eliminado correctamente',
    });

  } catch (error) {
    console.error(
      'Error al eliminar stock:',
      error
    );

    return NextResponse.json(
      {
        error:
          'Error al eliminar el registro de stock',
      },
      {
        status: 500,
      }
    );
  }
}