import { Pedidos, DetallePedidos, Productos, Usuarios } from '../models/index.js';

export const listarPedidosAdmin = async (req, res) => {
  try {
    const pedidos = await Pedidos.findAll({
      include: [
        {
          model: DetallePedidos,
          include: [
            {
              model: Productos,
              as: 'producto'
            }
          ]
        },
        {
          model: Usuarios,
          as: 'usuario'
        }
      ],
      order: [['fecha_pedido', 'DESC']]
    });

    res.render('admin/pedidos', {
      pagina: 'Pedidos - Admin',
      pedidos,
      csrfToken: req.csrfToken()
    });
  } catch (error) {
    console.error('Error al listar pedidos admin:', error);
    req.flash('error', 'Error al cargar pedidos');
    res.redirect('/');
  }
};

export const actualizarEstado = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  const estadosValidos = ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'];
  if (!estadosValidos.includes(estado)) {
    req.flash('error', 'Estado inválido');
    return res.redirect('/admin/pedidos');
  }

  try {
    const pedido = await Pedidos.findByPk(id);
    if (!pedido) {
      req.flash('error', 'Pedido no encontrado');
      return res.redirect('/admin/pedidos');
    }

    // Si se marca como cancelado y antes no lo estaba, devolver stock
    const prevEstado = pedido.estado;
    if (estado === 'cancelado' && prevEstado !== 'cancelado') {
      // Obtener detalles y devolver stock
      const detalles = await DetallePedidos.findAll({ where: { pedidoId: pedido.id } });
      for (const det of detalles) {
        const productoId = det.productoId || det.producto_id;
        const producto = await Productos.findByPk(productoId);
        if (producto) {
          const nuevoStock = producto.stock + det.cantidad;
          const updateData = { stock: nuevoStock };
          
          // Si stock es > 0 y estaba desactivado, reactivar
          if (nuevoStock > 0 && !producto.publicado) {
            updateData.publicado = true;
            console.log(`✅ Stock restaurado para ${producto.titulo} - Producto reactivado`);
          }
          
          await producto.update(updateData);
        }
      }
    }

    await pedido.update({ estado });
    req.flash('success', `Estado del pedido #${pedido.id} actualizado a ${estado}`);
    res.redirect('/admin/pedidos');
  } catch (error) {
    console.error('Error al actualizar estado del pedido:', error);
    req.flash('error', 'Error al actualizar el estado');
    res.redirect('/admin/pedidos');
  }
};

export default { listarPedidosAdmin, actualizarEstado };
