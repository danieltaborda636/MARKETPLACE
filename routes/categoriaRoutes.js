import express from 'express';
import {
  listarCategorias,
  formCrearCategoria,
  crearCategoria,
  formEditarCategoria,
  actualizarCategoria,
  eliminarCategoria,
  cambiarEstado
} from '../controllers/categoriaController.js';
import protegerRuta from '../middleware/protegerRuta.js';
import verificarAdmin from '../middleware/verificarAdmin.js';

const router = express.Router();

// Todas las rutas requieren autenticación y rol de admin
router.use(protegerRuta);
router.use(verificarAdmin);

// Listar categorías
router.get('/', listarCategorias);

// Crear categoría
router.get('/crear', formCrearCategoria);
router.post('/crear', crearCategoria);

// Editar categoría
router.get('/editar/:id', formEditarCategoria);
router.post('/editar/:id', actualizarCategoria);

// Eliminar categoría
router.post('/eliminar/:id', eliminarCategoria);

// Cambiar estado (activar/desactivar)
router.post('/cambiar-estado/:id', cambiarEstado);

export default router;

