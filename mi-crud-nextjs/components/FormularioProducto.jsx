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
  const [precio, setPrecio] = useState('');
  const [idProveedor, setIdProveedor] = useState('');
  const [idUsuario, setIdUsuario] = useState('');

  const [proveedores, setProveedores] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  // Cargar proveedores y usuarios
  useEffect(() => {
    cargarProveedores();
    cargarUsuarios();
  }, []);

  async function cargarProveedores() {
    try {
      const res = await axios.get('/api/proveedores');
      setProveedores(res.data);
    } catch (error) {
      console.error('Error al cargar proveedores:', error);
    }
  }

  async function cargarUsuarios() {
    try {
      const res = await axios.get('/api/usuarios');
      setUsuarios(res.data);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
    }
  }

  // Cargar datos al editar
  useEffect(() => {
    if (productoEditar) {
      setNombre(productoEditar.nombre ?? '');
      setCategoria(productoEditar.categoria ?? '');
      setPrecio(productoEditar.precio ?? '');
      setIdProveedor(productoEditar.id_proveedor ?? '');
      setIdUsuario(productoEditar.id_usuario ?? '');
    } else {
      setNombre('');
      setCategoria('');
      setPrecio('');
      setIdProveedor('');
      setIdUsuario('');
    }
  }, [productoEditar]);

  async function manejarEnvio(e) {
    e.preventDefault();

    const datos = {
      nombre,
      categoria,
      precio: Number(precio),
      id_proveedor: Number(idProveedor),
      id_usuario: Number(idUsuario),
    };

    try {
      if (productoEditar) {
        await axios.put(
          '/api/productos/' + productoEditar.id,
          datos
        );
      } else {
        await axios.post('/api/productos', datos);
      }

      onGuardar();

    } catch (error) {
      console.error('Error al guardar producto:', error);

      if (error.response) {
        alert(
          error.response.data.error ||
          'Ocurrió un error al guardar el producto.'
        );
      } else {
        alert('Ocurrió un error al guardar el producto.');
      }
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
        {productoEditar
          ? 'Editar Producto'
          : 'Agregar Producto'}
      </h2>

      {/* NOMBRE */}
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

      {/* CATEGORÍA */}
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

      {/* PROVEEDOR */}
      <div>
        <label>Proveedor:</label>
        <br />

        <select
          value={idProveedor}
          onChange={(e) => setIdProveedor(e.target.value)}
          required
        >
          <option value="">
            Selecciona un proveedor
          </option>

          {proveedores.map((proveedor) => (
            <option
              key={proveedor.id_proveedor}
              value={proveedor.id_proveedor}
            >
              {proveedor.nombre_proveedor}
            </option>
          ))}
        </select>
      </div>

      <br />

      {/* USUARIO */}
      <div>
        <label>Usuario:</label>
        <br />

        <select
          value={idUsuario}
          onChange={(e) => setIdUsuario(e.target.value)}
          required
        >
          <option value="">
            Selecciona un usuario
          </option>

          {usuarios.map((usuario) => (
            <option
              key={usuario.id}
              value={usuario.id}
            >
              {usuario.nombre}
            </option>
          ))}
        </select>
      </div>

      <br />

      {/* PRECIO */}
      <div>
        <label>Precio:</label>
        <br />

        <input
          type="number"
          min="0"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          required
        />
      </div>

      <br />

      <button type="submit">
        {productoEditar
          ? 'Guardar cambios'
          : 'Agregar producto'}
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