import jwt from "jsonwebtoken";
import { Usuarios } from "../models/index.js";

/**
 * Middleware de autenticación OPCIONAL
 * Procesa el token si existe, pero NO redirige si no hay token
 * Permite que el usuario navegue como anónimo o autenticado
 */
const autenticar = async (req, res, next) => {
  const { _token } = req.cookies;

  if (!_token) {
    // No hay token, continuar como anónimo
    req.usuario = null;
    req.user = null;
    return next();
  }

  // Hay token, intentar verificarlo
  try {
    const decoded = jwt.verify(_token, process.env.JWT_SECRET);
    const usuario = await Usuarios.scope("eliminarPassword").findByPk(
      decoded.id
    );

    if (usuario) {
      // Token válido, establecer usuario
      req.usuario = usuario;
      req.user = usuario;
    } else {
      // Token inválido, limpiar cookie
      res.clearCookie("_token");
      req.usuario = null;
      req.user = null;
    }
  } catch (error) {
    // Token expirado o inválido, limpiar cookie
    res.clearCookie("_token");
    req.usuario = null;
    req.user = null;
  }

  return next();
};

export default autenticar;
