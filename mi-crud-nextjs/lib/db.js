let productos = [
  {
    id: 1,
    nombre: "Monitor",
    categoria: "Tecnología",
    cantidad: 15,
    precio: 850000
  },
  {
    id: 2,
    nombre: "Teclado Mecánico",
    categoria: "Accesorios",
    cantidad: 30,
    precio: 180000
  },
  {
    id: 3,
    nombre: "Mouse Inalámbrico",
    categoria: "Accesorios",
    cantidad: 25,
    precio: 90000
  }
];

let nextId = 4;

export function getProductos() {
  return productos;
}

export function getProductoById(id) {
  return productos.find(p => p.id === Number(id));
}

export function createProducto(data) {
  const nuevo = { id: nextId++, ...data };
  productos.push(nuevo);
  return nuevo;
}

export function updateProducto(id, data) {
  const index = productos.findIndex(p => p.id === Number(id));
  if (index === -1) return null;

  productos[index] = {
    ...productos[index],
    ...data
  };

  return productos[index];
}

export function deleteProducto(id) {
  const index = productos.findIndex(p => p.id === Number(id));
  if (index === -1) return false;

  productos.splice(index, 1);
  return true;
}
