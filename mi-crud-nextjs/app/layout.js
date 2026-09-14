import Navbar from '../components/Navbar';

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          fontFamily: 'Arial',
          backgroundColor: '#f1f5f9'
        }}
      >
        <Navbar />

        <div style={{ padding: '20px' }}>
          {children}
        </div>
      </body>
    </html>
  );
}