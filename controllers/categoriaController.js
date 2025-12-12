import { Categorias, Productos } from '../models/index.js';
import { Op } from 'sequelize';

// Listar todas las categorías
export const listarCategorias = async (req, res) => {
  try {
    const categorias = await Categorias.findAll({
      include: [
        {
          model: Productos,
          as: 'productos',
          attributes: ['id']
        }
      ]
    });

    res.render('admin/categorias', {
      pagina: 'Administrar Categorías',
      categorias,
      csrfToken: req.csrfToken()
    });
  } catch (error) {
    console.error('Error al listar categorías:', error);
    req.flash('error', 'Error al cargar las categorías');
    res.redirect('/');
  }
};

// Formulario para crear categoría
export const formCrearCategoria = async (req, res) => {
  try {
    res.render('admin/crear-categoria', {
      pagina: 'Crear Categoría',
      csrfToken: req.csrfToken()
    });
  } catch (error) {
    console.error('Error al mostrar formulario:', error);
    req.flash('error', 'Error al cargar el formulario');
    res.redirect('/admin/categorias');
  }
};

// Crear categoría
export const crearCategoria = async (req, res) => {
  const { nombre } = req.body;

  try {
    // Validar que el nombre no esté vacío
    if (!nombre || nombre.trim().length === 0) {
      req.flash('error', 'El nombre de la categoría no puede estar vacío');
      return res.redirect('/admin/categorias/crear');
    }

    // Validar que no exista una categoría con el mismo nombre
    const existe = await Categorias.findOne({
      where: { nombre: nombre.trim() }
    });

    if (existe) {
      req.flash('error', 'La categoría ya existe');
      return res.redirect('/admin/categorias/crear');
    }

    await Categorias.create({ nombre: nombre.trim() });

    req.flash('success', 'Categoría creada exitosamente');
    res.redirect('/admin/categorias');
  } catch (error) {
    console.error('Error al crear categoría:', error);
    req.flash('error', 'Error al crear la categoría');
    res.redirect('/admin/categorias/crear');
  }
};

// Formulario para editar categoría
export const formEditarCategoria = async (req, res) => {
  const { id } = req.params;

  try {
    const categoria = await Categorias.findByPk(id);

    if (!categoria) {
      req.flash('error', 'Categoría no encontrada');
      return res.redirect('/admin/categorias');
    }

    res.render('admin/editar-categoria', {
      pagina: `Editar ${categoria.nombre}`,
      categoria,
      csrfToken: req.csrfToken()
    });
  } catch (error) {
    console.error('Error al cargar formulario de edición:', error);
    req.flash('error', 'Error al cargar el formulario');
    res.redirect('/admin/categorias');
  }
};

// Actualizar categoría
export const actualizarCategoria = async (req, res) => {
  const { id } = req.params;
  const { nombre } = req.body;

  try {
    console.log('↪ actualizarCategoria - inicio:', {
      id,
      nombre,
      usuarioId: req.usuario?.id,
      usuarioRol: req.usuario?.rol
    });

    const categoria = await Categorias.findByPk(id);

    if (!categoria) {
      console.error('Categoría no encontrada:', id);
      req.flash('error', 'Categoría no encontrada');
      return res.redirect('/admin/categorias');
    }

    // Validar que el nombre no esté vacío
    if (!nombre || nombre.trim().length === 0) {
      req.flash('error', 'El nombre de la categoría no puede estar vacío');
      return res.redirect(`/admin/categorias/editar/${id}`);
    }

    // Verificar que no haya otra categoría con el mismo nombre
    const existe = await Categorias.findOne({
      where: { nombre: nombre.trim(), id: { [Op.ne]: id } }
    });

    if (existe) {
      req.flash('error', 'Ya existe otra categoría con ese nombre');
      return res.redirect(`/admin/categorias/editar/${id}`);
    }

    console.log('Actualizando categoría:', { id, nuevoNombre: nombre.trim() });
    await categoria.update({ nombre: nombre.trim() });
    console.log('✅ Actualización completada exitosamente');

    req.flash('success', 'Categoría actualizada exitosamente');
    res.redirect('/admin/categorias');
  } catch (error) {
    console.error('❌ Error CRÍTICO al actualizar categoría:', {
      id,
      nombre,
      mensaje: error.message,
      sql: error.sql,
      stack: error.stack
    });
    req.flash('error', `Error al actualizar: ${error.message}`);
    res.redirect(`/admin/categorias/editar/${id}`);
  }
};

// Eliminar categoría
export const eliminarCategoria = async (req, res) => {
  const { id } = req.params;

  try {
    const categoria = await Categorias.findByPk(id, {
      include: [
        {
          model: Productos,
          as: 'productos'
        }
      ]
    });

    if (!categoria) {
      req.flash('error', 'Categoría no encontrada');
      return res.redirect('/admin/categorias');
    }

    // Verificar si la categoría tiene productos
    if (categoria.productos && categoria.productos.length > 0) {
      req.flash('error', `No puedes eliminar la categoría "${categoria.nombre}" porque tiene ${categoria.productos.length} producto(s) asociado(s)`);
      return res.redirect('/admin/categorias');
    }

    await categoria.destroy();

    req.flash('success', 'Categoría eliminada exitosamente');
    res.redirect('/admin/categorias');
  } catch (error) {
    console.error('Error al eliminar categoría:', error);
    req.flash('error', 'Error al eliminar la categoría');
    res.redirect('/admin/categorias');
  }
};

// Cambiar estado (activa/inactiva) de una categoría
export const cambiarEstado = async (req, res) => {
  const { id } = req.params;

  try {
    const categoria = await Categorias.findByPk(id);
    if (!categoria) {
      req.flash('error', 'Categoría no encontrada');
      return res.redirect('/admin/categorias');
    }

    // Alternar el valor de `activa`
    const nuevoEstado = !categoria.activa;
    await categoria.update({ activa: nuevoEstado });

    req.flash('success', `Categoría ${nuevoEstado ? 'activada' : 'desactivada'} correctamente`);
    res.redirect('/admin/categorias');
  } catch (error) {
    console.error('Error al cambiar estado de categoría:', error);
    req.flash('error', 'Error al cambiar el estado de la categoría');
    res.redirect('/admin/categorias');
  }
};

export default {
  listarCategorias,
  formCrearCategoria,
  crearCategoria,
  formEditarCategoria,
  actualizarCategoria,
  eliminarCategoria,
  cambiarEstado
};
