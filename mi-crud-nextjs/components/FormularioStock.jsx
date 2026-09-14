'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

export default function FormularioStock({
  stockEditar,
  onGuardar,
  onCancelar,
}) {
  const [idProducto, setIdProducto] =
    useState('');

  const [cantidad, setCantidad] =
    useState('');

  const [productos, setProductos] =
    useState([]);

  useEffect(() => {
    cargarProductos();
  }, []);

  useEffect(() => {
    if (stockEditar) {
      setIdProducto(
        stockEditar.id_producto ?? ''
      );

      setCantidad(
        stockEditar.cantidad ?? ''
      );
    } else {
      limpiarFormulario();
    }
  }, [stockEditar]);

  async function cargarProductos() {
    try {
      const res = await axios.get(
        '/api/productos'
      );

      setProductos(res.data);

    } catch (error) {
      console.error(
        'Error al cargar productos:',
        error
      );

      alert(
        'No se pudieron cargar los productos.'
      );
    }
  }

  function limpiarFormulario() {
    setIdProducto('');
    setCantidad('');
  }

  async function manejarEnvio(e) {
    e.preventDefault();

    const datos = {
      id_producto: idProducto
        ? Number(idProducto)
        : null,

      cantidad: Number(cantidad),
    };

    try {
      if (stockEditar) {
        await axios.put(
          '/api/stock/' +
            stockEditar.id,
          datos
        );
      } else {
        await axios.post(
          '/api/stock',
          datos
        );
      }

      limpiarFormulario();

      onGuardar();

    } catch (error) {
      console.error(error);

      const mensaje =
        error.response?.data?.error ||
        'Ocurrió un error al guardar el stock.';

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
        {stockEditar
          ? 'Editar Stock'
          : 'Agregar Stock'}
      </h2>

      <div>
        <label>
          Producto:
        </label>

        <br />

        <select
          value={idProducto}
          onChange={(e) =>
            setIdProducto(
              e.target.value
            )
          }
          required
        >
          <option
            key="producto-vacio"
            value=""
          >
            Seleccionar producto
          </option>

          {productos.map(
            (producto) => (
              <option
                key={producto.id}
                value={producto.id}
              >
                {producto.nombre}
              </option>
            )
          )}
        </select>
      </div>

      <br />

      <div>
        <label>
          Cantidad:
        </label>

        <br />

        <input
          type="number"
          min="0"
          value={cantidad}
          onChange={(e) =>
            setCantidad(
              e.target.value
            )
          }
          required
        />
      </div>

      <br />

      <button type="submit">
        {stockEditar
          ? 'Guardar cambios'
          : 'Agregar stock'}
      </button>

      {stockEditar && (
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