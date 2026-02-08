// Script para eliminar usuarios admin y coord de la base de datos
// Ejecutar con: node deleteSeedUsers.js (desde la carpeta backend)

const mongoose = require('mongoose');
const User = require('./models/User');
const dbConfig = require('./config/db');

async function deleteUsers() {
  await mongoose.connect(dbConfig.url, { useNewUrlParser: true, useUnifiedTopology: true });
  await User.deleteMany({ username: { $in: ['admin', 'coord'] } });
  console.log('Usuarios admin y coord eliminados');
  mongoose.connection.close();
}

deleteUsers().catch(err => {
  console.error(err);
  mongoose.connection.close();
});
