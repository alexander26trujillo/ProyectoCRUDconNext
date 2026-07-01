import { NextResponse } from 'next/server';
import {
  getProductoById,
  updateProducto,
  deleteProducto,
} from '../../../../lib/db';

// GET /api/productos/[id]
export async function GET(request, context) {
  const { id } = await context.params;

  const producto = getProductoById(id);

  if (!producto) {
    return NextResponse.json(
      { error: 'Producto no encontrado' },
      { status: 404 }
    );
  }

  return NextResponse.json(producto);
}

// PUT /api/productos/[id]
export async function PUT(request, context) {
  const { id } = await context.params;

  const body = await request.json();

  const actualizado = updateProducto(id, body);

  if (!actualizado) {
    return NextResponse.json(
      { error: 'Producto no encontrado' },
      { status: 404 }
    );
  }

  return NextResponse.json(actualizado);
}

// DELETE /api/productos/[id]
export async function DELETE(request, context) {
  const { id } = await context.params;

  const eliminado = deleteProducto(id);

  if (!eliminado) {
    return NextResponse.json(
      { error: 'Producto no encontrado' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    mensaje: 'Producto eliminado correctamente',
  });
}