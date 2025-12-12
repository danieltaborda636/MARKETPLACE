import db from './config/db.js';
import { Categorias, Productos, Usuarios } from './models/index.js';

async function testDatabase() {
  try {
    console.log('🔍 Conectando a la base de datos...');
    await db.authenticate();
    console.log('✅ Conexión exitosa');

    console.log('\n📋 Probando Categorias.findAll()...');
    const categorias = await Categorias.findAll({ raw: true });
    console.log(`✅ Se encontraron ${categorias.length} categorías`);
    if (categorias.length > 0) {
      console.log('Primero:', JSON.stringify(categorias[0], null, 2));
    }

    console.log('\n📦 Probando Productos.findAll()...');
    const productos = await Productos.findAll({ 
      limit: 1,
      raw: true 
    });
    console.log(`✅ Se encontraron ${productos.length} productos`);
    if (productos.length > 0) {
      console.log('Primero:', JSON.stringify(productos[0], null, 2));
    }

    console.log('\n👥 Probando Usuarios.findAll()...');
    const usuarios = await Usuarios.findAll({ 
      limit: 1,
      raw: true 
    });
    console.log(`✅ Se encontraron ${usuarios.length} usuarios`);
    
    console.log('\n✨ Pruebas completadas');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('SQL:', error.sql);
    console.error('Full error:', error);
    process.exit(1);
  }
}

testDatabase();
