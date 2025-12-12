import { check, validationResult } from "express-validator";
import bcrypt from "bcrypt";
import Usuarios from "../models/Usuarios.js";

// -------------------------
// VER PERFIL
// -------------------------
const verPerfil = async (req, res) => {
  const usuario = req.usuario || req.user;
  
  res.render("perfil/editar", {
    pagina: "Mi Perfil",
    usuario,
    csrfToken: req.csrfToken(),
  });
};

// -------------------------
// ACTUALIZAR PERFIL
// -------------------------
const actualizarPerfil = async (req, res) => {
  const { id } = req.params;
  const { nombre, email } = req.body;

  // Validación
  await check("nombre")
    .notEmpty()
    .withMessage("El nombre no puede estar vacío")
    .run(req);

  await check("email")
    .isEmail()
    .withMessage("El email debe ser válido")
    .run(req);

  let resultado = validationResult(req);

  if (!resultado.isEmpty()) {
    return res.render("perfil/editar", {
      pagina: "Mi Perfil",
      usuario: req.usuario || req.user,
      errores: resultado.array(),
      csrfToken: req.csrfToken(),
    });
  }

  try {
    // Verificar que el email no esté en uso por otro usuario
    const usuarioExistente = await Usuarios.findOne({
      where: { email },
      attributes: ["id"],
    });

    if (usuarioExistente && usuarioExistente.id !== parseInt(id)) {
      req.flash("error", "El email ya está registrado");
      return res.redirect("/perfil");
    }

    const usuario = await Usuarios.findByPk(id);

    if (!usuario) {
      req.flash("error", "Usuario no encontrado");
      return res.redirect("/");
    }

    usuario.nombre = nombre;
    usuario.email = email;

    await usuario.save();

    req.flash("success", "Perfil actualizado correctamente");
    res.redirect("/perfil");
  } catch (error) {
    console.error("Error al actualizar perfil:", error);
    req.flash("error", "Error al actualizar el perfil");
    res.redirect("/perfil");
  }
};

// -------------------------
// CAMBIAR CONTRASEÑA
// -------------------------
const cambiarPassword = async (req, res) => {
  const { id } = req.params;
  const { passwordActual, passwordNueva, passwordConfirma } = req.body;

  // Validación
  await check("passwordActual")
    .notEmpty()
    .withMessage("Debes ingresar tu contraseña actual")
    .run(req);

  await check("passwordNueva")
    .isLength({ min: 6 })
    .withMessage("La nueva contraseña debe tener al menos 6 caracteres")
    .run(req);

  await check("passwordConfirma")
    .custom((value, { req }) => value === req.body.passwordNueva)
    .withMessage("Las contraseñas no coinciden")
    .run(req);

  let resultado = validationResult(req);

  if (!resultado.isEmpty()) {
    return res.render("perfil/editar", {
      pagina: "Mi Perfil",
      usuario: req.usuario || req.user,
      errores: resultado.array(),
      csrfToken: req.csrfToken(),
    });
  }

  try {
    const usuario = await Usuarios.findByPk(id);

    if (!usuario) {
      req.flash("error", "Usuario no encontrado");
      return res.redirect("/");
    }

    // Verificar contraseña actual
    if (!usuario.verificarPassword(passwordActual)) {
      req.flash("error", "La contraseña actual es incorrecta");
      return res.redirect("/perfil");
    }

    // Actualizar contraseña
    const salt = await bcrypt.genSalt(10);
    usuario.password = await bcrypt.hash(passwordNueva, salt);

    await usuario.save();

    req.flash("success", "Contraseña actualizada correctamente");
    res.redirect("/perfil");
  } catch (error) {
    console.error("Error al cambiar contraseña:", error);
    req.flash("error", "Error al cambiar la contraseña");
    res.redirect("/perfil");
  }
};

export { verPerfil, actualizarPerfil, cambiarPassword };
