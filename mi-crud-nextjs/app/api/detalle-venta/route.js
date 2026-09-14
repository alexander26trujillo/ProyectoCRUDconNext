import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';

// ==========================================
// GET /api/detalle-venta
// Obtener todos los detalles de venta
// ==========================================
export async function GET() {
  try {
    const [detalles] = await pool.query(`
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

      ORDER BY d.id_detalle DESC
    `);

    return NextResponse.json(detalles);

  } catch (error) {
    console.error(
      'Error al obtener detalles de venta:',
      error
    );

    return NextResponse.json(
      {
        error:
          'Error al obtener los detalles de venta',
        detalle: error.message,
      },
      {
        status: 500,
      }
    );
  }
}


// ==========================================
// POST /api/detalle-venta
// Registrar un detalle de venta
// ==========================================
export async function POST(request) {
  try {
    const body = await request.json();

    console.log(
      'Datos recibidos para detalle de venta:',
      body
    );

    // ======================================
    // VALIDAR DATOS OBLIGATORIOS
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
    // INSERTAR DETALLE
    // ======================================

    const [resultado] = await pool.query(
      `
      INSERT INTO detalle_venta
      (
        id_venta,
        id_producto,
        cantidad,
        precio_unitario,
        detalle
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        Number(body.id_venta),
        Number(body.id_producto),
        Number(body.cantidad),
        Number(body.precio_unitario),
        body.detalle || null,
      ]
    );

    // ======================================
    // OBTENER REGISTRO CREADO
    // ======================================

    const [nuevoDetalle] = await pool.query(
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
      [resultado.insertId]
    );

    return NextResponse.json(
      nuevoDetalle[0],
      {
        status: 201,
      }
    );

  } catch (error) {
    console.error(
      'Error al crear detalle de venta:',
      error
    );

    return NextResponse.json(
      {
        error:
          'Error al crear el detalle de venta',
        detalle: error.message,
      },
      {
        status: 500,
      }
    );
  }
}