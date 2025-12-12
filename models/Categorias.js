import { DataTypes } from "sequelize";
import db from "../config/db.js";

const Categorias = db.define("categorias", {
  id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(50),
    allowNull: false
  }
  ,
  activa: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
}, {
  timestamps: false,
  tableName: 'categorias'
});

export default Categorias;