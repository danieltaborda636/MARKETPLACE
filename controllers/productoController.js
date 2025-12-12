import { Productos, Categorias } from "../models/index.js";
import { validationResult } from "express-validator";
import { unlink } from "node:fs/promises";

// =============================
//        ADMIN
// =============================
export const admin = async (req, res) => {
  try {
    const productos = await Productos.findAll({
      where: { usuarioId: req.usuario.id },
      include: [{ model: Categorias, as: "categoria" }],
    });

    res.render("productos/admin", {
      pagina: "Mis Productos",
      productos,
      csrfToken: req.csrfToken(),
    });
  } catch (error) {
    console.error('Error en admin productos:', error.message);
    console.error('SQL:', error.sql);
    req.flash('error', 'Error al cargar tus productos');
    res.redirect('/');
  }
};

// =============================
//      FORMULARIO CREAR
// =============================
export const crear = async (req, res) => {
  const categorias = await Categorias.findAll();

  res.render("productos/crear", {
    pagina: "Crear Producto",
    categorias,
    csrfToken: req.csrfToken(),
    producto: {},
    datos: {} ,
  });
};

// =============================
//      GUARDAR PRODUCTO
// =============================
export const guardar = async (req, res) => {
  // Validar formulario
  const errores = validationResult(req);
  const categorias = await Categorias.findAll();

  if (!errores.isEmpty()) {
    return res.render("productos/crear", {
      pagina: "Crear Producto",
      categorias,
      csrfToken: req.csrfToken(),
      errores: errores.array(),
      datos: req.body,
    });
  }

  try {
    const { titulo, descripcion, precio, categoriaId, stock } = req.body;

    const nuevo = await Productos.create({
      titulo,
      descripcion,
      precio,
      stock,
      categoriaId,
      usuarioId: req.usuario.id
    });

    // Enviar a la vista de subir imagen
    return res.redirect(`/productos/agregar-imagen/${nuevo.id}`);

  } catch (error) {
    console.log(error);
    return res.render("productos/crear", {
      pagina: "Crear Producto",
      categorias,
      csrfToken: req.csrfToken(),
      errores: [{ msg: "Hubo un error al guardar el producto" }],
      datos: req.body
    });
  }
};

// =============================
//      FORMULARIO SUBIR IMAGEN
// =============================
export const agregarImagen = async (req, res) => {
  const { id } = req.params;

  // Validar existencia
  const producto = await Productos.findByPk(id);

  if (!producto) {
    return res.redirect("/mis-productos");
  }

  // Validar propietario
  if (producto.usuarioId !== req.usuario.id) {
    return res.redirect("/mis-productos");
  }

  res.render("productos/agregar-imagen", {
    pagina: `Subir Imagen: ${producto.titulo}`,
    csrfToken: req.csrfToken(),
    id: producto.id
  });
};

// =============================
//      ALMACENAR IMAGEN
// =============================
export const almacenarImagen = async (req, res) => {
  const { id } = req.params;
  const producto = await Productos.findByPk(id);

  if (!producto) {
    return res.redirect("/mis-productos");
  }

  if (producto.usuarioId !== req.usuario.id) {
    return res.redirect("/mis-productos");
  }

  try {
    // Si ya había imagen vieja, borrarla
    if (producto.imagen) {
      await unlink(`public/uploads/${producto.imagen}`);
    }

    // Guardar nueva imagen
    producto.imagen = req.file.filename;
    await producto.save();

    return res.redirect("/mis-productos");

  } catch (error) {
    console.log(error);

    res.render("productos/agregar-imagen", {
      pagina: `Subir Imagen`,
      csrfToken: req.csrfToken(),
      id,
      errores: [{ msg: "Error subiendo imagen" }]
    });
  }
};

// =============================
//      EDITAR PRODUCTO
// =============================
export const editar = async (req, res) => {
  const { id } = req.params;

  const producto = await Productos.findOne({
    where: {
      id,
      usuarioId: req.usuario.id
    }
  });

  if (!producto) return res.redirect("/mis-productos");

  const categorias = await Categorias.findAll();

  res.render("productos/editar", {
    pagina: "Editar Producto",
    csrfToken: req.csrfToken(),
    categorias,
    producto,
    datos: producto
  });
};

// =============================
//      GUARDAR CAMBIOS
// =============================
export const guardarCambios = async (req, res) => {
  const { id } = req.params;

  let producto = await Productos.findByPk(id);

  if (!producto || producto.usuarioId !== req.usuario.id) {
    return res.redirect("/mis-productos");
  }

  const errores = validationResult(req);
  const categorias = await Categorias.findAll();

  if (!errores.isEmpty()) {
    return res.render("productos/editar", {
      pagina: "Editar Producto",
      csrfToken: req.csrfToken(),
      categorias,
      errores: errores.array(),
      producto: { ...producto.dataValues, ...req.body },
      datos: { ...producto.dataValues, ...req.body }
    });
  }

  try {
    const { titulo, descripcion, precio, stock, categoriaId } = req.body;
    producto.set({ titulo, descripcion, precio, stock, categoriaId });
    await producto.save();

    return res.redirect("/mis-productos");

  } catch (error) {
    console.log(error);
  }
};

// =============================
//      ELIMINAR PRODUCTO
// =============================
export const eliminar = async (req, res) => {
  const { id } = req.params;

  const producto = await Productos.findByPk(id);

  if (!producto || producto.usuarioId !== req.usuario.id) {
    return res.redirect("/mis-productos");
  }

  // Borrar imagen si existe
  if (producto.imagen) {
    await unlink(`public/uploads/${producto.imagen}`);
  }

  await producto.destroy();
  return res.redirect("/mis-productos");
};

// =============================
//  CAMBIAR ESTADO (PUBLICAR)
// =============================
export const cambiarEstado = async (req, res) => {
  const { id } = req.params;

  const producto = await Productos.findByPk(id);

  if (!producto || producto.usuarioId !== req.usuario.id) {
    return res.redirect("/mis-productos");
  }

  producto.publicado = !producto.publicado;
  await producto.save();

  res.json({ resultado: "OK" });
};

// =============================
//      MOSTRAR PRODUCTO PÚBLICO
// =============================
export const mostrarProducto = async (req, res) => {
  const { id } = req.params;

  const producto = await Productos.findByPk(id, {
    include: [{ model: Categorias, as: "categoria" }]
  });

  if (!producto || !producto.publicado) {
    return res.render("templates/404", { pagina: "No Encontrado" });
  }

  const esVendedor = req.usuario ? req.usuario.id === producto.usuarioId : false;

  res.render("productos/mostrar", {
    pagina: producto.titulo,
    producto,
    usuario: req.usuario,
    esVendedor,
    csrfToken: req.csrfToken()
  });
};
