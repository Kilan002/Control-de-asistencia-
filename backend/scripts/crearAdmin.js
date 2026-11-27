// Crea un administrador o restablece la contraseña de un administrador existente.
//
// Después de esto, entra a la app y da de alta a los demás usuarios
// normalmente desde el panel de admin.

const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const conectarDB = require('../db');
const Usuario = require('../models/Usuario');
const { passwordValida, mensajePassword } = require('../utils/password');

async function main() {
  const [matricula, nombre, password] = process.argv.slice(2);
  if (!matricula || !nombre || !password) {
    console.error('Uso: node scripts/crearAdmin.js <matricula> <nombre> <passwordTemporal>');
    process.exit(1);
  }
  if (!passwordValida(password)) {
    console.error(mensajePassword);
    process.exit(1);
  }

  const id = matricula.trim().toLowerCase();
  if (!/^[a-z0-9]{3,20}$/.test(id)) {
    console.error('La matrícula solo puede tener letras y números (3-20 caracteres).');
    process.exit(1);
  }

  await conectarDB();
  const passwordHash = await bcrypt.hash(password, 10);

  await Usuario.findOneAndUpdate(
    { _id: id, rol: 'admin' },
    {
      $setOnInsert: { nombre, grupo: '' },
      $set: { passwordHash, debeCambiarPassword: true }
    },
    { upsert: true }
  );

  console.log(`✓ Admin "${matricula}" creado/actualizado.`);
  process.exit(0);
}

main().catch(error => {
  console.error(error.code === 11000
    ? 'La matrícula ya tiene una cuenta con otro rol.'
    : 'No se pudo crear o restablecer la cuenta de administrador.');
  process.exit(1);
});
