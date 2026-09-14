'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

export default function FormularioDetalleVenta({
  detalleEditar,
  onGuardar,
  onCancelar,
}) {
  const [idVenta, setIdVenta] = useState('');
  const [idProducto, setIdProducto] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [precioUnitario, setPrecioUnitario] =
    useState('');
  const [detalle, setDetalle] = useState('');

  const [ventas, setVentas] = useState([]);
  const [productos, setProductos] = useState([]);

  useEffect(() => {
    cargarVentas();
    cargarProductos();
  }, []);

  useEffect(() => {
    if (detalleEditar) {
      setIdVenta(
        detalleEditar.id_venta ?? ''
      );

      setIdProducto(
        detalleEditar.id_producto ?? ''
      );

      setCantidad(
        detalleEditar.cantidad ?? ''
      );

      setPrecioUnitario(
        detalleEditar.precio_unitario ?? ''
      );

      setDetalle(
        detalleEditar.detalle ?? ''
      );
    } else {
      limpiarFormulario();
    }
  }, [detalleEditar]);

  async function cargarVentas() {
    try {
      const res = await axios.get(
        '/api/ventas'
      );

      setVentas(res.data);
    } catch (error) {
      console.error(
        'Error al cargar ventas:',
        error
      );
    }
  }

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
    }
  }

  function limpiarFormulario() {
    setIdVenta('');
    setIdProducto('');
    setCantidad('');
    setPrecioUnitario('');
    setDetalle('');
  }

  async function manejarEnvio(e) {
    e.preventDefault();

    const datos = {
      id_venta: Number(idVenta),
      id_producto: Number(idProducto),
      cantidad: Number(cantidad),
      precio_unitario:
        Number(precioUnitario),
      detalle,
    };

    try {
      if (detalleEditar) {
        await axios.put(
          '/api/detalle-venta/' +
            detalleEditar.id_detalle,
          datos
        );
      } else {
        await axios.post(
          '/api/detalle-venta',
          datos
        );
      }

      limpiarFormulario();

      onGuardar();

    } catch (error) {
      console.error(error);

      const mensaje =
        error.response?.data?.error ||
        'Ocurrió un error al guardar el detalle de venta.';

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
        {detalleEditar
          ? 'Editar Detalle de Venta'
          : 'Agregar Detalle de Venta'}
      </h2>

      {/* VENTA */}

      <div>
        <label>Venta:</label>
        <br />

        <select
          value={idVenta}
          onChange={(e) =>
            setIdVenta(e.target.value)
          }
          required
        >
          <option
            value=""
            key="venta-vacia"
          >
            Seleccionar venta
          </option>

          {ventas.map((venta) => (
  <option
    key={venta.id}
    value={venta.id}
  >
    Venta #{venta.id} - {venta.cliente}
  </option>
))}
        </select>
      </div>

      <br />

      {/* PRODUCTO */}

      <div>
        <label>Producto:</label>
        <br />

        <select
          value={idProducto}
          onChange={(e) =>
            setIdProducto(e.target.value)
          }
          required
        >
          <option
            value=""
            key="producto-vacio"
          >
            Seleccionar producto
          </option>

          {productos.map((producto) => (
            <option
              key={producto.id}
              value={producto.id}
            >
              {producto.nombre}
            </option>
          ))}
        </select>
      </div>

      <br />

      {/* CANTIDAD */}

      <div>
        <label>Cantidad:</label>
        <br />

        <input
          type="number"
          min="1"
          value={cantidad}
          onChange={(e) =>
            setCantidad(e.target.value)
          }
          required
        />
      </div>

      <br />

      {/* PRECIO UNITARIO */}

      <div>
        <label>
          Precio unitario:
        </label>
        <br />

        <input
          type="number"
          min="0"
          step="0.01"
          value={precioUnitario}
          onChange={(e) =>
            setPrecioUnitario(
              e.target.value
            )
          }
          required
        />
      </div>

      <br />

      {/* DETALLE */}

      <div>
        <label>
          Detalle / Observaciones:
        </label>
        <br />

        <input
          type="text"
          value={detalle}
          onChange={(e) =>
            setDetalle(e.target.value)
          }
          maxLength="255"
        />
      </div>

      <br />

      <button type="submit">
        {detalleEditar
          ? 'Guardar cambios'
          : 'Agregar detalle'}
      </button>

      {detalleEditar && (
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