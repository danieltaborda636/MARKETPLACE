import bcrypt from "bcrypt";

const usuarios = [
  {
    nombre: "Carlos Daniel Admin",
    email: "admin@market.com",
    role: "admin",
    confirmado: 1,
    password: bcrypt.hashSync("admin123", 10),
  },
  {
    nombre: "Juan Comprador",
    email: "cliente@market.com",
    role: "cliente",
    confirmado: 1,
    password: bcrypt.hashSync("cliente123", 10),
  },
  {
    nombre: "Maria Aliada",
    email: "aliada@market.com",
    role: "aliado",
    confirmado: 1,
    password: bcrypt.hashSync("aliado123", 10),
  },
];

export default usuarios;
