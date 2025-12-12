import { Sequelize } from "sequelize";
import { Pedidos, DetallePedidos, Productos, Usuarios } from "../models/index.js";

// -------------------------
// DASHBOARD ADMIN
// -------------------------
export const dashboardAdmin = async (req, res) => {
  try {
    // Obtener estadísticas generales
    const [
      totalPedidos,
      totalUsuarios,
      totalProductos,
      totalVentas,
      productosVendidos
    ] = await Promise.all([
      Pedidos.count(),
      Usuarios.count(),
      Productos.count(),
      Pedidos.sum('total'),
      // Productos más vendidos
      DetallePedidos.findAll({
        attributes: [
          'producto_id',
          [Sequelize.fn('SUM', Sequelize.col('cantidad')), 'totalVendido'],
          [Sequelize.fn('SUM', Sequelize.col('subtotal')), 'totalIngreso']
        ],
        include: [
          {
            model: Productos,
            as: 'producto',
            attributes: ['id', 'titulo', 'imagen', 'precio']
          }
        ],
        group: ['producto_id'],
        order: [[Sequelize.fn('SUM', Sequelize.col('cantidad')), 'DESC']],
        limit: 10,
        raw: true,
        subQuery: false
      })
    ]);

    // Estadísticas por estado de pedido
    const estadosPedidos = await Pedidos.findAll({
      attributes: [
        'estado',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'cantidad']
      ],
      group: ['estado'],
      raw: true
    });

    // Obtener últimos 5 pedidos
    const ultimosPedidos = await Pedidos.findAll({
      limit: 5,
      order: [['fecha_pedido', 'DESC']],
      include: [
        {
          model: Usuarios,
          as: 'usuario',
          attributes: ['id', 'nombre', 'email']
        }
      ]
    });

    res.render('admin/dashboard', {
      pagina: 'Dashboard - Admin',
      totalPedidos: totalPedidos || 0,
      totalUsuarios: totalUsuarios || 0,
      totalProductos: totalProductos || 0,
      totalVentas: totalVentas || 0,
      productosVendidos: productosVendidos || [],
      estadosPedidos: estadosPedidos || [],
      ultimosPedidos: ultimosPedidos || [],
      csrfToken: req.csrfToken()
    });
  } catch (error) {
    console.error('Error al obtener dashboard admin:', error);
    req.flash('error', 'Error al cargar el dashboard');
    res.redirect('/');
  }
};

export default { dashboardAdmin };
