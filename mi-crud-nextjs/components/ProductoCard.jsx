export default function ProductoCard({ producto, onEditar, onEliminar }) {
  return (
    <div
      style={{
        border: '1px solid #ddd',
        padding: '1rem',
        marginBottom: '0.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <div>
        <strong>{producto.nombre}</strong>
        <br />

        <span>
          <strong>Categoría:</strong> {producto.categoria}
        </span>

        <br />

        <span>
          <strong>Cantidad:</strong> {producto.cantidad} unidades
        </span>

        <br />

        <span>
          <strong>Precio:</strong> $
          {producto.precio.toLocaleString('es-CO')}
        </span>
      </div>

      <div>
        <button
          onClick={onEditar}
          style={{ marginRight: '0.5rem' }}
        >
          Editar
        </button>

        <button
          onClick={onEliminar}
          style={{ color: 'red' }}
        >
          Eliminar
        </button>
      </div>
    </div>
  );
}