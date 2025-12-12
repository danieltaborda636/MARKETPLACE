import express from "express";
import { body } from "express-validator";

import {
  admin,
  crear,
  guardar,
  agregarImagen,
  almacenarImagen,
  editar,
  guardarCambios,
  eliminar,
  cambiarEstado,
  mostrarProducto
} from "../controllers/productoController.js";

import protegerRuta from "../middleware/protegerRuta.js";
import identificarUsuario from "../middleware/identificarUsuario.js";
import upload from "../middleware/subirImagen.js";
import verificarAdmin from "../middleware/verificarAdmin.js";
import { listarPedidosAdmin, actualizarEstado } from "../controllers/adminPedidoController.js";

const router = express.Router();


// =====================================================
//              ADMINISTRACIÓN DE PRODUCTOS
// =====================================================

// Panel admin
router.get("/mis-productos", protegerRuta, admin);

// Admin: gestionar pedidos
router.get('/admin/pedidos', protegerRuta, verificarAdmin, listarPedidosAdmin);
router.post('/admin/pedidos/:id/estado', protegerRuta, verificarAdmin, actualizarEstado);


// ---------- CREAR PRODUCTO ----------
router.get("/productos/crear", protegerRuta, crear);

router.post(
  "/productos/crear",
  protegerRuta,

  // VALIDACIONES
  body("titulo").notEmpty().withMessage("El título es obligatorio"),
  body("descripcion")
    .notEmpty().withMessage("La descripción es obligatoria")
    .isLength({ max: 500 })
    .withMessage("Máximo 500 caracteres"),
  body("precio").isNumeric().withMessage("El precio debe ser numérico"),
  body("categoriaId").isNumeric().withMessage("Selecciona una categoría"),

  guardar
);


// ---------- SUBIR IMAGEN ----------
router.get("/productos/agregar-imagen/:id", protegerRuta, agregarImagen);

router.post(
  "/productos/agregar-imagen/:id",
  protegerRuta,
  upload.single("imagen"),
  almacenarImagen
);


// ---------- EDITAR PRODUCTO ----------
router.get("/productos/editar/:id", protegerRuta, editar);

router.post(
  "/productos/editar/:id",
  protegerRuta,
  body("titulo").notEmpty().withMessage("El título es obligatorio"),
  body("descripcion")
    .notEmpty().withMessage("La descripción es obligatoria")
    .isLength({ max: 500 }),
  body("precio").isNumeric().withMessage("El precio debe ser numérico"),
  body("categoriaId").isNumeric().withMessage("Selecciona una categoría"),

  guardarCambios
);


// ---------- ELIMINAR ----------
router.post("/productos/eliminar/:id", protegerRuta, eliminar);


// ---------- CAMBIAR ESTADO PUBLICADO ----------
router.put("/productos/:id", protegerRuta, cambiarEstado);


// =====================================================
//                VISTA PÚBLICA DEL PRODUCTO
// =====================================================
router.get("/producto/:id", identificarUsuario, mostrarProducto);


export default router;
