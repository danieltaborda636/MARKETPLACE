import db from '../config/db.js';
import { Usuarios } from '../models/index.js';

async function listAdmins() {
  try {
    await db.authenticate();
    const admins = await Usuarios.findAll({ where: { rol: 'admin' }, raw: true });
    console.log('Admins encontrados:', admins.length);
    admins.forEach(a => console.log(a));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

listAdmins();
