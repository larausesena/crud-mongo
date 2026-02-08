// Script para insertar usuarios de ejemplo en la base de datos MongoDB
// Ejecutar con: node seedUsers.js (desde la carpeta backend)

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');

const dbConfig = require('./config/db'); // Trae la URL de conexión


async function seed() {
  await mongoose.connect(dbConfig.url, { useNewUrlParser: true, useUnifiedTopology: true }); // Conectar a la base de datos

  const users = [
    {
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin'
    },
    {
      username: 'coord',
      email: 'coord@example.com',
      password: 'coord123',
      role: 'coordinador'
    }
  ];

  for (const user of users) {
    const exists = await User.findOne({ username: user.username });
    if (!exists) {
      await User.create(user);
      console.log(`Usuario creado: ${user.username}`);
    } else {
      console.log(`Usuario ya existe: ${user.username}`);
    }
  }

  mongoose.connection.close();
}

seed().catch(err => {
  console.error(err);
  mongoose.connection.close();
});
