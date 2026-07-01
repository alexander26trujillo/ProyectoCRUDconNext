import { NextResponse } from 'next/server';
import { getProductos, createProducto } from '@/lib/db';

// GET /api/productos -> Retorna todos los productos
export async function GET() {
  const productos = getProductos();
  return NextResponse.json(productos);
}

// POST /api/productos -> Crea un nuevo producto
export async function POST(request) {
  const body = await request.json();

  // Validación básica
  if (
    !body.nombre ||
    !body.categoria ||
    body.cantidad === undefined ||
    body.precio === undefined
  ) {
    return NextResponse.json(
      {
        error: 'Nombre, categoría, cantidad y precio son obligatorios'
      },
      { status: 400 }
    );
  }

  const nuevo = createProducto(body);

  return NextResponse.json(nuevo, { status: 201 });
}
