# 📦 Guía de Instalación - CRUD MongoDB

Esta guía te permitirá replicar y ejecutar el proyecto completo en tu máquina.

---

## ⚡ QUICK START (Instalación Rápida)

Si ya tienes Node.js y MongoDB instalados, ejecuta estos comandos:

```bash
# 1. Clonar o descargar el proyecto
cd crud-mongo

# 2. BACKEND - Instalar y ejecutar
cd backend
npm install express@5.1.0 mongoose@8.15.1 bcryptjs@2.4.3 jsonwebtoken@9.0.2 cors@3.0.0 dotenv@16.4.7
npm install --save-dev nodemon@3.1.9
node seedUsers.js
node seedData.js
npm start

# 3. FRONTEND - Abrir nueva terminal y ejecutar
cd ../app
npm install react@18.3.1 react-dom@18.3.1 react-scripts@5.0.1 bootstrap@5.3.3 xlsx@0.18.5 exceljs@4.4.0 jspdf@2.5.2
npm start
```

**Acceder:** http://localhost:3001  
**Credenciales:** `admin` / `admin123`

---

## � ÍNDICE

1. [Requisitos Previos](#-requisitos-previos)
2. [Instalación del Backend](#%EF%B8%8F-1-instalación-del-backend)
3. [Instalación del Frontend](#-2-instalación-del-frontend)
4. [Configuración del Proyecto](#%EF%B8%8F-3-configuración-del-proyecto)
5. [Ejecutar el Proyecto](#-4-ejecutar-el-proyecto)
6. [Credenciales de Acceso](#-5-credenciales-de-acceso)
7. [Probar la API](#-6-probar-la-api-opcional)
8. [Estructura del Proyecto](#-7-estructura-del-proyecto)
9. [Solución de Problemas](#-8-solución-de-problemas-comunes)
10. [Funcionalidades del Sistema](#-9-funcionalidades-del-sistema)
11. [Comandos Útiles para Desarrollo](#%EF%B8%8F-comandos-útiles-para-desarrollo)
12. [Scripts NPM Personalizados](#-scripts-npm-personalizados)
13. [Soporte](#-11-soporte)
14. [Recursos Adicionales](#-10-recursos-adicionales)
15. [Checklist de Instalación](#-checklist-de-instalación)
16. [Ejemplo Completo: Instalación desde Cero](#-ejemplo-completo-instalación-desde-cero)

---

## �📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** v18 o superior → [Descargar](https://nodejs.org/)
- **MongoDB** v6 o superior → [Descargar](https://www.mongodb.com/try/download/community)
- **Git** (opcional) → [Descargar](https://git-scm.com/)
- **Editor de código** (VS Code recomendado)

### Verificar instalaciones:

```bash
node --version    # Debe mostrar v18.x.x o superior
npm --version     # Debe mostrar 9.x.x o superior
mongo --version   # Debe mostrar v6.x.x o superior
```

---

## 🗄️ 1. INSTALACIÓN DEL BACKEND

### 1.1. Navegar a la carpeta del backend

```bash
cd backend
```

### 1.2. Instalar dependencias principales

```bash
npm install express@5.1.0 mongoose@8.15.1 bcryptjs@2.4.3 jsonwebtoken@9.0.2 cors@3.0.0 dotenv@16.4.7
```

### 1.3. Instalar dependencias de desarrollo

```bash
npm install --save-dev nodemon@3.1.9
```

**Dependencias instaladas:**
- **express** (^5.1.0) - Framework web
- **mongoose** (^8.15.1) - ODM para MongoDB
- **bcryptjs** (^2.4.3) - Encriptación de contraseñas
- **jsonwebtoken** (^9.0.2) - Autenticación JWT
- **cors** (^3.0.0) - Manejo de CORS
- **dotenv** (^16.4.7) - Variables de entorno
- **nodemon** (^3.1.9) - Recarga automática en desarrollo

### 1.3. Configurar la base de datos

#### Opción A: Usar MongoDB local

**Windows:**
```bash
# Iniciar servicio MongoDB
net start MongoDB
```

**Linux/Mac:**
```bash
# Iniciar servicio MongoDB
sudo systemctl start mongod

# Verificar estado
sudo systemctl status mongod
```

El archivo `config.js` usa por defecto:
```
mongodb://localhost:27017/crud-mongo
```

#### Opción B: Usar MongoDB Atlas (Cloud)

1. Crea una cuenta gratuita en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crea un cluster gratuito
3. Obtén tu connection string
4. Modifica `backend/config.js`:
   ```javascript
   module.exports = {
     mongoURI: 'mongodb+srv://usuario:password@cluster.mongodb.net/crud-mongo'
   };
   ```

### 1.4. Poblar la base de datos con datos de prueba (opcional)

```bash
# Crear usuarios de prueba
node seedUsers.js

# Crear categorías, subcategorías y productos de ejemplo
node seedData.js
```

Esto creará:
- **3 usuarios** con roles diferentes (admin, coordinador, auxiliar)
- **10 categorías** de ejemplo
- **20 subcategorías** vinculadas
- **50 productos** con relaciones completas

### 1.5. Verificar instalación del backend

```bash
# Ejecutar tests automatizados
node test.js
```

Deberías ver: **✅ 23/23 tests pasando**

---

## 🎨 2. INSTALACIÓN DEL FRONTEND

### 2.1. Navegar a la carpeta del frontend

```bash
cd ../app
```

Si estás en la raíz del proyecto:
```bash
cd app
```

### 2.2. Instalar React y dependencias base

```bash
npm install react@18.3.1 react-dom@18.3.1 react-scripts@5.0.1
```

### 2.3. Instalar Bootstrap para estilos

```bash
npm install bootstrap@5.3.3
```

### 2.4. Instalar librerías para exportación de reportes

```bash
npm install xlsx@0.18.5 exceljs@4.4.0 jspdf@2.5.2
```

### 2.5. Instalar dependencias de testing (opcional)

```bash
npm install --save-dev @testing-library/react@13.4.0 @testing-library/jest-dom@5.17.0 @testing-library/user-event@13.5.0
```

**Dependencias instaladas:**
- **react** (^18.3.1) - Framework UI
- **react-dom** (^18.3.1) - Renderizado de React
- **react-scripts** (5.0.1) - Scripts de Create React App
- **bootstrap** (^5.3.3) - Framework CSS
- **xlsx** (^0.18.5) - Exportación básica a Excel
- **exceljs** (^4.4.0) - Exportación profesional a Excel con formato
- **jspdf** (^2.5.2) - Generación de PDF

### 2.6. Alternativa: Instalación rápida (todo junto)

```bash
npm install react@18.3.1 react-dom@18.3.1 react-scripts@5.0.1 bootstrap@5.3.3 xlsx@0.18.5 exceljs@4.4.0 jspdf@2.5.2
```

---

## ⚙️ 3. CONFIGURACIÓN DEL PROYECTO

### 3.1. Backend - Variables de entorno (opcional)

Crea un archivo `.env` en la carpeta `backend/` si deseas personalizar:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/crud-mongo
JWT_SECRET=tu_clave_secreta_super_segura_aqui
JWT_EXPIRES_IN=24h
```

### 3.2. Frontend - Configuración de API

El frontend está configurado para conectarse a `http://localhost:3000/api` por defecto.

Si necesitas cambiar la URL del backend, edita los archivos en `app/src/controllers/`:
- `authController.js`
- `categoryController.js`
- `productController.js`
- `subcategoryController.js`
- `userController.js`

Busca y reemplaza: `http://localhost:3000/api`

---

## 🚀 4. EJECUTAR EL PROYECTO

### 4.1. Iniciar el Backend

**Terminal 1 - Backend:**

```bash
# Navegar al backend
cd backend

# Iniciar servidor
npm start
```

El servidor estará disponible en: **http://localhost:3000**

**Para desarrollo con recarga automática:**
```bash
npm run dev
```

Deberías ver en consola:
```
🚀 Servidor corriendo en http://localhost:3000
✅ MongoDB conectado exitosamente
```

---

### 4.2. Iniciar el Frontend

**Terminal 2 - Frontend (nueva terminal):**

```bash
# Navegar al frontend
cd app

# Iniciar aplicación React
npm start
```

La aplicación se abrirá automáticamente en: **http://localhost:3001**

Si no se abre automáticamente, ve manualmente a: `http://localhost:3001`

---

### 4.3. Resumen de comandos completos

**Instalación desde cero:**

```bash
# 1. BACKEND
cd backend
npm install express@5.1.0 mongoose@8.15.1 bcryptjs@2.4.3 jsonwebtoken@9.0.2 cors@3.0.0 dotenv@16.4.7
npm install --save-dev nodemon@3.1.9
node seedUsers.js
node seedData.js
npm start

# 2. FRONTEND (nueva terminal)
cd app
npm install react@18.3.1 react-dom@18.3.1 react-scripts@5.0.1 bootstrap@5.3.3 xlsx@0.18.5 exceljs@4.4.0 jspdf@2.5.2
npm start
```

---

## 👥 5. CREDENCIALES DE ACCESO

Si ejecutaste `seedUsers.js`, tendrás estos usuarios:

| Usuario | Contraseña | Rol | Permisos |
|---------|------------|-----|----------|
| `admin` | `admin123` | Admin | CRUD completo (soft/hard delete) |
| `coord` | `coord123` | Coordinador | CRUD limitado (solo soft delete) |
| `auxiliar_user` | `pass123` | Auxiliar | Solo lectura |

---

## 🧪 6. PROBAR LA API (Opcional)

### Usando el script de pruebas automatizado:

```bash
cd backend
node test.js
```

Esto ejecutará 23 tests automáticos que verifican:
- ✅ Autenticación (login/register)
- ✅ CRUD de categorías
- ✅ CRUD de subcategorías
- ✅ CRUD de productos
- ✅ CRUD de usuarios
- ✅ Soft delete y cascadas
- ✅ Hard delete
- ✅ Role-based access control

### Usando Postman:

Importa las colecciones ubicadas en `backend/postman.md` y sigue la guía.

---

## 📊 7. ESTRUCTURA DEL PROYECTO

```
crud-mongo/
│
├── backend/                    # Servidor Node.js + Express
│   ├── config/                # Configuraciones
│   ├── controllers/           # Lógica de negocio
│   ├── middlewares/           # Auth, validaciones, roles
│   ├── models/                # Modelos de Mongoose
│   ├── routes/                # Rutas de la API
│   ├── utils/                 # Utilidades
│   ├── config.js              # Configuración principal
│   ├── database.js            # Conexión a MongoDB
│   ├── server.js              # Punto de entrada
│   ├── seedUsers.js           # Seed de usuarios
│   ├── seedData.js            # Seed de datos
│   ├── test.js                # Suite de tests
│   └── package.json           # Dependencias del backend
│
├── app/                        # Cliente React
│   ├── public/                # Archivos públicos
│   ├── src/
│   │   ├── controllers/       # Controladores de API
│   │   ├── models/            # Modelos del frontend
│   │   ├── utils/             # Utilidades (auth, reports)
│   │   ├── views/             # Componentes React
│   │   ├── styles/            # Estilos CSS
│   │   ├── App.js             # Componente principal
│   │   └── index.js           # Punto de entrada
│   └── package.json           # Dependencias del frontend
│
└── INSTALACION_PROYECTO.md    # Este archivo
```

---

## 🔧 8. SOLUCIÓN DE PROBLEMAS COMUNES

### ❌ Error: "Cannot connect to MongoDB"

**Windows:**
```bash
# Iniciar MongoDB
net start MongoDB

# Verificar estado
sc query MongoDB
```

**Linux/Mac:**
```bash
# Iniciar MongoDB
sudo systemctl start mongod

# Verificar estado
sudo systemctl status mongod

# Reiniciar si es necesario
sudo systemctl restart mongod
```

**Verificar conexión:**
```bash
# Abrir shell de MongoDB
mongo

# O con mongosh (versión nueva)
mongosh
```

---

### ❌ Error: "Port 3000 already in use"

**Windows:**
```bash
# Ver qué proceso usa el puerto 3000
netstat -ano | findstr :3000

# Matar el proceso (reemplaza <PID> con el número que aparece)
taskkill /PID <PID> /F
```

**Linux/Mac:**
```bash
# Ver qué usa el puerto 3000
lsof -i :3000

# Matar el proceso
lsof -ti:3000 | xargs kill -9
```

**O cambiar el puerto en `backend/server.js`:**
```javascript
const PORT = process.env.PORT || 3001; // Cambia a 3001 o cualquier otro
```

---

### ❌ Error: "Failed to fetch" en el frontend

**Verificar backend:**
```bash
# En la consola donde corre el backend, deberías ver:
curl http://localhost:3000/api/products
```

**Verificar CORS:**
Abre `backend/server.js` y asegúrate de tener:
```javascript
app.use(cors({
  origin: 'http://localhost:3001',
  credentials: true
}));
```

---

### ❌ Error: "Module not found" en React

**Limpiar y reinstalar:**
```bash
cd app

# Windows
rmdir /s /q node_modules
del package-lock.json

# Linux/Mac
rm -rf node_modules package-lock.json

# Reinstalar
npm install

# Iniciar
npm start
```

---

### ❌ Error: "npm ERR! ENOENT"

**Solución:**
```bash
# Asegúrate de estar en la carpeta correcta
pwd  # Linux/Mac
cd   # Windows

# Debe mostrar: .../crud-mongo/backend o .../crud-mongo/app
```

---

### ❌ Excel/PDF no descargan

**Verificar instalación:**
```bash
cd app
npm list exceljs jspdf xlsx
```

**Reinstalar si es necesario:**
```bash
npm uninstall exceljs jspdf xlsx
npm install exceljs@4.4.0 jspdf@2.5.2 xlsx@0.18.5
npm start
```

---

## 📚 9. FUNCIONALIDADES DEL SISTEMA

### Backend:
- ✅ API RESTful completa
- ✅ Autenticación JWT con Bearer tokens
- ✅ Role-based access control (RBAC)
- ✅ Soft delete con cascadas automáticas
- ✅ Hard delete (solo admins)
- ✅ Validaciones de datos
- ✅ Paginación y filtros
- ✅ Protección admin
- ✅ 23 tests automatizados

### Frontend:
- ✅ Gestión de categorías
- ✅ Gestión de subcategorías
- ✅ Gestión de productos
- ✅ Gestión de usuarios (solo admin)
- ✅ Login/Register
- ✅ Dashboard con menú lateral
- ✅ Filtros inteligentes (búsqueda, stock, categorías)
- ✅ Exportación a Excel profesional (con ExcelJS)
- ✅ Exportación a PDF con formato
- ✅ Interfaz responsive con Bootstrap 5
- ✅ 3 botones por entidad: Editar, Desactivar, Eliminar

---

## 🎓 10. RECURSOS ADICIONALES

- **Documentación de la API:** Ver `backend/postman.md`
- **Guía de Postman:** Ver `GUIA_POSTMAN.md`
- **Modelos de datos:** Ver `backend/models/`
- **Tests automatizados:** Ver `backend/test.js`

---

## �️ COMANDOS ÚTILES PARA DESARROLLO

### Backend:

```bash
# Iniciar con recarga automática
npm run dev

# Ejecutar tests
node test.js

# Limpiar y repoblar base de datos
node deleteSeedUsers.js    # Eliminar usuarios de prueba
node seedUsers.js          # Crear nuevos usuarios
node seedData.js           # Crear datos de ejemplo

# Ver logs detallados
npm start --verbose

# Verificar API manualmente
curl http://localhost:3000/api/products
curl http://localhost:3000/api/categories
curl http://localhost:3000/api/users
```

### Frontend:

```bash
# Iniciar en modo desarrollo
npm start

# Crear build de producción
npm run build

# Ejecutar tests de React
npm test

# Limpiar cache y reinstalar
npm cache clean --force
rm -rf node_modules package-lock.json
npm install

# Verificar dependencias desactualizadas
npm outdated

# Actualizar dependencias (con cuidado)
npm update
```

### MongoDB:

```bash
# Conectar a MongoDB shell
mongo
# O con nueva versión
mongosh

# Ver bases de datos
show dbs

# Usar base de datos del proyecto
use crud-mongo

# Ver colecciones
show collections

# Ver documentos de una colección
db.products.find().pretty()
db.users.find().pretty()
db.categories.find().pretty()

# Contar documentos
db.products.countDocuments()

# Eliminar toda la base de datos (¡CUIDADO!)
db.dropDatabase()
```

### Git (si usas control de versiones):

```bash
# Clonar el proyecto
git clone <url-del-repositorio>

# Ver cambios
git status

# Guardar cambios
git add .
git commit -m "Descripción de cambios"
git push

# Actualizar proyecto
git pull
```

---
## 🎯 SCRIPTS NPM PERSONALIZADOS

Puedes agregar estos scripts útiles a tus archivos `package.json`:

### Backend (`backend/package.json`):

Agrega en la sección `"scripts"`:
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "node test.js",
    "seed": "node seedUsers.js && node seedData.js",
    "clean": "node deleteSeedUsers.js",
    "reset": "npm run clean && npm run seed"
  }
}
```

**Comandos disponibles:**
```bash
npm start          # Iniciar servidor
npm run dev        # Iniciar con nodemon (recarga automática)
npm test           # Ejecutar 23 tests automatizados
npm run seed       # Poblar base de datos con datos de prueba
npm run clean      # Limpiar usuarios de prueba
npm run reset      # Limpiar y volver a poblar
```

### Frontend (`app/package.json`):

Agrega en la sección `"scripts"`:
```json
{
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject",
    "clean": "rm -rf node_modules package-lock.json",
    "reinstall": "npm run clean && npm install"
  }
}
```

**Comandos disponibles:**
```bash
npm start             # Iniciar app React en desarrollo
npm run build         # Crear build de producción
npm test              # Ejecutar tests de React
npm run reinstall     # Limpiar y reinstalar dependencias
```

---
## �📞 11. SOPORTE

Si encuentras problemas:
1. Revisa la sección de solución de problemas
2. Verifica los logs en la consola del backend
3. Abre las herramientas de desarrollador del navegador (F12)
4. Ejecuta `node test.js` para verificar la API

---

## ✅ CHECKLIST DE INSTALACIÓN

### Verificaciones previas:
```bash
node --version         # ✅ Debe mostrar v18.x.x o superior
npm --version          # ✅ Debe mostrar 9.x.x o superior
mongo --version        # ✅ Debe mostrar v6.x.x o superior (o mongosh --version)
```

### Backend:
```bash
cd backend
npm list express mongoose jsonwebtoken bcryptjs cors dotenv    # ✅ Verificar dependencias instaladas
node seedUsers.js      # ✅ Debe crear 3 usuarios
node seedData.js       # ✅ Debe crear categorías, subcategorías y productos
node test.js           # ✅ Debe mostrar 23/23 tests pasando
npm start              # ✅ Debe mostrar: "Servidor corriendo en http://localhost:3000"
```

### Frontend:
```bash
cd ../app
npm list react bootstrap exceljs jspdf    # ✅ Verificar dependencias instaladas
npm start              # ✅ Debe abrir http://localhost:3001 automáticamente
```

### Funcionalidades:
- [ ] Login exitoso con usuario `admin` / `admin123`
- [ ] Ver listado de productos, categorías, subcategorías y usuarios
- [ ] Filtros funcionando (búsqueda, stock, categorías)
- [ ] Botón "📊 Excel" descarga archivo .xlsx con formato profesional
- [ ] Botón "📄 PDF" descarga archivo .pdf con diseño
- [ ] Botones Editar ✏️, Desactivar ⚠️, Eliminar 🗑️ visibles (según rol)

### Verificación final:
```bash
# En backend
curl http://localhost:3000/api/products

# Debería devolver JSON con productos
```

**Status esperado:**
- ✅ Backend: http://localhost:3000 (API funcionando)
- ✅ Frontend: http://localhost:3001 (Interfaz funcionando)
- ✅ MongoDB: Base de datos conectada y poblada
- ✅ Tests: 23/23 pasando

---

## 🎉 ¡LISTO!

Ahora tienes un sistema CRUD completo con:
- Autenticación segura
- Roles y permisos
- Soft/Hard delete
- Filtros avanzados
- Reportes profesionales en Excel y PDF
- Interfaz moderna y responsive

**¡Feliz codificación! 🚀**

---

## 🚦 EJEMPLO COMPLETO: Instalación desde Cero

### Escenario: Acabas de descargar el proyecto y quieres ejecutarlo

```bash
# PASO 1: Verificar requisitos
node --version
npm --version
mongo --version

# PASO 2: Iniciar MongoDB (si no está corriendo)
# Windows:
net start MongoDB

# Linux/Mac:
sudo systemctl start mongod

# PASO 3: Navegar al proyecto
cd crud-mongo

# ========================================
# TERMINAL 1 - BACKEND
# ========================================

cd backend

# Instalar dependencias
npm install express@5.1.0 mongoose@8.15.1 bcryptjs@2.4.3 jsonwebtoken@9.0.2 cors@3.0.0 dotenv@16.4.7
npm install --save-dev nodemon@3.1.9

# Poblar base de datos
node seedUsers.js
node seedData.js

# Verificar que todo está bien
node test.js
# ✅ Debe mostrar: 23/23 tests pasando

# Iniciar servidor
npm start
# ✅ Debe mostrar: "Servidor corriendo en http://localhost:3000"

# ========================================
# TERMINAL 2 - FRONTEND (Nueva terminal)
# ========================================

cd app

# Instalar dependencias
npm install react@18.3.1 react-dom@18.3.1 react-scripts@5.0.1 bootstrap@5.3.3 xlsx@0.18.5 exceljs@4.4.0 jspdf@2.5.2

# Iniciar aplicación React
npm start
# ✅ Debe abrir: http://localhost:3001 automáticamente

# ========================================
# NAVEGADOR
# ========================================

# 1. Ir a: http://localhost:3001
# 2. Login con: admin / admin123
# 3. Explorar las funcionalidades:
#    - Categorías
#    - Subcategorías  
#    - Productos
#    - Usuarios
# 4. Probar filtros y exportaciones (Excel/PDF)

# ✅ ¡PROYECTO FUNCIONANDO!
```

### Tiempo estimado: 10-15 minutos

### Checklist rápido:
```bash
✅ MongoDB corriendo
✅ Backend en http://localhost:3000
✅ Frontend en http://localhost:3001
✅ Login exitoso con admin/admin123
✅ Reportes Excel/PDF descargando correctamente
```

---

**¡PROYECTO LISTO PARA USAR! 🎉**
