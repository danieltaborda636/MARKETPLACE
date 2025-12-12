import Pedido from "../models/pedido.js";
import DetallePedido from "../models/DetallePedido.js";
import Productos from "../models/Productos.js";

// Ver detalle de un pedido específico
export const verPedido = async (req, res) => {
  const { id } = req.params;

  try {
    const pedido = await Pedido.findByPk(id, {
      include: [
        {
          model: DetallePedido,
          as: 'detalles',
          include: [
            {
              model: Productos,
              as: 'producto'
            }
          ]
        }
      ]
    });

    if (!pedido) {
      req.flash('error', 'Pedido no encontrado');
      return res.redirect('/mis-pedidos');
    }

    if (pedido.usuarioId !== req.user.id) {
      req.flash('error', 'No tienes permiso para ver este pedido');
      return res.redirect('/mis-pedidos');
    }

    res.render('pedido-detalle', {
      pagina: `Pedido #${pedido.id}`,
      pedido,
      csrfToken: req.csrfToken()
    });

  } catch (error) {
    console.error('Error al cargar el pedido:', error);
    req.flash('error', 'Error al cargar el pedido');
    res.redirect('/mis-pedidos');
  }
};

// Ver todos los pedidos del usuario
export const misPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.findAll({
      where: {
        usuarioId: req.user.id
      },
      include: [
        {
          model: DetallePedido,
          as: 'detalles',
          include: [
            {
              model: Productos,
              as: 'producto'
            }
          ]
        }
      ],
      order: [['fecha_pedido', 'DESC']]
    });

    res.render('mis-pedidos', {
      pagina: 'Mis Pedidos',
      pedidos,
      csrfToken: req.csrfToken()
    });

  } catch (error) {
    console.error('Error al cargar pedidos:', error);
    req.flash('error', 'Error al cargar tus pedidos');
    res.render('mis-pedidos', {
      pagina: 'Mis Pedidos',
      pedidos: [],
      csrfToken: req.csrfToken()
    });
  }
};

// Cancelar un pedido pendiente
export const cancelarPedido = async (req, res) => {
  const { id } = req.params;

  try {
    const pedido = await Pedido.findByPk(id, {
      include: [
        {
          model: DetallePedido,
          as: 'detalles'
        }
      ]
    });

    if (!pedido) {
      req.flash('error', 'Pedido no encontrado');
      return res.redirect('/mis-pedidos');
    }

    if (pedido.usuarioId !== req.user.id) {
      req.flash('error', 'No tienes permiso para cancelar este pedido');
      return res.redirect('/mis-pedidos');
    }

    if (pedido.estado !== 'pendiente') {
      req.flash('error', 'Solo puedes cancelar pedidos pendientes');
      return res.redirect(`/mis-pedidos/${id}`);
    }

    // Devolver stock
    for (const detalle of pedido.detalles) {
      const producto = await Productos.findByPk(detalle.productoId);
      if (producto) {
        await producto.update({
          stock: producto.stock + detalle.cantidad
        });
      }
    }

    await pedido.update({ estado: 'cancelado' });

    req.flash('success', 'Pedido cancelado exitosamente');
    return res.redirect(`/mis-pedidos/${id}`);

  } catch (error) {
    console.error('Error al cancelar pedido:', error);
    req.flash('error', 'Error al cancelar el pedido');
    return res.redirect('/mis-pedidos');
  }
};

export default { verPedido, misPedidos, cancelarPedido };
