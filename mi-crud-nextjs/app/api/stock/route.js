import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';

// ==========================================
// GET /api/stock
// Obtener todo el stock
// ==========================================
export async function GET() {
  try {
    const [stock] = await pool.query(`
      SELECT
        s.id_stock AS id,
        s.id_producto,
        s.cantidad,
        p.nombre_producto AS producto
      FROM stock s
      INNER JOIN productos p
        ON s.id_producto = p.id_producto
      ORDER BY s.id_stock DESC
    `);

    return NextResponse.json(stock);

  } catch (error) {
    console.error('Error al obtener stock:', error);

    return NextResponse.json(
      {
        error: 'Error al obtener el stock',
      },
      {
        status: 500,
      }
    );
  }
}


// ==========================================
// POST /api/stock
// Registrar stock
// ==========================================
export async function POST(request) {
  try {
    const body = await request.json();

    console.log('Datos recibidos para stock:', body);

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

    // Verificar que el producto no tenga ya stock registrado
    const [stockExistente] = await pool.query(
      `
      SELECT id_stock
      FROM stock
      WHERE id_producto = ?
      `,
      [Number(body.id_producto)]
    );

    if (stockExistente.length > 0) {
      return NextResponse.json(
        {
          error:
            'Este producto ya tiene un registro de stock. Debes editarlo.',
        },
        {
          status: 400,
        }
      );
    }

    const [resultado] = await pool.query(
      `
      INSERT INTO stock
      (
        id_producto,
        cantidad
      )
      VALUES (?, ?)
      `,
      [
        Number(body.id_producto),
        Number(body.cantidad),
      ]
    );

    const [nuevoStock] = await pool.query(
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
      [resultado.insertId]
    );

    return NextResponse.json(
      nuevoStock[0],
      {
        status: 201,
      }
    );

  } catch (error) {
    console.error('Error al crear stock:', error);

    return NextResponse.json(
      {
        error: 'Error al crear el registro de stock',
        detalle: error.message,
      },
      {
        status: 500,
      }
    );
  }
}