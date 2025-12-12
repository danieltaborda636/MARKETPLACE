import Productos from "../models/Productos.js";
import Pedido from "../models/pedido.js";
import DetallePedido from "../models/detalle_pedidos.js";
import db from "../config/db.js";


// Helper para leer carrito de cookies
const getCartFromCookies = (req) => {
  try {
    const cart = req.cookies.cart ? JSON.parse(req.cookies.cart) : [];
    return Array.isArray(cart) ? cart : [];
  } catch (e) {
    return [];
  }
};

// Helper para guardar carrito en cookies
const saveCartToCookies = (res, cart) => {
  res.cookie('cart', JSON.stringify(cart), {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 días
  });
};

export const agregar = async (req, res) => {
  const { id } = req.params;

  try {
    const producto = await Productos.findByPk(id);
    if (!producto) {
      req.flash('error', 'Producto no encontrado');
      return res.redirect('/');
    }

    const cart = getCartFromCookies(req);
    const existente = cart.find(item => String(item.id) === String(id));

    if (existente) {
      const nuevaCantidad = (existente.cantidad || 1) + 1;
      if (producto.stock != null && nuevaCantidad > producto.stock) {
        req.flash('error', `No hay suficiente stock para ${producto.titulo}. Stock disponible: ${producto.stock}`);
        return res.redirect('/carrito');
      }
      existente.cantidad = nuevaCantidad;
    } else {
      cart.push({
        id: producto.id,
        titulo: producto.titulo,
        precio: parseFloat(producto.precio),
        imagen: producto.imagen,
        cantidad: 1
      });
    }

    saveCartToCookies(res, cart);
    req.flash('success', 'Producto agregado al carrito');
    res.redirect('/carrito');
  } catch (error) {
    console.error('Error al agregar al carrito:', error);
    req.flash('error', 'Error al agregar el producto');
    res.redirect('/');
  }
};

export const verCarrito = (req, res) => {
  try {
    const cart = getCartFromCookies(req);
    const total = cart.reduce((acc, item) => acc + (item.precio * (item.cantidad || 1)), 0);

    res.render('carrito', {
      pagina: 'Mi Carrito',
      cart,
      total,
      csrfToken: req.csrfToken()
    });
  } catch (error) {
    console.error('Error al ver carrito:', error);
    res.status(500).render('404');
  }
};

export const actualizarCantidad = async (req, res) => {
  const { id } = req.params;
  const { cantidad } = req.body;

  // Normalizar y validar cantidad
  const cantidadNum = parseInt(cantidad, 10);

  try {
    if (isNaN(cantidadNum) || cantidadNum < 1) {
      req.flash('error', 'La cantidad debe ser un número mayor a 0');
      return res.redirect('/carrito');
    }

    const cart = getCartFromCookies(req);
    const item = cart.find(item => String(item.id) === String(id));

    if (item) {
      // Verificar stock disponible
      const producto = await Productos.findByPk(id);
      if (producto && producto.stock != null && cantidadNum > producto.stock) {
        req.flash('error', `No puedes solicitar más de ${producto.stock} unidades para ${producto.titulo}`);
        return res.redirect('/carrito');
      }
      item.cantidad = cantidadNum;
      saveCartToCookies(res, cart);
      req.flash('success', 'Cantidad actualizada');
    } else {
      req.flash('error', 'Producto no encontrado en el carrito');
    }

    res.redirect('/carrito');
  } catch (error) {
    console.error('Error al actualizar cantidad:', error);
    req.flash('error', 'Error al actualizar la cantidad');
    res.redirect('/carrito');
  }
};

export const eliminar = (req, res) => {
  try {
    const { id } = req.params;
    const cart = getCartFromCookies(req);
    const nuevoCarrito = cart.filter(item => String(item.id) !== String(id));

    saveCartToCookies(res, nuevoCarrito);
    req.flash('success', 'Producto eliminado del carrito');
    res.redirect('/carrito');
  } catch (error) {
    console.error('Error al eliminar:', error);
    req.flash('error', 'Error al eliminar el producto');
    res.redirect('/carrito');
  }
};

export const vaciar = (req, res) => {
  try {
    saveCartToCookies(res, []);
    req.flash('success', 'Carrito vaciado');
    res.redirect('/carrito');
  } catch (error) {
    console.error('Error al vaciar carrito:', error);
    req.flash('error', 'Error al vaciar el carrito');
    res.redirect('/carrito');
  }
};

export const realizarPedido = async (req, res) => {
  try {
    console.log('🛒 [realizarPedido] Iniciando...');
    console.log('👤 req.usuario:', req.usuario ? req.usuario.id : 'undefined');
    console.log('👤 req.user:', req.user ? req.user.id : 'undefined');
    
    const cart = getCartFromCookies(req);
    console.log('🛍️  Carrito items:', cart.length);

    if (cart.length === 0) {
      req.flash('error', 'El carrito está vacío');
      return res.redirect('/carrito');
    }

    const usuarioId = req.usuario ? req.usuario.id : (req.user ? req.user.id : null);
    if (!usuarioId) {
      console.error('❌ No hay usuarioId disponible');
      req.flash('error', 'Debes estar autenticado para hacer un pedido');
      return res.redirect('/auth/login');
    }

    const total = cart.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
    console.log('💰 Total:', total);

    // Verificar stock para todos los items antes de crear el pedido
    for (const item of cart) {
      const producto = await Productos.findByPk(item.id);
      if (!producto) {
        req.flash('error', `El producto ${item.titulo} ya no está disponible`);
        return res.redirect('/carrito');
      }
      if (producto.stock != null && item.cantidad > producto.stock) {
        req.flash('error', `Stock insuficiente para ${producto.titulo}. Disponible: ${producto.stock}`);
        return res.redirect('/carrito');
      }
    }

    // Usar transacción para crear pedido, detalles y decrementar stock
    const transaction = await db.transaction();
    let pedido;
    try {
      pedido = await Pedido.create({
        usuarioId: usuarioId,
        total: total,
        estado: 'pendiente',
        fecha_pedido: new Date()
      }, { transaction });

      // Crear detalles del pedido y decrementar stock
      for (const item of cart) {
        await DetallePedido.create({
          pedidoId: pedido.id,
          productoId: item.id,
          cantidad: item.cantidad,
          precio: item.precio,
          subtotal: item.precio * item.cantidad
        }, { transaction });

        // Decrementar stock
        const producto = await Productos.findByPk(item.id, { transaction });
        const nuevoStock = producto.stock - item.cantidad;
        const updateData = { stock: nuevoStock };
        
        // Si stock llega a 0, desactivar el producto
        if (nuevoStock <= 0) {
          updateData.publicado = false;
          console.log(`⚠️  Stock agotado para ${producto.titulo} - Producto desactivado`);
        }
        
        await producto.update(updateData, { transaction });
      }

      await transaction.commit();
      console.log('✅ Pedido #' + pedido.id + ' creado');
      console.log('✅ Detalles creados y stock actualizado');
    } catch (txErr) {
      await transaction.rollback();
      throw txErr;
    }

    // Vaciar carrito
    saveCartToCookies(res, []);
    console.log('🎉 Carrito vaciado y pedido completado');
    req.flash('success', `Pedido realizado exitosamente. ID: ${pedido.id}`);
    res.redirect('/mis-pedidos');
  } catch (error) {
    console.error('❌ Error al realizar pedido:', error.message);
    console.error('Stack:', error.stack);
    req.flash('error', 'Error al realizar el pedido');
    res.redirect('/carrito');
  }
};

export default {
  agregar,
  verCarrito,
  actualizarCantidad,
  eliminar,
  vaciar,
  realizarPedido
};