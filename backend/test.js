/**
 * Test Suite Completo para CRUD-Mongo API
 * Valida todos los endpoints según postman.md
 * Ejecutar: npm test o node test.js (requiere servidor corriendo en localhost:3000)
 */

const API_URL = 'http://localhost:3000/api';
let token = null;
let categoryId = null;
let subcategoryId = null;
let productId = null;
let userId = null;

// Utilidad para hacer requests
async function request(method, endpoint, body = null, headers = {}) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  };

  if (body) options.body = JSON.stringify(body);
  if (token) options.headers['Authorization'] = `Bearer ${token}`;

  try {
    const response = await fetch(`${API_URL}${endpoint}`, options);
    const data = await response.json();
    return { status: response.status, data, ok: response.ok };
  } catch (error) {
    return { status: 0, data: { error: error.message }, ok: false };
  }
}

// Utilidad para logs bonitos
function log(test, status, details = '') {
  const icon = status ? '✅' : '❌';
  const color = status ? '\x1b[32m' : '\x1b[31m';
  const reset = '\x1b[0m';
  console.log(`${icon} ${color}${test}${reset} ${details}`);
}

// Utilidad para ver errores
function error(endpoint, response) {
  if (response.data?.message) console.log(`   └─ Error: ${response.data.message}`);
  if (response.data?.error) console.log(`   └─ Detalle: ${JSON.stringify(response.data.error)}`);
}

// Suite de pruebas
async function runTests() {
  const timestamp = Date.now();
  console.log('\n🚀 INICIANDO PRUEBAS DEL API CRUD-MONGO\n');

  // ============= AUTENTICACIÓN =============
  console.log('📋 TEST 1: AUTENTICACIÓN');
  console.log('─────────────────────────────');

  // Login - Admin
  let res = await request('POST', '/auth/signin', {
    username: 'admin',
    password: 'admin123'
  });
  log('Login admin', res.ok && res.status === 200, `(Status: ${res.status})`);
  if (res.ok) {
    token = res.data.token;
    log('Token obtenido', !!token, `Token: ${token?.substring(0, 20)}...`);
  }

  // Login fallido
  res = await request('POST', '/auth/signin', {
    username: 'admin',
    password: 'wrongpassword'
  });
  log('Login fallido rechazado', !res.ok && res.status === 401, `(Status: ${res.status})`);

  // ============= USUARIOS =============
  console.log('\n📋 TEST 2: USUARIOS');
  console.log('─────────────────────────────');

  // Listar usuarios
  res = await request('GET', '/users');
  const usersArray = res.data?.data || res.data;
  const usersOk = res.ok && res.status === 200 && Array.isArray(usersArray);
  log('GET /users', usersOk, `(${Array.isArray(usersArray) ? usersArray.length : '?'} usuarios)`);
  if (!usersOk) error('/users', res);

  // Crear usuario
  const newUser = {
    username: `testuser${timestamp}`,
    email: `test${timestamp}@example.com`,
    password: 'test123',
    role: 'auxiliar'
  };
  res = await request('POST', '/users', newUser);
  const userCreated = res.data?.data || res.data;
  const userCreateOk = res.ok && res.status === 201;
  log('POST /users (crear)', userCreateOk, `(Status: ${res.status})`);
  if (!userCreateOk) error('/users POST', res);
  if (userCreated?._id) userId = userCreated._id;

  // Obtener usuario por ID
  if (userId) {
    res = await request('GET', `/users/${userId}`);
    const userData = res.data?.data || res.data;
    const userFound = res.ok && res.status === 200 && userData?._id;
    log('GET /users/:id', userFound, `(ID: ${userId.substring(0, 8)}...)`);
    if (!userFound) error(`/users/${userId}`, res);
  }

  // Actualizar usuario
  if (userId) {
    res = await request('PUT', `/users/${userId}`, { email: 'updated@example.com' });
    log('PUT /users/:id (actualizar)', res.ok && res.status === 200, `(Status: ${res.status})`);
  }

  // ============= CATEGORÍAS =============
  console.log('\n📋 TEST 3: CATEGORÍAS');
  console.log('─────────────────────────────');

  // Listar categorías
  res = await request('GET', '/categories');
  const catsArray = res.data?.data || res.data;
  const catsOk = res.ok && res.status === 200 && Array.isArray(catsArray);
  log('GET /categories', catsOk, `(${Array.isArray(catsArray) ? catsArray.length : '?'} categorías)`);
  if (!catsOk) error('/categories', res);

  // Crear categoría
  const newCategory = {
    name: `Test Category ${timestamp}`,
    description: 'Categoría de prueba'
  };
  res = await request('POST', '/categories', newCategory);
  const catCreated = res.data?.data || res.data;
  const catCreateOk = res.ok && res.status === 201;
  log('POST /categories (crear)', catCreateOk, `(Status: ${res.status})`);
  if (!catCreateOk) error('/categories POST', res);
  if (catCreated?._id) categoryId = catCreated._id;

  // Obtener categoría por ID
  if (categoryId) {
    res = await request('GET', `/categories/${categoryId}`);
    const catData = res.data?.data || res.data;
    const catFound = res.ok && res.status === 200 && catData?._id;
    log('GET /categories/:id', catFound, `(ID: ${categoryId.substring(0, 8)}...)`);
    if (!catFound) error(`/categories/${categoryId}`, res);
  }

  // Actualizar categoría
  if (categoryId) {
    res = await request('PUT', `/categories/${categoryId}`, { name: 'Updated Category' });
    log('PUT /categories/:id (actualizar)', res.ok && res.status === 200, `(Status: ${res.status})`);
  }

  // ============= SUBCATEGORÍAS =============
  console.log('\n📋 TEST 4: SUBCATEGORÍAS');
  console.log('─────────────────────────────');

  // Listar subcategorías
  res = await request('GET', '/subcategories');
  const subcatsArray = res.data?.data || res.data;
  const subcatsOk = res.ok && res.status === 200 && Array.isArray(subcatsArray);
  log('GET /subcategories', subcatsOk, `(${Array.isArray(subcatsArray) ? subcatsArray.length : '?'} subcategorías)`);
  if (!subcatsOk) error('/subcategories', res);

  // Crear subcategoría
  const newSubcategory = {
    name: `Test Subcategory ${timestamp}`,
    description: 'Subcategoría de prueba',
    category: categoryId || '000000000000000000000001'
  };
  res = await request('POST', '/subcategories', newSubcategory);
  const subcatCreated = res.data?.data || res.data;
  const subCreateOk = res.ok && res.status === 201;
  log('POST /subcategories (crear)', subCreateOk, `(Status: ${res.status})`);
  if (!subCreateOk) error('/subcategories POST', res);
  if (subcatCreated?._id) subcategoryId = subcatCreated._id;

  // Obtener subcategoría por ID
  if (subcategoryId) {
    res = await request('GET', `/subcategories/${subcategoryId}`);
    const subcatData = res.data?.data || res.data;
    const subcatFound = res.ok && res.status === 200 && subcatData?._id;
    log('GET /subcategories/:id', subcatFound, `(ID: ${subcategoryId.substring(0, 8)}...)`);
    if (!subcatFound) error(`/subcategories/${subcategoryId}`, res);
  }

  // Actualizar subcategoría
  if (subcategoryId) {
    res = await request('PUT', `/subcategories/${subcategoryId}`, { name: 'Updated Subcategory' });
    log('PUT /subcategories/:id (actualizar)', res.ok && res.status === 200, `(Status: ${res.status})`);
  }

  // ============= PRODUCTOS =============
  console.log('\n📋 TEST 5: PRODUCTOS');
  console.log('─────────────────────────────');

  // Listar productos
  res = await request('GET', '/products');
  const prodsArray = res.data?.data || res.data;
  const prodsOk = res.ok && res.status === 200 && Array.isArray(prodsArray);
  log('GET /products', prodsOk, `(${Array.isArray(prodsArray) ? prodsArray.length : '?'} productos)`);
  if (!prodsOk) error('/products', res);

  // Crear producto
  const newProduct = {
    name: `Test Product ${timestamp}`,
    description: 'Producto de prueba',
    price: 99.99,
    stock: 10,
    category: categoryId || '000000000000000000000001',
    subcategory: subcategoryId || '000000000000000000000001'
  };
  res = await request('POST', '/products', newProduct);
  const prodCreated = res.data?.data || res.data;
  const prodCreateOk = res.ok && res.status === 201;
  log('POST /products (crear)', prodCreateOk, `(Status: ${res.status})`);
  if (!prodCreateOk) error('/products POST', res);
  if (prodCreated?._id) productId = prodCreated._id;

  // Obtener producto por ID
  if (productId) {
    res = await request('GET', `/products/${productId}`);
    const prodData = res.data?.data || res.data;
    const prodFound = res.ok && res.status === 200 && prodData?._id;
    log('GET /products/:id', prodFound, `(ID: ${productId.substring(0, 8)}...)`);
    if (!prodFound) error(`/products/${productId}`, res);
  }

  // Actualizar producto
  if (productId) {
    res = await request('PUT', `/products/${productId}`, { price: 89.99, stock: 8 });
    log('PUT /products/:id (actualizar)', res.ok && res.status === 200, `(Status: ${res.status})`);
  }

  // ============= ESTADÍSTICAS =============
  console.log('\n📋 TEST 6: ESTADÍSTICAS');
  console.log('─────────────────────────────');

  res = await request('GET', '/statistics');
  log('GET /statistics', res.ok && res.status === 200 && res.data?.totalProducts !== undefined, `(Status: ${res.status})`);
  if (res.ok) {
    console.log(`   Productos: ${res.data.totalProducts}, Categorías: ${res.data.totalCategories}, Usuarios: ${res.data.totalUsers}`);
  }

  // ============= TEST 7: DESACTIVACIÓN (Soft Delete con Cascadas) =============
  console.log('\n📋 TEST 7: DESACTIVACIÓN (Soft Delete con Cascadas)');
  console.log('─────────────────────────────');

  // Desactivar producto
  if (productId) {
    res = await request('DELETE', `/products/${productId}`);
    log('DELETE /products/:id (desactivar)', res.ok && res.status === 200, `(Status: ${res.status})`);
    if (res.ok) {
      const prodData = res.data?.data || res.data;
      console.log(`   └─ Producto desactivado (active=${prodData?.active})`);
    }
  }

  // Desactivar subcategoría (cascada a productos)
  if (subcategoryId) {
    res = await request('DELETE', `/subcategories/${subcategoryId}`);
    const subDeleteOk = res.ok && res.status === 200;
    log('DELETE /subcategories/:id (cascada)', subDeleteOk, `(Status: ${res.status})`);
    if (res.ok) {
      const subData = res.data?.data;
      if (subData?.productsDeactivated !== undefined) {
        console.log(`   └─ Subcategoría desactivada, productos desactivados: ${subData.productsDeactivated}`);
      } else {
        console.log(`   └─ Subcategoría desactivada (active=${subData?.subcategory?.active})`);
      }
    }
  }

  // Desactivar categoría (cascada a subcategorías y productos)
  if (categoryId) {
    res = await request('DELETE', `/categories/${categoryId}`);
    const catDeleteOk = res.ok && res.status === 200;
    log('DELETE /categories/:id (cascada)', catDeleteOk, `(Status: ${res.status})`);
    if (res.ok) {
      const catData = res.data?.data;
      console.log(`   └─ Categoría desactivada`);
      console.log(`   └─ Subcategorías afectadas: ${catData?.subcategoriesDeactivated || 0}`);
      console.log(`   └─ Productos afectados: ${catData?.productsDeactivated || 0}`);
    }
  }

  // Desactivar usuario
  if (userId) {
    res = await request('DELETE', `/users/${userId}`);
    log('DELETE /users/:id (desactivar)', res.ok && res.status === 200, `(Status: ${res.status})`);
    if (res.ok) {
      const userData = res.data?.data || res.data;
      console.log(`   └─ Usuario desactivado (active=${userData?.active})`);
    }
  }

  // ============= RESUMEN =============
  console.log('\n✅ PRUEBAS COMPLETADAS\n');
}

// Ejecutar tests
runTests().catch(err => {
  console.error('Error en las pruebas:', err);
  process.exit(1);
});
