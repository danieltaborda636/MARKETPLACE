import jwt from "jsonwebtoken";
import { Usuarios } from "../models/index.js";

const protegerRuta = async (req, res, next) => {
  // Verificar si hay un token
  const { _token } = req.cookies;
  if (!_token) {
    return res.redirect("/auth/login");
  }
  // Validar el token
  try {
    const decoded = jwt.verify(_token, process.env.JWT_SECRET);
    const usuario = await Usuarios.scope("eliminarPassword").findByPk(
      decoded.id
    );
    console.log(usuario);
    // Almacenar el usuario al REQ
    if (usuario) {
      // Mantener compatibilidad: guardar en `req.usuario` y `req.user`
      req.usuario = usuario;
      req.user = usuario;
    } else {
      return res.redirect("/auth/login");
    }
    return next();
  } catch (error) {
    return res.clearCookie("_token").redirect("/auth/login");
  }
};

export default protegerRuta;
