import Link from 'next/link';

export default function Home() {
  return (
    <main
      style={{
        minHeight: '100vh',
        padding: '40px 20px',
        backgroundColor: '#f4f6f8',
      }}
    >
      <div
        style={{
          maxWidth: '900px',
          margin: '0 auto',
          textAlign: 'center',
        }}
      >
        <h1
          style={{
            fontSize: '36px',
            marginBottom: '10px',
          }}
        >
          Inventario a la Mano
        </h1>

        <p
          style={{
            fontSize: '18px',
            color: '#666',
            marginBottom: '40px',
          }}
        >
          Sistema de gestión de inventario
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '20px',
          }}
        >
          <Link href="/productos" style={estiloBoton}>
            📦 Productos
          </Link>

          <Link href="/proveedores" style={estiloBoton}>
            🚚 Proveedores
          </Link>

          <Link href="/usuarios" style={estiloBoton}>
            👤 Usuarios
          </Link>

          <Link href="/stock" style={estiloBoton}>
            📊 Stock
          </Link>

          <Link href="/ventas" style={estiloBoton}>
            💰 Ventas
          </Link>

          <Link href="/detalle-venta" style={estiloBoton}>
            🧾 Detalle de Venta
          </Link>
        </div>
      </div>
    </main>
  );
}

const estiloBoton = {
  display: 'block',
  padding: '25px',
  backgroundColor: 'white',
  color: '#222',
  textDecoration: 'none',
  borderRadius: '12px',
  border: '1px solid #ddd',
  fontSize: '18px',
  fontWeight: 'bold',
};