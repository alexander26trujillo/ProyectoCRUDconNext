'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

export default function FormularioProducto({
  productoEditar,
  onGuardar,
  onCancelar,
}) {
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [precio, setPrecio] = useState('');

  // Si viene un producto para editar, llenar el formulario
  useEffect(() => {
    if (productoEditar) {
      setNombre(productoEditar.nombre);
      setCategoria(productoEditar.categoria);
      setCantidad(productoEditar.cantidad);
      setPrecio(productoEditar.precio);
    } else {
      setNombre('');
      setCategoria('');
      setCantidad('');
      setPrecio('');
    }
  }, [productoEditar]);

  async function manejarEnvio(e) {
    e.preventDefault();

    const datos = {
      nombre,
      categoria,
      cantidad: Number(cantidad),
      precio: Number(precio),
    };

    try {
      if (productoEditar) {
        await axios.put('/api/productos/' + productoEditar.id, datos);
      } else {
        await axios.post('/api/productos', datos);
      }

      onGuardar();
    } catch (error) {
      console.error(error);
      alert('Ocurrió un error al guardar el producto.');
    }
  }

  return (
    <form
      onSubmit={manejarEnvio}
      style={{
        border: '1px solid #ccc',
        padding: '1rem',
        marginBottom: '2rem',
      }}
    >
      <h2>
        {productoEditar ? 'Editar Producto' : 'Agregar Producto'}
      </h2>

      <div>
        <label>Nombre:</label>
        <br />
        <input
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
      </div>

      <br />

      <div>
        <label>Categoría:</label>
        <br />
        <input
          type="text"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          required
        />
      </div>

      <br />

      <div>
        <label>Cantidad:</label>
        <br />
        <input
          type="number"
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          required
        />
      </div>

      <br />

      <div>
        <label>Precio:</label>
        <br />
        <input
          type="number"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          required
        />
      </div>

      <br />

      <button type="submit">
        {productoEditar ? 'Guardar cambios' : 'Agregar producto'}
      </button>

      {productoEditar && (
        <button
          type="button"
          onClick={onCancelar}
          style={{ marginLeft: '10px' }}
        >
          Cancelar
        </button>
      )}
    </form>
  );
}