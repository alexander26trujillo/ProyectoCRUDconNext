export default function DetalleVentaCard({
  detalle,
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
        justifyContent:
          'space-between',
        alignItems: 'center',
      }}
    >
      <div>
        <strong>
          Detalle #{detalle.id_detalle}
        </strong>

        <br />

        <span>
          <strong>Venta:</strong>{' '}
          #{detalle.id_venta}
        </span>

        <br />

        <span>
          <strong>Cliente:</strong>{' '}
          {detalle.cliente}
        </span>

        <br />

        <span>
          <strong>Producto:</strong>{' '}
          {detalle.producto}
        </span>

        <br />

        <span>
          <strong>Cantidad:</strong>{' '}
          {detalle.cantidad} unidades
        </span>

        <br />

        <span>
          <strong>
            Precio unitario:
          </strong>{' '}
          $
          {Number(
            detalle.precio_unitario
          ).toLocaleString('es-CO')}
        </span>

        <br />

        <span>
          <strong>
            Detalle:
          </strong>{' '}
          {detalle.detalle ||
            'Sin observaciones'}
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