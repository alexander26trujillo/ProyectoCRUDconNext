import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';

// GET /api/proveedores
// Obtiene todos los proveedores
export async function GET() {
  try {
    const [proveedores] = await pool.query(`
      SELECT
        id_proveedor,
        nombre_proveedor,
        telefono,
        correo_electronico
      FROM proveedores
      ORDER BY id_proveedor DESC
    `);

    return NextResponse.json(proveedores);
  } catch (error) {
    console.error('Error al obtener proveedores:', error);

    return NextResponse.json(
      { error: 'Error al obtener los proveedores' },
      { status: 500 }
    );
  }
}

// POST /api/proveedores
// Crea un nuevo proveedor
export async function POST(request) {
  try {
    const body = await request.json();

    if (!body.nombre || !body.telefono) {
      return NextResponse.json(
        {
          error: 'Nombre y teléfono son obligatorios',
        },
        { status: 400 }
      );
    }

    const [resultado] = await pool.query(
      `
      INSERT INTO proveedores
      (
        nombre_proveedor,
        telefono,
        correo_electronico
      )
      VALUES (?, ?, ?)
      `,
      [
        body.nombre,
        body.telefono,
        body.correo || null,
      ]
    );

    const [nuevoProveedor] = await pool.query(
      `
      SELECT
        id_proveedor,
        nombre_proveedor,
        telefono,
        correo_electronico
      FROM proveedores
      WHERE id_proveedor = ?
      `,
      [resultado.insertId]
    );

    return NextResponse.json(nuevoProveedor[0], {
      status: 201,
    });
  } catch (error) {
    console.error('Error al crear proveedor:', error);

    return NextResponse.json(
      { error: 'Error al crear el proveedor' },
      { status: 500 }
    );
  }
}