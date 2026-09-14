'use client';

import Link from 'next/link';

export default function Navbar() {
  const enlaces = [
    { nombre: 'Productos', ruta: '/productos' },
    { nombre: 'Proveedores', ruta: '/proveedores' },
    { nombre: 'Usuarios', ruta: '/usuarios' },
    { nombre: 'Stock', ruta: '/stock' },
    { nombre: 'Ventas', ruta: '/ventas' },
    { nombre: 'Detalle Venta', ruta: '/detalle-venta' },
  ];

  return (
    <nav
      style={{
        background: '#1e293b',
        padding: '15px',
        display: 'flex',
        gap: '15px',
        flexWrap: 'wrap',
      }}
    >
      {enlaces.map((item) => (
        <Link
          key={item.ruta}
          href={item.ruta}
          style={{
            color: 'white',
            textDecoration: 'none',
            padding: '8px 15px',
            background: '#334155',
            borderRadius: '8px',
          }}
        >
          {item.nombre}
        </Link>
      ))}
    </nav>
  );
}