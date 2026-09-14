'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

export default function FormularioUsuario({
  usuarioEditar,
  onGuardar,
  onCancelar,
}) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');

  // Cargar los datos del usuario cuando se selecciona para editar
  useEffect(() => {
    if (usuarioEditar) {
      setNombre(usuarioEditar.nombre ?? '');
      setCorreo(usuarioEditar.correo ?? '');
      setContrasena(usuarioEditar.contrasena ?? '');
    } else {
      setNombre('');
      setCorreo('');
      setContrasena('');
    }
  }, [usuarioEditar]);

  async function manejarEnvio(e) {
    e.preventDefault();

    const datos = {
      nombre,
      correo,
      contrasena,
    };

    try {
      if (usuarioEditar) {
        // EDITAR USUARIO
        await axios.put(
  '/api/usuarios/' + usuarioEditar.id,
  datos
);
      } else {
        // CREAR USUARIO
        await axios.post(
          '/api/usuarios',
          datos
        );
      }

      // Avisar a UsuariosPage que se guardó correctamente
      onGuardar();

      // Limpiar formulario
      setNombre('');
      setCorreo('');
      setContrasena('');

    } catch (error) {
      console.error('Error al guardar usuario:', error);

      const mensaje =
        error.response?.data?.error ||
        'Ocurrió un error al guardar el usuario.';

      alert(mensaje);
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
        {usuarioEditar
          ? 'Editar Usuario'
          : 'Agregar Usuario'}
      </h2>

      <div>
        <label>Nombre:</label>
        <br />

        <input
          type="text"
          value={nombre}
          onChange={(e) =>
            setNombre(e.target.value)
          }
          required
        />
      </div>

      <br />

      <div>
        <label>Correo:</label>
        <br />

        <input
          type="email"
          value={correo}
          onChange={(e) =>
            setCorreo(e.target.value)
          }
          required
        />
      </div>

      <br />

      <div>
        <label>Contraseña:</label>
        <br />

        <input
          type="password"
          value={contrasena}
          onChange={(e) =>
            setContrasena(e.target.value)
          }
          required
        />
      </div>

      <br />

      <button type="submit">
        {usuarioEditar
          ? 'Guardar cambios'
          : 'Agregar usuario'}
      </button>

      {usuarioEditar && (
        <button
          type="button"
          onClick={onCancelar}
          style={{
            marginLeft: '10px',
          }}
        >
          Cancelar
        </button>
      )}
    </form>
  );
}
