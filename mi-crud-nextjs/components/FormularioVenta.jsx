'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';

export default function FormularioVenta({
  ventaEditar,
  onGuardar,
  onCancelar,
}) {
  const [cliente, setCliente] = useState('');
  const [cantidadVendida, setCantidadVendida] =
    useState('');
  const [valorVenta, setValorVenta] =
    useState('');
  const [fechaVenta, setFechaVenta] =
    useState('');
  const [idProducto, setIdProducto] =
    useState('');
  const [idUsuario, setIdUsuario] =
    useState('');

  const [productos, setProductos] =
    useState([]);
  const [usuarios, setUsuarios] =
    useState([]);

  const [guardando, setGuardando] =
    useState(false);

  // ==================================================
  // CARGAR PRODUCTOS Y USUARIOS
  // ==================================================

  useEffect(() => {
    cargarProductos();
    cargarUsuarios();
  }, []);

  // ==================================================
  // CARGAR DATOS AL EDITAR
  // ==================================================

  useEffect(() => {
    if (ventaEditar) {
      setCliente(
        ventaEditar.cliente ?? ''
      );

      setCantidadVendida(
        ventaEditar.cantidad_vendida ?? ''
      );

      setValorVenta(
        ventaEditar.valor_venta ?? ''
      );

      setFechaVenta(
        ventaEditar.fecha_venta
          ? String(
              ventaEditar.fecha_venta
            ).substring(0, 10)
          : ''
      );

      setIdProducto(
        ventaEditar.id_producto
          ? String(
              ventaEditar.id_producto
            )
          : ''
      );

      setIdUsuario(
        ventaEditar.id_usuario
          ? String(
              ventaEditar.id_usuario
            )
          : ''
      );

    } else {
      limpiarFormulario();
    }
  }, [ventaEditar]);

  // ==================================================
  // PRODUCTOS
  // ==================================================

  async function cargarProductos() {
    try {
      const res = await axios.get(
        '/api/productos'
      );

      setProductos(
        Array.isArray(res.data)
          ? res.data
          : []
      );

    } catch (error) {
      console.error(
        'Error al cargar productos:',
        error
      );

      setProductos([]);
    }
  }

  // ==================================================
  // USUARIOS
  // ==================================================

  async function cargarUsuarios() {
    try {
      const res = await axios.get(
        '/api/usuarios'
      );

      setUsuarios(
        Array.isArray(res.data)
          ? res.data
          : []
      );

    } catch (error) {
      console.error(
        'Error al cargar usuarios:',
        error
      );

      setUsuarios([]);
    }
  }

  // ==================================================
  // LIMPIAR
  // ==================================================

  function limpiarFormulario() {
    setCliente('');
    setCantidadVendida('');
    setValorVenta('');
    setFechaVenta('');
    setIdProducto('');
    setIdUsuario('');
  }

  // ==================================================
  // GUARDAR
  // ==================================================

  async function manejarEnvio(e) {
    e.preventDefault();

    if (guardando) {
      return;
    }

    // ==================================================
    // VALIDACIONES
    // ==================================================

    if (!cliente.trim()) {
      alert(
        'Debes ingresar el cliente.'
      );
      return;
    }

    if (
      !cantidadVendida ||
      Number(cantidadVendida) <= 0
    ) {
      alert(
        'La cantidad vendida debe ser mayor que 0.'
      );
      return;
    }

    if (
      valorVenta === '' ||
      Number(valorVenta) < 0
    ) {
      alert(
        'Debes ingresar un valor válido para la venta.'
      );
      return;
    }

    if (!fechaVenta) {
      alert(
        'Debes seleccionar una fecha.'
      );
      return;
    }

    if (!idProducto) {
      alert(
        'Debes seleccionar un producto.'
      );
      return;
    }

    if (!idUsuario) {
      alert(
        'Debes seleccionar un usuario.'
      );
      return;
    }

    // ==================================================
    // DATOS
    // ==================================================

    const datos = {
      cliente: cliente.trim(),

      cantidad_vendida:
        Number(cantidadVendida),

      valor_venta:
        Number(valorVenta),

      fecha_venta:
        fechaVenta,

      id_producto:
        Number(idProducto),

      id_usuario:
        Number(idUsuario),
    };

    try {
      setGuardando(true);

      // ==================================================
      // EDITAR
      // ==================================================

      if (ventaEditar) {
        await axios.put(
          `/api/ventas/${ventaEditar.id}`,
          datos
        );

        alert(
          'Venta actualizada correctamente.'
        );
      }

      // ==================================================
      // REGISTRAR
      // ==================================================

      else {
        await axios.post(
          '/api/ventas',
          datos
        );

        alert(
          'Venta registrada correctamente.'
        );
      }

      limpiarFormulario();

      onGuardar();

    } catch (error) {
      console.error(
        'Error al guardar venta:',
        error
      );

      const mensaje =
        error.response?.data?.error ||
        'Ocurrió un error al guardar la venta.';

      alert(mensaje);

    } finally {
      setGuardando(false);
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
        {ventaEditar
          ? 'Editar Venta'
          : 'Agregar Venta'}
      </h2>

      {/* CLIENTE */}

      <div>
        <label>
          Cliente:
        </label>

        <br />

        <input
          type="text"
          value={cliente}
          onChange={(e) =>
            setCliente(
              e.target.value
            )
          }
          required
        />
      </div>

      <br />

      {/* CANTIDAD */}

      <div>
        <label>
          Cantidad vendida:
        </label>

        <br />

        <input
          type="number"
          min="1"
          value={cantidadVendida}
          onChange={(e) =>
            setCantidadVendida(
              e.target.value
            )
          }
          required
        />
      </div>

      <br />

      {/* VALOR */}

      <div>
        <label>
          Valor de la venta:
        </label>

        <br />

        <input
          type="number"
          min="0"
          step="0.01"
          value={valorVenta}
          onChange={(e) =>
            setValorVenta(
              e.target.value
            )
          }
          required
        />
      </div>

      <br />

      {/* FECHA */}

      <div>
        <label>
          Fecha:
        </label>

        <br />

        <input
          type="date"
          value={fechaVenta}
          onChange={(e) =>
            setFechaVenta(
              e.target.value
            )
          }
          required
        />
      </div>

      <br />

      {/* PRODUCTO */}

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
          <option value="">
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

      {/* USUARIO */}

      <div>
        <label>
          Usuario:
        </label>

        <br />

        <select
          value={idUsuario}
          onChange={(e) =>
            setIdUsuario(
              e.target.value
            )
          }
          required
        >
          <option value="">
            Seleccionar usuario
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

      {/* BOTONES */}

      <button
        type="submit"
        disabled={guardando}
      >
        {guardando
          ? 'Guardando...'
          : ventaEditar
            ? 'Guardar cambios'
            : 'Registrar venta'}
      </button>

      {ventaEditar && (
        <button
          type="button"
          onClick={onCancelar}
          disabled={guardando}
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