import Productos from "./Productos.js";
import Categorias from "./Categorias.js";
import Usuarios from "./Usuarios.js";
import Pedidos from "./pedido.js";
import DetallePedidos from "./detalle_pedidos.js";


// Relaciones
Productos.belongsTo(Categorias, { 
  foreignKey: "categoriaId",
  targetKey: "id",
  as: "categoria" 
});

Productos.belongsTo(Usuarios, { 
  foreignKey: "usuarioId",
  targetKey: "id",
  as: "usuario" 
});

Usuarios.hasMany(Productos, { 
  foreignKey: "usuarioId",
  sourceKey: "id",
  as: "productos"
});

Categorias.hasMany(Productos, {
  foreignKey: "categoriaId",
  sourceKey: "id",
  as: "productos"
});

// Relaciones de Pedidos con Usuarios
Usuarios.hasMany(Pedidos, {
  foreignKey: "usuarioId",
  sourceKey: "id",
  as: "pedidos"
});

Pedidos.belongsTo(Usuarios, {
  foreignKey: "usuarioId",
  targetKey: "id",
  as: "usuario"
});

// 🔥 RELACIONES CORREGIDAS DEL PEDIDO
Pedidos.hasMany(DetallePedidos, {
  foreignKey: "pedidoId",
  sourceKey: "id",
  onDelete: "CASCADE",
  onUpdate: "CASCADE"
});

DetallePedidos.belongsTo(Pedidos, {
  foreignKey: "pedidoId",
  targetKey: "id"
});

Productos.hasMany(DetallePedidos, {
  foreignKey: "productoId",
  sourceKey: "id",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE"
});

DetallePedidos.belongsTo(Productos, {
  foreignKey: "productoId",
  targetKey: "id",
  as: "producto"
});


export { Productos, Categorias, Usuarios, DetallePedidos, Pedidos };

