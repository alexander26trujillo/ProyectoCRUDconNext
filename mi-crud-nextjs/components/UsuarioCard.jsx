export default function UsuarioCard({
  usuario,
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
          {usuario.nombre}
        </strong>

        <br />

        <span>
          <strong>Correo:</strong>{' '}
          {usuario.correo}
        </span>

        <br />

        <span>
          <strong>Contraseña:</strong>{' '}
          ••••••••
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
