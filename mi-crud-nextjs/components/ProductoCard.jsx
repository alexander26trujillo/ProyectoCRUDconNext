export default function ProductoCard({
  producto,
  onEditar,
  onEliminar,
}) {
  return (
    <div className="card">
      <h3>{producto.nombre}</h3>

      <p>
        <strong>Categoría:</strong> {producto.categoria}
      </p>

      <p>
        <strong>Proveedor:</strong> {producto.nombre_proveedor}
      </p>

      <p>
        <strong>Precio:</strong> $
        {Number(producto.precio).toLocaleString('es-CO')}
      </p>

      <br />

      <button
        className="boton-editar"
        onClick={onEditar}
      >
        Editar
      </button>

      <button
        className="boton-eliminar"
        onClick={onEliminar}
        style={{ marginLeft: '10px' }}
      >
        Eliminar
      </button>
    </div>
  );
}