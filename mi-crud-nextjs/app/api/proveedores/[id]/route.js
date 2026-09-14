import { NextResponse } from 'next/server';
import pool from '@/lib/mysql';

// GET /api/proveedores/[id]
export async function GET(request, context) {
  try {
    const { id } = await context.params;

    const [proveedores] = await pool.query(
      `
      SELECT
        id_proveedor,
        nombre_proveedor,
        telefono,
        correo_electronico
      FROM proveedores
      WHERE id_proveedor = ?
      `,
      [id]
    );

    if (proveedores.length === 0) {
      return NextResponse.json(
        { error: 'Proveedor no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json(proveedores[0]);
  } catch (error) {
    console.error('Error al obtener proveedor:', error);

    return NextResponse.json(
      { error: 'Error al obtener el proveedor' },
      { status: 500 }
    );
  }
}

// PUT /api/proveedores/[id]
export async function PUT(request, context) {
  try {
    const { id } = await context.params;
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
      UPDATE proveedores
      SET
        nombre_proveedor = ?,
        telefono = ?,
        correo_electronico = ?
      WHERE id_proveedor = ?
      `,
      [
        body.nombre,
        body.telefono,
        body.correo || null,
        id,
      ]
    );

    if (resultado.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Proveedor no encontrado' },
        { status: 404 }
      );
    }

    const [proveedores] = await pool.query(
      `
      SELECT
        id_proveedor,
        nombre_proveedor,
        telefono,
        correo_electronico
      FROM proveedores
      WHERE id_proveedor = ?
      `,
      [id]
    );

    return NextResponse.json(proveedores[0]);
  } catch (error) {
    console.error('Error al actualizar proveedor:', error);

    return NextResponse.json(
      { error: 'Error al actualizar el proveedor' },
      { status: 500 }
    );
  }
}

// DELETE /api/proveedores/[id]
export async function DELETE(request, context) {
  try {
    const { id } = await context.params;

    const [resultado] = await pool.query(
      `
      DELETE FROM proveedores
      WHERE id_proveedor = ?
      `,
      [id]
    );

    if (resultado.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Proveedor no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      mensaje: 'Proveedor eliminado correctamente',
    });
  } catch (error) {
    console.error('Error al eliminar proveedor:', error);

    return NextResponse.json(
      { error: 'Error al eliminar el proveedor' },
      { status: 500 }
    );
  }
}