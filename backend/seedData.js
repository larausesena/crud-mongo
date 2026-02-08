// Script para poblar categorías, subcategorías y productos con relaciones
// Ejecutar con: node seedData.js (desde la carpeta backend)

const mongoose = require('mongoose');
const dbConfig = require('./config/db');
const Category = require('./models/Category');
const Subcategory = require('./models/Subcategory');
const Product = require('./models/Product');

async function seedData() {
  await mongoose.connect(dbConfig.url, { useNewUrlParser: true, useUnifiedTopology: true });

  // Limpiar datos previos
  await Product.deleteMany({});
  await Subcategory.deleteMany({});
  await Category.deleteMany({});

  // Crear categorías
  const categories = await Category.insertMany([
    { name: 'Electrónica', description: 'Dispositivos electrónicos' },
    { name: 'Ropa', description: 'Prendas de vestir' },
    { name: 'Hogar', description: 'Artículos para el hogar' }
  ]);

  // Crear subcategorías
  const subcategories = await Subcategory.insertMany([
    { name: 'Celulares', description: 'Subcategoría de celulares', category: categories[0]._id },
    { name: 'Laptops', description: 'Subcategoría de laptops', category: categories[0]._id },
    { name: 'Camisetas', description: 'Subcategoría de camisetas', category: categories[1]._id },
    { name: 'Pantalones', description: 'Subcategoría de pantalones', category: categories[1]._id },
    { name: 'Cocina', description: 'Subcategoría de cocina', category: categories[2]._id },
    { name: 'Decoración', description: 'Subcategoría de decoración', category: categories[2]._id }
  ]);

  // Crear productos
  await Product.insertMany([
    { name: 'iPhone 14', description: 'Smartphone Apple', price: 1200, stock: 10, subcategory: subcategories[0]._id, category: categories[0]._id },
    { name: 'Samsung Galaxy S23', description: 'Smartphone Samsung', price: 1000, stock: 15, subcategory: subcategories[0]._id, category: categories[0]._id },
    { name: 'MacBook Pro', description: 'Laptop Apple', price: 2500, stock: 5, subcategory: subcategories[1]._id, category: categories[0]._id },
    { name: 'Camiseta básica', description: 'Camiseta de algodón', price: 20, stock: 50, subcategory: subcategories[2]._id, category: categories[1]._id },
    { name: 'Pantalón jeans', description: 'Pantalón de mezclilla', price: 40, stock: 30, subcategory: subcategories[3]._id, category: categories[1]._id },
    { name: 'Sartén antiadherente', description: 'Para cocina', price: 30, stock: 20, subcategory: subcategories[4]._id, category: categories[2]._id },
    { name: 'Florero decorativo', description: 'Para sala', price: 25, stock: 25, subcategory: subcategories[5]._id, category: categories[2]._id }
  ]);

  console.log('Datos de ejemplo insertados correctamente.');
  mongoose.connection.close();
}

seedData().catch(err => {
  console.error(err);
  mongoose.connection.close();
});
