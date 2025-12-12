import { check, validationResult } from "express-validator";
import bcrypt from "bcrypt";
import { generarId, generarJWT } from "../helpers/tokens.js";
import Usuario from "../models/Usuarios.js";
import { emailRegistro, emailOlvidePassword } from "../helpers/emails.js";

// -------------------------
// FORMULARIO LOGIN
// -------------------------
const formularioLogin = (req, res) => {
  res.render("auth/login", {
    tituloPagina: "Inicio de Sesión",
    csrfToken: req.csrfToken(),
  });
};

// -------------------------
// AUTENTICAR USUARIO
// -------------------------
const autenticar = async (req, res) => {
  // Validación
  await check("email")
    .isEmail()
    .withMessage("El correo es obligatorio")
    .run(req);

  await check("password")
    .notEmpty()
    .withMessage("La contraseña no puede estar vacía")
    .run(req);

  let resultado = validationResult(req);

  if (!resultado.isEmpty()) {
    return res.render("auth/login", {
      tituloPagina: "Iniciar Sesión",
      errores: resultado.array(),
      csrfToken: req.csrfToken(),
    });
  }

  const { email, password } = req.body;

  // Buscar usuario
  const usuario = await Usuario.findOne({ where: { email } });

  if (!usuario) {
    return res.render("auth/login", {
      tituloPagina: "Iniciar Sesión",
      csrfToken: req.csrfToken(),
      errores: [{ msg: "El usuario no existe" }],
    });
  }

  // Confirmación
  if (!usuario.confirmado) {
    return res.render("auth/login", {
      tituloPagina: "Iniciar Sesión",
      csrfToken: req.csrfToken(),
      errores: [{ msg: "Tu cuenta no está confirmada" }],
    });
  }

  // Verificar password
  if (!usuario.verificarPassword(password)) {
    return res.render("auth/login", {
      tituloPagina: "Iniciar Sesión",
      csrfToken: req.csrfToken(),
      errores: [{ msg: "Contraseña incorrecta" }],
    });
  }

  // Autenticar
  const token = generarJWT({
    id: usuario.id,
    nombre: usuario.nombre,
    rol: usuario.rol,
  });

  return res
    .cookie("_token", token, {
      httpOnly: true,
    })
    .redirect(redirigirPorRol(usuario.rol));
};

// -------------------------
// REDIRECCIÓN POR ROL
// -------------------------
const redirigirPorRol = (rol) => {
  switch (rol) {
    case "admin":
      return "/mis-productos"; // VISTA REAL: views/producto/admin.pug
    case "aliado":
      return "/aliado/panel";
    case "cliente":
      return "/";
    default:
      return "/";
  }
};

// -------------------------
// FORMULARIO REGISTRO
// -------------------------
const formularioRegistro = (req, res) => {
  res.render("auth/registro", {
    tituloPagina: "Registro de Usuario",
    csrfToken: req.csrfToken(),
  });
};

// -------------------------
// REGISTRAR USUARIO
// -------------------------
const registrar = async (req, res) => {
  // Validaciones
  await check("nombre").notEmpty().withMessage("El nombre no puede estar vacío").run(req);

  await check("email").isEmail().withMessage("Esto no parece un correo").run(req);

  await check("password")
    .isLength({ min: 6 })
    .withMessage("La contraseña debe ser al menos de 6 caracteres")
    .run(req);

  await check("repeat_password")
    .equals(req.body.password)
    .withMessage("Las contraseñas no coinciden")
    .run(req);

  let resultado = validationResult(req);

  if (!resultado.isEmpty()) {
    return res.render("auth/registro", {
      tituloPagina: "Registro de Usuario",
      errores: resultado.array(),
      csrfToken: req.csrfToken(),
      usuario: {
        nombre: req.body.nombre,
        email: req.body.email,
      },
    });
  }

  const { nombre, email, password } = req.body;

  // Verificar que no exista
  const existeUsuario = await Usuario.findOne({ where: { email } });

  if (existeUsuario) {
    return res.render("auth/registro", {
      tituloPagina: "Registro de Usuario",
      csrfToken: req.csrfToken(),
      errores: [{ msg: "El usuario ya existe" }],
      usuario: {
        nombre: req.body.nombre,
        email: req.body.email,
      },
    });
  }

  const usuarios = await Usuario.create({
    nombre,
    email,
    password,
    token: generarId(),
  });

  // Enviar email
  emailRegistro({
    nombre: usuarios.nombre,
    email: usuarios.email,
    token: usuarios.token,
  });

  res.render("templates/mensaje", {
    tituloPagina: "Cuenta Creada",
    mensaje: "Se ha enviado un correo de confirmación.",
  });
};

// -------------------------
// CONFIRMAR CUENTA
// -------------------------
const confirmar = async (req, res) => {
  const { token } = req.params;

  const usuario = await Usuario.findOne({ where: { token } });

  if (!usuario) {
    return res.render("auth/confirmar-cuenta", {
      tituloPagina: "Error al confirmar",
      mensaje: "Token no válido",
      error: true,
    });
  }

  usuario.token = null;
  usuario.confirmado = true;
  await usuario.save();

  res.render("auth/confirmar-cuenta", {
    tituloPagina: "Cuenta confirmada",
    mensaje: "La cuenta se confirmó correctamente",
  });
};

// -------------------------
// FORMULARIO OLVIDE PASSWORD
// -------------------------
const formularioOlvidePassword = (req, res) => {
  res.render("auth/olvide-password", {
    tituloPagina: "Olvide mi Contraseña",
    csrfToken: req.csrfToken(),
  });
};

// -------------------------
// ENVIAR TOKEN DE RESETEO
// -------------------------
const resetPassword = async (req, res) => {
  await check("email").isEmail().withMessage("Ingresa un correo válido").run(req);

  let resultado = validationResult(req);

  if (!resultado.isEmpty()) {
    return res.render("auth/olvide-password", {
      tituloPagina: "Olvide mi Contraseña",
      csrfToken: req.csrfToken(),
      errores: resultado.array(),
    });
  }

  const { email } = req.body;

  const usuario = await Usuario.findOne({ where: { email } });

  if (!usuario) {
    return res.render("auth/olvide-password", {
      tituloPagina: "Olvide mi Contraseña",
      csrfToken: req.csrfToken(),
      errores: [{ msg: "El email no existe" }],
    });
  }

  usuario.token = generarId();
  await usuario.save();

  emailOlvidePassword({
    nombre: usuario.nombre,
    email: usuario.email,
    token: usuario.token,
  });

  res.render("templates/mensaje", {
    tituloPagina: "Restablece tu Contraseña",
    mensaje: "Hemos enviado un correo con instrucciones.",
  });
};

// -------------------------
// COMPROBAR TOKEN DE RESETEO
// -------------------------
const comprobarToken = async (req, res) => {
  const { token } = req.params;

  const usuario = await Usuario.findOne({ where: { token } });

  if (!usuario) {
    return res.render("auth/confirmar-cuenta", {
      tituloPagina: "Restablecer contraseña",
      mensaje: "Token no válido",
      error: true,
    });
  }

  res.render("auth/reset-password", {
    tituloPagina: "Nueva contraseña",
    csrfToken: req.csrfToken(),
  });
};

// -------------------------
// GUARDAR NUEVA CONTRASEÑA
// -------------------------
const nuevoPassword = async (req, res) => {
  await check("password")
    .isLength({ min: 6 })
    .withMessage("Debe tener al menos 6 caracteres")
    .run(req);

  await check("repeat_password")
    .equals(req.body.password)
    .withMessage("Las contraseñas no coinciden")
    .run(req);

  let resultado = validationResult(req);

  if (!resultado.isEmpty()) {
    return res.render("auth/reset-password", {
      tituloPagina: "Restablecer Contraseña",
      csrfToken: req.csrfToken(),
      errores: resultado.array(),
    });
  }

  const { token } = req.params;
  const { password } = req.body;

  const usuario = await Usuario.findOne({ where: { token } });

  const salt = await bcrypt.genSalt(10);
  usuario.password = await bcrypt.hash(password, salt);
  usuario.token = null;

  await usuario.save();

  res.render("auth/confirmar-cuenta", {
    tituloPagina: "Contraseña cambiada",
    mensaje: "La contraseña se cambió correctamente",
  });
};

// -------------------------
// CERRAR SESIÓN
// -------------------------
const logout = (req, res) => {
  res.clearCookie("_token").redirect("/");
};

export {
  formularioLogin,
  autenticar,
  formularioRegistro,
  registrar,
  confirmar,
  formularioOlvidePassword,
  resetPassword,
  comprobarToken,
  nuevoPassword,
  logout,
};
