import express from "express";
import {
  inicio,
  categoria,
  noEncontrado,
  buscador,
  misPedidos,
  detallePedido
} from "../controllers/appController.js";
import {
  agregar,
  verCarrito,
  actualizarCantidad,
  eliminar,
  vaciar,
  realizarPedido
} from "../controllers/carritoController.js";
import {
  listarPedidosAdmin,
  actualizarEstado
} from "../controllers/adminPedidoController.js";
import {
  verPerfil,
  actualizarPerfil,
  cambiarPassword
} from "../controllers/perfilController.js";
import {
  dashboardAdmin
} from "../controllers/dashboardController.js";

import protegerRuta from "../middleware/protegerRuta.js";
import verificarAdmin from "../middleware/verificarAdmin.js";

const router = express.Router();

// Página de Inicio
router.get("/", inicio);

// Categorías
router.get("/categorias/:id", categoria);

// Página 404
router.get("/404", noEncontrado);

// Buscador
router.post("/buscador", buscador);

// Carrito
router.get('/carrito', verCarrito);
router.post('/carrito/agregar/:id', agregar);
router.post('/carrito/actualizar/:id', actualizarCantidad);
router.post('/carrito/eliminar/:id', eliminar);
router.post('/carrito/vaciar', vaciar);
router.post('/carrito/realizar-pedido', protegerRuta, realizarPedido);

// Mis pedidos
router.get('/mis-pedidos', protegerRuta, misPedidos);
router.get('/mis-pedidos/:id', protegerRuta, detallePedido);

// Perfil
router.get('/perfil', protegerRuta, verPerfil);
router.post('/perfil/:id', protegerRuta, actualizarPerfil);
router.post('/perfil/:id/password', protegerRuta, cambiarPassword);

// Admin - Dashboard
router.get('/admin/dashboard', protegerRuta, verificarAdmin, dashboardAdmin);

// Admin - Gestionar pedidos
router.get('/admin/pedidos', protegerRuta, verificarAdmin, listarPedidosAdmin);
router.post('/admin/pedidos/:id/estado', protegerRuta, verificarAdmin, actualizarEstado);

export default router;
