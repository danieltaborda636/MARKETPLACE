import db from './config/db.js';
import { Categorias } from './models/index.js';

async function debugCategories() {
  try {
    await db.authenticate();
    console.log('✅ Conectado');

    // Todas las categorías
    const todas = await Categorias.findAll({ raw: true });
    console.log('\n📊 TODAS las categorías:');
    todas.forEach(c => console.log(`  - ID ${c.id}: ${c.nombre} (activa: ${c.activa})`));

    // Solo activas
    const activas = await Categorias.findAll({ 
      where: { activa: true },
      raw: true 
    });
    console.log('\n✅ Solo ACTIVAS:');
    activas.forEach(c => console.log(`  - ID ${c.id}: ${c.nombre} (activa: ${c.activa})`));

    console.log(`\nTotal: ${todas.length}, Activas: ${activas.length}`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

debugCategories();
