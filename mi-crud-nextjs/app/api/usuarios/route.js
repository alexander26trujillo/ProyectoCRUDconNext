import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';

// GET /api/usuarios
export async function GET() {
  try {
    const [usuarios] = await pool.query(`
      SELECT
        id_usuario AS id,
        nombre_usuario AS nombre,
        correo,
        contrasena
      FROM usuarios
      ORDER BY id_usuario DESC
    `);

    return NextResponse.json(usuarios);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);

    return NextResponse.json(
      { error: 'Error al obtener los usuarios' },
      { status: 500 }
    );
  }
}

// POST /api/usuarios
export async function POST(request) {
  try {
    const body = await request.json();

    if (
      !body.nombre ||
      !body.correo ||
      !body.contrasena
    ) {
      return NextResponse.json(
        {
          error:
            'Nombre, correo y contraseña son obligatorios',
        },
        { status: 400 }
      );
    }

    const [resultado] = await pool.query(
      `
      INSERT INTO usuarios
      (
        nombre_usuario,
        correo,
        contrasena
      )
      VALUES (?, ?, ?)
      `,
      [
        body.nombre,
        body.correo,
        body.contrasena,
      ]
    );

    const [nuevoUsuario] = await pool.query(
      `
      SELECT
        id_usuario AS id,
        nombre_usuario AS nombre,
        correo,
        contrasena
      FROM usuarios
      WHERE id_usuario = ?
      `,
      [resultado.insertId]
    );

    return NextResponse.json(
      nuevoUsuario[0],
      { status: 201 }
    );
  } catch (error) {
    console.error('Error al crear usuario:', error);

    return NextResponse.json(
      { error: 'Error al crear el usuario' },
      { status: 500 }
    );
  }
}