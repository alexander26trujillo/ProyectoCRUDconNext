import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';

// GET /api/productos
export async function GET() {
  try {
    const [productos] = await pool.query(`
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
      ORDER BY p.id_producto DESC
    `);

    return NextResponse.json(productos);

  } catch (error) {
    console.error('Error al obtener productos:', error);

    return NextResponse.json(
      { error: 'Error al obtener los productos' },
      { status: 500 }
    );
  }
}


// POST /api/productos
export async function POST(request) {
  try {
    const body = await request.json();

    if (
      !body.nombre ||
      !body.categoria ||
      body.precio === undefined ||
      body.id_proveedor === undefined ||
      body.id_usuario === undefined
    ) {
      return NextResponse.json(
        {
          error:
            'Nombre, categoría, proveedor, usuario y precio son obligatorios',
        },
        { status: 400 }
      );
    }

    // Verificar proveedor
    const [proveedor] = await pool.query(
      `SELECT id_proveedor FROM proveedores WHERE id_proveedor = ?`,
      [Number(body.id_proveedor)]
    );

    if (proveedor.length === 0) {
      return NextResponse.json(
        { error: 'El proveedor no existe' },
        { status: 404 }
      );
    }

    // Verificar usuario
    const [usuario] = await pool.query(
      `SELECT id_usuario FROM usuarios WHERE id_usuario = ?`,
      [Number(body.id_usuario)]
    );

    if (usuario.length === 0) {
      return NextResponse.json(
        { error: 'El usuario no existe' },
        { status: 404 }
      );
    }

    const [resultado] = await pool.query(
      `
      INSERT INTO productos
      (
        nombre_producto,
        categoria_producto,
        precio_producto,
        id_proveedor,
        id_usuario
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        body.nombre,
        body.categoria,
        body.precio,
        Number(body.id_proveedor),
        Number(body.id_usuario),
      ]
    );

    const [nuevoProducto] = await pool.query(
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
      [resultado.insertId]
    );

    return NextResponse.json(
      nuevoProducto[0],
      { status: 201 }
    );

  } catch (error) {
    console.error('Error al crear producto:', error);

    return NextResponse.json(
      {
        error: 'Error al crear el producto',
        detalle: error.message,
      },
      { status: 500 }
    );
  }
}