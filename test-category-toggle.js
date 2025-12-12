import db from './config/db.js';
import { Categorias } from './models/index.js';

async function testCategoryToggle() {
  try {
    await db.authenticate();
    console.log('✅ Conectado a la BD');

    // Sincronizar modelo (asegura que la columna activa existe)
    console.log('🔄 Sincronizando modelo Categorias...');
    await Categorias.sync({ alter: true });
    console.log('✅ Sincronización completada');

    // Obtener una categoría
    const categoria = await Categorias.findByPk(1);
    if (!categoria) {
      console.log('❌ No existe categoría con id=1');
      process.exit(0);
    }

    console.log('📋 Categoría actual:', {
      id: categoria.id,
      nombre: categoria.nombre,
      activa: categoria.activa,
      tipo: typeof categoria.activa
    });

    // Alternar estado
    const nuevoEstado = !categoria.activa;
    await categoria.update({ activa: nuevoEstado });
    console.log(`✅ Alternado a: ${nuevoEstado ? 'ACTIVA' : 'INACTIVA'}`);

    // Verificar cambio
    const actualizado = await Categorias.findByPk(1);
    console.log('📋 Categoría después de actualizar:', {
      activa: actualizado.activa,
      tipo: typeof actualizado.activa
    });

    // Obtener solo categorías activas
    const activas = await Categorias.findAll({
      where: { activa: true },
      raw: true
    });
    console.log(`📊 Total de categorías activas: ${activas.length}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

testCategoryToggle();
