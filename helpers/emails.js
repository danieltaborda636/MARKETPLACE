import nodemailer from "nodemailer";

const emailRegistro = async (datos) => {
  const transport = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const { email, nombre, token } = datos;

  // Enviar el correo

  await transport.sendMail({
    from: "MARKETPLACE SENA",
    to: email,
    subject: "Confirma tu cuenta en MARKETPLACE SENA",
    text: "Confirma tu cuenta en MARKETPLACE SENA",
    html: `
    <p>Hola ${nombre}, comprueba tu cuenta en MARKETPLACE SENA</p>
    
    <p>Tu cuenta ya está lista, solo debes confirmarla en el siguiente enlace: 
    <a href="${process.env.BACKEND_URL}:${
      process.env.PORT ?? 3000
    }/auth/confirmar/${token}">Confirmar cuenta</a> </p>

    <p>Si tu no creaste la cuenta, puedes ignorar el mensaje.</p>
    `,
  });
};

const emailOlvidePassword = async (datos) => {
  const transport = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const { email, nombre, token } = datos;

  // Enviar el correo

  await transport.sendMail({
    from: "MARKETPLACE SENA",
    to: email,
    subject: "Restablecer tu contraseña en MARKETPLACE SENA",
    text: "Restablecer tu contraseña en MARKETPLACE SENA",
    html: `
    <p>Hola ${nombre}, has solicitado restablecer tu cuenta en MARKETPLACE SENA</p>
    
    <p>Restaura tu contraseña en el siguiente enlace: 
    <a href="${process.env.BACKEND_URL}:${
      process.env.PORT ?? 3000
    }/auth/olvide-password/${token}">Restablecer</a> </p>

    <p>Si no pediste restablecer, ignora el mensaje</p>
    `,
  });
};

export { emailRegistro, emailOlvidePassword };
