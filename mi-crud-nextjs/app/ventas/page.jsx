'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

import FormularioVenta from '../../components/FormularioVenta';
import VentaCard from '../../components/VentaCard';

export default function VentasPage() {
  const [ventas, setVentas] = useState([]);
  const [editando, setEditando] = useState(null);
  const [cargando, setCargando] = useState(true);

  // ==================================================
  // CARGAR VENTAS
  // ==================================================

  useEffect(() => {
    cargarVentas();
  }, []);

  async function cargarVentas() {
    try {
      setCargando(true);

      const res = await axios.get(
        '/api/ventas'
      );

      if (Array.isArray(res.data)) {
        setVentas(res.data);
      } else {
        setVentas([]);
      }

    } catch (error) {
      console.error(
        'Error al cargar ventas:',
        error
      );

      alert(
        'No se pudieron cargar las ventas.'
      );

    } finally {
      setCargando(false);
    }
  }

  // ==================================================
  // EDITAR
  // ==================================================

  function editarVenta(venta) {
    setEditando(venta);
  }

  // ==================================================
  // ELIMINAR
  // ==================================================

  async function eliminarVenta(id) {
    if (!id) {
      alert(
        'No se pudo identificar la venta.'
      );
      return;
    }

    const confirmar = window.confirm(
      '¿Seguro que deseas eliminar esta venta?'
    );

    if (!confirmar) {
      return;
    }

    try {
      await axios.delete(
        `/api/ventas/${id}`
      );

      // Si estábamos editando esta venta,
      // cancelar edición.
      if (
        editando &&
        editando.id === id
      ) {
        setEditando(null);
      }

      await cargarVentas();

      alert(
        'Venta eliminada correctamente.'
      );

    } catch (error) {
      console.error(
        'Error al eliminar venta:',
        error
      );

      const mensaje =
        error.response?.data?.error ||
        'No se pudo eliminar la venta.';

      alert(mensaje);
    }
  }

  // ==================================================
  // GUARDAR
  // ==================================================

  function ventaGuardada() {
    setEditando(null);
    cargarVentas();
  }

  // ==================================================
  // CANCELAR EDICIÓN
  // ==================================================

  function cancelarEdicion() {
    setEditando(null);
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
        Gestión de Ventas
      </h1>

      <FormularioVenta
        ventaEditar={editando}
        onGuardar={ventaGuardada}
        onCancelar={cancelarEdicion}
      />

      <h2>
        Lista de Ventas
      </h2>

      {cargando && (
        <p>
          Cargando ventas...
        </p>
      )}

      {!cargando &&
        ventas.length === 0 && (
          <p>
            No hay ventas registradas.
          </p>
        )}

      {!cargando &&
        ventas.map((venta) => (
          <VentaCard
            key={venta.id}
            venta={venta}
            onEditar={() =>
              editarVenta(venta)
            }
            onEliminar={() =>
              eliminarVenta(venta.id)
            }
          />
        ))}
    </main>
  );
}