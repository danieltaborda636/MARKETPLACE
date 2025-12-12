// models/Pedido.js
import { DataTypes } from 'sequelize';
import db from '../config/db.js';

const Pedido = db.define('Pedido', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'usuario_id'
  },
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00
  },
  estado: {
    type: DataTypes.ENUM('pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'),
    defaultValue: 'pendiente',
    allowNull: false
  },
  direccionEnvio: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'direccion_envio'
  },
  notasCliente: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'notas_cliente'
  }
}, {
  tableName: 'pedidos',
  timestamps: true,
  createdAt: 'fecha_pedido',
  updatedAt: 'fecha_actualizacion'
});

export default Pedido;
