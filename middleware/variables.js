import Categorias from "../models/Categorias.js";

export default async function variables(req, res, next) {
  try {
    // Solo mostrar categorías activas en el filtro del header
    const categorias = await Categorias.findAll({ 
      where: { activa: true },
      raw: true 
    });
    console.log(`📋 [variables.js] Categorías activas obtenidas: ${categorias.length}`);
    res.locals.categorias = categorias;
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.locals.categorias = [];
  }

  // CSRF token (csurf must be initialized before this middleware)
  try {
    res.locals.csrfToken = req.csrfToken();
  } catch (e) {
    res.locals.csrfToken = null;
  }

  // Exponer mensajes flash a las vistas
  try {
    res.locals.mensajes = req.flash();
  } catch (e) {
    res.locals.mensajes = {};
  }

  // Pasar usuario autenticado a todas las vistas
  try {
    res.locals.usuario = req.usuario || req.user || null;
  } catch (e) {
    res.locals.usuario = null;
  }

  next();
}
