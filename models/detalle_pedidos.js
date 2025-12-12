// models/DetallePedido.js
import { DataTypes } from 'sequelize';
import db from '../config/db.js';

const DetallePedido = db.define('DetallePedido', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  pedidoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'pedido_id'
  },
  productoId: {
  type: DataTypes.UUID,
  allowNull: false,
  field: 'producto_id'
},

  cantidad: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  precio: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false  // MySQL lo calcula con STORED
  }
}, {
  tableName: 'detalle_pedidos',
  timestamps: false
});

export default DetallePedido;
