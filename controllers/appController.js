import { Sequelize } from "sequelize";
import { Productos, Categorias, Usuarios, Pedidos, DetallePedidos } from "../models/index.js";

const inicio = async (req, res) => {
  try {
    // Traer solo categorías activas y los 6 productos más recientes
    const [categorias, productosRecientes] = await Promise.all([
      Categorias.findAll({ 
        where: { activa: true },
        raw: true 
      }),

      Productos.findAll({
        limit: 6,
        where: { publicado: true },
        include: [
          { model: Categorias, as: "categoria" },
          { model: Usuarios, as: "usuario" }
        ],
        order: [["createdAt", "DESC"]],
      }),
    ]);

    res.render("inicio", {
    pagina: "Inicio",
    categorias,
    productosRecientes,
    // Agrupar para la vista de inicio (Casas / Apartamentos). Si no hay coincidencias
    // por nombre de categoría, dividimos los recientes en dos grupos.
    casas: productosRecientes.filter(p => p.categoria && /casa/i.test(p.categoria.nombre)),
    departamentos: productosRecientes.filter(p => p.categoria && /apart/i.test(p.categoria.nombre)),
    // Lista de rangos de precio para filtros (puedes ajustar según necesidad)
    precios: [
      { id: 1, nombre: "< $50,000" },
      { id: 2, nombre: "$50,000 - $150,000" },
      { id: 3, nombre: "$150,000 - $300,000" },
      { id: 4, nombre: "> $300,000" },
    ],
    csrfToken: req.csrfToken(),
  });
  } catch (error) {
    console.error("❌ Error en inicio():", error.message);
    console.error("📋 SQL:", error.sql);
    console.error("🔧 Sequelize Error:", error);
    res.status(500).render("500", { error: error.message });
  }
};

const categoria = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener solo categorías activas y la categoría seleccionada
    const [categorias, categoriaSeleccionada, productos] = await Promise.all([
      Categorias.findAll({ 
        where: { activa: true },
        raw: true 
      }),
      Categorias.findByPk(id),
      Productos.findAll({
        where: { categoriaId: id },
        include: [
          { model: Categorias, as: "categoria" },
          { model: Usuarios, as: "usuario" }
        ]
      })
    ]);

    if (!categoriaSeleccionada) {
      return res.redirect("/404");
    }

    res.render("categoria", {
      pagina: `Productos de ${categoriaSeleccionada.nombre}`,
      propiedades: productos,
      categoria: categoriaSeleccionada,
      categorias,
      csrfToken: req.csrfToken(),
    });
  } catch (error) {
    console.error("❌ Error en categoria():", error.message);
    console.error("📋 SQL:", error.sql);
    res.status(500).render("500", { error: error.message });
  }
};

const noEncontrado = async (req, res) => {
  try {
    const categorias = await Categorias.findAll({ 
      where: { activa: true },
      raw: true 
    });
    res.render("404", {
      pagina: "Página No Encontrada",
      categorias,
      csrfToken: req.csrfToken(),
    });
  } catch (error) {
    console.error("❌ Error en noEncontrado():", error.message);
    res.status(500).send("Error al cargar la página");
  }
};

const buscador = async (req, res) => {
  try {
    const { termino } = req.body;

    if (!termino.trim()) {
      return res.redirect("back");
    }

    // Obtener solo categorías activas y resultados de búsqueda
    const [categorias, productos] = await Promise.all([
      Categorias.findAll({ 
        where: { activa: true },
        raw: true 
      }),
      Productos.findAll({
        where: {
          publicado: true,
          [Sequelize.Op.or]: [
            { titulo: { [Sequelize.Op.like]: `%${termino}%` } },
            { descripcion: { [Sequelize.Op.like]: `%${termino}%` } }
          ]
        },
        include: [
          { model: Categorias, as: "categoria" },
          { model: Usuarios, as: "usuario" }
        ],
      })
    ]);

    res.render("busqueda", {
      pagina: "Resultados de la búsqueda",
      productos,
      // La vista `busqueda.pug` espera `propiedades` (consistencia con otras vistas)
      propiedades: productos,
      categorias,
      csrfToken: req.csrfToken(),
    });
  } catch (error) {
    console.error("❌ Error en buscador():", error.message);
    console.error("📋 SQL:", error.sql);
    res.status(500).render("500", { error: error.message });
  }
};

export { inicio, categoria, noEncontrado, buscador };

export const misPedidos = async (req, res) => {
  try {
    const userId = req.usuario?.id || req.user?.id;
    const pedidos = await Pedidos.findAll({
      where: { usuarioId: userId },
      order: [['fecha_pedido', 'DESC']]
    });

    res.render('mis-pedidos', {
      pagina: 'Mis Pedidos',
      pedidos
    });
  } catch (error) {
    console.error('Error al obtener pedidos:', error);
    res.status(500).render('404');
  }
};

export const detallePedido = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.usuario?.id || req.user?.id;

    const pedido = await Pedidos.findByPk(id, {
      include: [
        {
          model: Usuarios,
          as: 'usuario',
          attributes: ['id', 'nombre', 'email']
        }
      ]
    });

    if (!pedido) {
      return res.status(404).render('404');
    }

    // Verificar que el pedido pertenece al usuario loggeado
    if (pedido.usuarioId !== userId) {
      return res.status(403).render('404');
    }

    const detalles = await DetallePedidos.findAll({
      where: { pedidoId: id },
      include: [
        {
          model: Productos,
          as: 'producto'
        }
      ]
    });

    res.render('pedido-detalle', {
      pagina: `Pedido #${id}`,
      pedido: {
        ...pedido.dataValues,
        detalle_pedidos: detalles
      }
    });
  } catch (error) {
    console.error('Error al obtener detalle del pedido:', error);
    res.status(500).render('404');
  }
};
