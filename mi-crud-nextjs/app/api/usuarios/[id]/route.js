import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';

// GET /api/usuarios/[id]
export async function GET(request, context) {
  try {
    const { id } = await context.params;

    const [usuarios] = await pool.query(
      `
      SELECT
        id_usuario AS id,
        nombre_usuario AS nombre,
        correo,
        contrasena
      FROM usuarios
      WHERE id_usuario = ?
      `,
      [id]
    );

    if (usuarios.length === 0) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json(usuarios[0]);

  } catch (error) {
    console.error('Error al obtener usuario:', error);

    return NextResponse.json(
      { error: 'Error al obtener el usuario' },
      { status: 500 }
    );
  }
}


// PUT /api/usuarios/[id]
export async function PUT(request, context) {
  try {
    const { id } = await context.params;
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
      UPDATE usuarios
      SET
        nombre_usuario = ?,
        correo = ?,
        contrasena = ?
      WHERE id_usuario = ?
      `,
      [
        body.nombre,
        body.correo,
        body.contrasena,
        id
      ]
    );

    if (resultado.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    const [usuariosActualizados] = await pool.query(
      `
      SELECT
        id_usuario AS id,
        nombre_usuario AS nombre,
        correo,
        contrasena
      FROM usuarios
      WHERE id_usuario = ?
      `,
      [id]
    );

    return NextResponse.json(
      usuariosActualizados[0]
    );

  } catch (error) {
    console.error('Error al actualizar usuario:', error);

    return NextResponse.json(
      { error: 'Error al actualizar el usuario' },
      { status: 500 }
    );
  }
}


// DELETE /api/usuarios/[id]
export async function DELETE(request, context) {
  try {
    const { id } = await context.params;

    const [resultado] = await pool.query(
      `
      DELETE FROM usuarios
      WHERE id_usuario = ?
      `,
      [id]
    );

    if (resultado.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      mensaje: 'Usuario eliminado correctamente'
    });

  } catch (error) {
    console.error('Error al eliminar usuario:', error);

    return NextResponse.json(
      { error: 'Error al eliminar el usuario' },
      { status: 500 }
    );
  }
}
