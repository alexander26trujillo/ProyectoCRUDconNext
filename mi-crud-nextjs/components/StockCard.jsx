export default function StockCard({
  stock,
  onEditar,
  onEliminar,
}) {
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
        <strong>
          Producto: {stock.producto}
        </strong>

        <br />

        <span>
          <strong>
            Cantidad disponible:
          </strong>{' '}
          {stock.cantidad} unidades
        </span>
      </div>

      <div>
        <button
          onClick={onEditar}
          style={{
            marginRight: '0.5rem',
          }}
        >
          Editar
        </button>

        <button
          onClick={onEliminar}
          style={{
            color: 'red',
          }}
        >
          Eliminar
        </button>
      </div>
    </div>
  );
}