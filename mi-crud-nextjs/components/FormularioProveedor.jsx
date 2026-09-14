'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

export default function FormularioProveedor({
  proveedorEditar,
  onGuardar,
  onCancelar,
}) {
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');

  useEffect(() => {
    if (proveedorEditar) {
      setNombre(proveedorEditar.nombre ?? '');
      setTelefono(proveedorEditar.telefono ?? '');
      setCorreo(proveedorEditar.correo_electronico ?? '');
    } else {
      setNombre('');
      setTelefono('');
      setCorreo('');
    }
  }, [proveedorEditar]);

  async function manejarEnvio(e) {
    e.preventDefault();

    const datos = {
      nombre,
      telefono,
      correo,
    };

    try {
      if (proveedorEditar) {
        await axios.put(
          '/api/proveedores/' + proveedorEditar.id_proveedor,
          datos
        );
      } else {
        await axios.post('/api/proveedores', datos);
      }

      onGuardar();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.error ||
          'Ocurrió un error al guardar el proveedor.'
      );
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
        {proveedorEditar
          ? 'Editar Proveedor'
          : 'Agregar Proveedor'}
      </h2>

      <div>
        <label>Nombre del proveedor:</label>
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
        <label>Teléfono:</label>
        <br />

        <input
          type="text"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          required
        />
      </div>

      <br />

      <div>
        <label>Correo electrónico:</label>
        <br />

        <input
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />
      </div>

      <br />

      <button type="submit">
        {proveedorEditar
          ? 'Guardar cambios'
          : 'Agregar proveedor'}
      </button>

      {proveedorEditar && (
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