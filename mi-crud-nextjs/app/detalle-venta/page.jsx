'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

import FormularioDetalleVenta from '../../components/FormularioDetalleVenta';
import DetalleVentaCard from '../../components/DetalleVentaCard';

export default function DetalleVentaPage() {
  const [detalles, setDetalles] =
    useState([]);

  const [editando, setEditando] =
    useState(null);

  const [cargando, setCargando] =
    useState(true);

  useEffect(() => {
    cargarDetalles();
  }, []);

  async function cargarDetalles() {
    try {
      setCargando(true);

      const res = await axios.get(
        '/api/detalle-venta'
      );

      setDetalles(res.data);

    } catch (error) {
      console.error(
        'Error al cargar detalles:',
        error
      );

      alert(
        'No se pudieron cargar los detalles de venta.'
      );

    } finally {
      setCargando(false);
    }
  }

  async function eliminarDetalle(id) {
    if (
      !confirm(
        '¿Seguro que deseas eliminar este detalle de venta?'
      )
    ) {
      return;
    }

    try {
      await axios.delete(
        '/api/detalle-venta/' + id
      );

      cargarDetalles();

    } catch (error) {
      console.error(error);

      const mensaje =
        error.response?.data?.error ||
        'No se pudo eliminar el detalle de venta.';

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
      <h1>
        Gestión de Detalles de Venta
      </h1>

      <FormularioDetalleVenta
        detalleEditar={editando}
        onGuardar={() => {
          setEditando(null);
          cargarDetalles();
        }}
        onCancelar={() =>
          setEditando(null)
        }
      />

      <h2>
        Lista de Detalles de Venta
      </h2>

      {cargando && (
        <p>
          Cargando detalles...
        </p>
      )}

      {!cargando &&
        detalles.length === 0 && (
          <p>
            No hay detalles de venta registrados.
          </p>
        )}

      {detalles.map((detalle) => (
        <DetalleVentaCard
          key={detalle.id_detalle}
          detalle={detalle}
          onEditar={() =>
            setEditando(detalle)
          }
          onEliminar={() =>
            eliminarDetalle(
              detalle.id_detalle
            )
          }
        />
      ))}
    </main>
  );
}