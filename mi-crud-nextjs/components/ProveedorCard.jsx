export default function ProveedorCard({
  proveedor,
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
          {proveedor.nombre_proveedor}
        </strong>

        <br />

        <span>
          <strong>Teléfono:</strong>{' '}
          {proveedor.telefono}
        </span>

        <br />

        <span>
          <strong>Correo:</strong>{' '}
          {proveedor.correo_electronico || 'No registrado'}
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