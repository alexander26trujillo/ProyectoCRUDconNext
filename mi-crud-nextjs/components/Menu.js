import Link from 'next/link';

export default function Menu() {
  return (
    <nav
      style={{
        background: '#1e3a8a',
        padding: '15px',
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
      }}
    >
      <Link href="/" style={{ color: 'white' }}>
        Inicio
      </Link>

      <Link href="/productos" style={{ color: 'white' }}>
        Productos
      </Link>

      <Link href="/usuarios" style={{ color: 'white' }}>
        Usuarios
      </Link>

      <Link href="/proveedores" style={{ color: 'white' }}>
        Proveedores
      </Link>

      <Link href="/stock" style={{ color: 'white' }}>
        Stock
      </Link>

      <Link href="/ventas" style={{ color: 'white' }}>
        Ventas
      </Link>

      <Link href="/detalle-venta" style={{ color: 'white' }}>
        Detalle Venta
      </Link>
    </nav>
  );
}