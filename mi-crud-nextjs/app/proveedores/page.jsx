'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

import FormularioProveedor from '../../components/FormularioProveedor';
import ProveedorCard from '../../components/ProveedorCard';

export default function ProveedoresPage() {
  const [proveedores, setProveedores] = useState([]);
  const [proveedorEditar, setProveedorEditar] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarProveedores();
  }, []);

  async function cargarProveedores() {
    try {
      setCargando(true);

      const res = await axios.get('/api/proveedores');

      setProveedores(res.data);
    } catch (error) {
      console.error(
        'Error al cargar proveedores:',
        error
      );

      alert('No se pudieron cargar los proveedores.');
    } finally {
      setCargando(false);
    }
  }

  async function eliminarProveedor(id) {
    if (
      !confirm(
        '¿Seguro que deseas eliminar este proveedor?'
      )
    ) {
      return;
    }

    try {
      await axios.delete('/api/proveedores/' + id);

      cargarProveedores();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.error ||
          'No se pudo eliminar el proveedor.'
      );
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
      <h1>Gestión de Proveedores</h1>

      <FormularioProveedor
        proveedorEditar={proveedorEditar}
        onGuardar={() => {
          setProveedorEditar(null);
          cargarProveedores();
        }}
        onCancelar={() => {
          setProveedorEditar(null);
        }}
      />

      <h2>Lista de Proveedores</h2>

      {cargando && <p>Cargando proveedores...</p>}

      {!cargando && proveedores.length === 0 && (
        <p>
          No hay proveedores registrados.
        </p>
      )}

      {proveedores.map((proveedor) => (
        <ProveedorCard
          key={proveedor.id_proveedor}
          proveedor={proveedor}
          onEditar={() =>
            setProveedorEditar(proveedor)
          }
          onEliminar={() =>
            eliminarProveedor(
              proveedor.id_proveedor
            )
          }
        />
      ))}
    </main>
  );
}