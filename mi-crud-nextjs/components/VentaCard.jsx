export default function VentaCard({
  venta,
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
          Cliente: {venta.cliente}
        </strong>

        <br />

        <span>
          <strong>Producto:</strong>{' '}
          {venta.producto || 'No especificado'}
        </span>

        <br />

        <span>
          <strong>Cantidad:</strong>{' '}
          {venta.cantidad_vendida} unidades
        </span>

        <br />

        <span>
          <strong>Valor:</strong>{' '}
          $
          {Number(
            venta.valor_venta
          ).toLocaleString('es-CO')}
        </span>

        <br />

        <span>
          <strong>Fecha:</strong>{' '}
          {venta.fecha_venta
            ? new Date(
                venta.fecha_venta
              ).toLocaleDateString('es-CO')
            : 'No registrada'}
        </span>

        <br />

        <span>
          <strong>Usuario:</strong>{' '}
          {venta.usuario || 'No especificado'}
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