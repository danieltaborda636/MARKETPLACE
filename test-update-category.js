import db from './config/db.js';
import { Categorias } from './models/index.js';

async function testUpdate() {
  try {
    await db.authenticate();
    console.log('Conectado');

    const categoria = await Categorias.findByPk(1);
    if (!categoria) {
      console.log('No existe categoría con id=1');
      process.exit(0);
    }

    console.log('Nombre actual:', categoria.nombre);
    const nuevo = categoria.nombre + ' (test-update)';

    await categoria.update({ nombre: nuevo });
    console.log('Actualizado a:', nuevo);

    // Revertir
    await categoria.update({ nombre: categoria.nombre.replace(' (test-update)', '') });
    console.log('Revertido.');

    process.exit(0);
  } catch (error) {
    console.error('Error al actualizar categoría:', error.message);
    console.error('SQL:', error.sql);
    console.error(error);
    process.exit(1);
  }
}

testUpdate();
