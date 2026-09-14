'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

import FormularioStock from '../../components/FormularioStock';
import StockCard from '../../components/StockCard';

export default function StockPage() {
  const [stock, setStock] = useState([]);
  const [editando, setEditando] =
    useState(null);

  const [cargando, setCargando] =
    useState(true);

  useEffect(() => {
    cargarStock();
  }, []);

  async function cargarStock() {
    try {
      setCargando(true);

      const res = await axios.get(
        '/api/stock'
      );

      setStock(res.data);

    } catch (error) {
      console.error(
        'Error al cargar stock:',
        error
      );

      alert(
        'No se pudo cargar el stock.'
      );

    } finally {
      setCargando(false);
    }
  }

  async function eliminarStock(id) {
    if (
      !confirm(
        '¿Seguro que deseas eliminar este registro de stock?'
      )
    ) {
      return;
    }

    try {
      await axios.delete(
        '/api/stock/' + id
      );

      cargarStock();

    } catch (error) {
      console.error(error);

      const mensaje =
        error.response?.data?.error ||
        'No se pudo eliminar el stock.';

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
        Gestión de Stock
      </h1>

      <FormularioStock
        stockEditar={editando}

        onGuardar={() => {
          setEditando(null);
          cargarStock();
        }}

        onCancelar={() =>
          setEditando(null)
        }
      />

      <h2>
        Lista de Stock
      </h2>

      {cargando && (
        <p>
          Cargando stock...
        </p>
      )}

      {!cargando &&
        stock.length === 0 && (
          <p>
            No hay registros de stock.
          </p>
        )}

      {stock.map((item) => (
        <StockCard
          key={item.id}
          stock={item}
          onEditar={() =>
            setEditando(item)
          }
          onEliminar={() =>
            eliminarStock(item.id)
          }
        />
      ))}
    </main>
  );
}