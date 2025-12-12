import { Productos, Categorias, Usuarios } from "../models/index.js";

const productos = async (req, res) => {
  const resultado = await Productos.findAll({
    include: [
      { model: Categorias, as: "categoria" },
      { model: Usuarios, as: "usuario" },
    ],
  });

  res.json(resultado);
};

export { productos };
