'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

import FormularioUsuario from '../../components/FormularioUsuario';
import UsuarioCard from '../../components/UsuarioCard';

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [editando, setEditando] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarUsuarios();
  }, []);

  async function cargarUsuarios() {
    try {
      setCargando(true);

      const res = await axios.get('/api/usuarios');

      setUsuarios(res.data);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);

      alert('No se pudieron cargar los usuarios.');
    } finally {
      setCargando(false);
    }
  }

  async function eliminarUsuario(id) {
    if (!confirm('¿Seguro que deseas eliminar este usuario?')) {
      return;
    }

    try {
      await axios.delete('/api/usuarios/' + id);

      await cargarUsuarios();
    } catch (error) {
      console.error(error);

      const mensaje =
        error.response?.data?.error ||
        'No se pudo eliminar el usuario.';

      alert(mensaje);
    }
  }

  return (
    <main
      style={{
        padding: '2rem',
        maxWidth: '900px',
        margin: '0 auto',
      }}
    >
      <h1>Gestión de Usuarios</h1>

      <FormularioUsuario
        usuarioEditar={editando}
        onGuardar={() => {
          setEditando(null);
          cargarUsuarios();
        }}
        onCancelar={() => setEditando(null)}
      />

      <h2>Lista de Usuarios</h2>

      {cargando && <p>Cargando usuarios...</p>}

      {!cargando && usuarios.length === 0 && (
        <p>No hay usuarios registrados.</p>
      )}

      {usuarios.map((usuario) => (
  <UsuarioCard
    key={usuario.id ?? usuario.id_usuario}
    usuario={usuario}
    onEditar={() =>
      setEditando(usuario)
    }
    onEliminar={() =>
      eliminarUsuario(usuario.id ?? usuario.id_usuario)
    }
  />
))}

    </main>
  );
}