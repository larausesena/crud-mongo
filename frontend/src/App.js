/**
 * ========================================
 *  COMPONENTE RAÍZ DE LA APLICACIÓN REACT
 * ========================================
 * 
 * App.js es el componente principal que:
 *   - Gestiona el estado global de autenticación
 *   - Controla la navegación entre vistas (productos, categorías, usuarios)
 *   - Maneja la edición y creación de entidades
 *   - Sincroniza cambios mediante contadores de refresco
 * 
 * Estructura de estado:
 *   - view: Vista activa (dashboard, products, categories, subcategories, users)
 *   - auth: Datos de usuario autenticado (token, usuario)
 *   - editing*: Entidades en modo edición
 *   - refresh*Counter: Contadores para forzar refresco de listados
 * 
 * Flujo de autenticación:
 *   1. Si no hay auth → Mostrar Login
 *   2. Si hay auth → Mostrar Dashboard
 *   3. Logout limpia auth y localStorage
 * 
 * Vistas disponibles:
 *   - dashboard: Menú principal + estadísticas
 *   - products: Gestión de productos
 *   - categories: Gestión de categorías
 *   - subcategories: Gestión de subcategorías
 *   - users: Gestión de usuarios
 */

import React, { useState } from 'react';
// Componentes de vistas
import ProductList from './views/ProductList';
import ProductForm from './views/ProductForm';
import CategoryList from './views/CategoryList';
import CategoryForm from './views/CategoryForm';
import SubcategoryList from './views/SubcategoryList';
import SubcategoryForm from './views/SubcategoryForm';
import UserList from './views/UserList';
import UserForm from './views/UserForm';
import Login from './views/Login';
import DashboardMenu from './views/DashboardMenu';
// Utilidades
import { getAuthFromStorage } from './utils/authUtils';
// Estilos
import './styles/main.css';
import 'bootstrap/dist/css/bootstrap.min.css';

/**
 * COMPONENTE PRINCIPAL APP
 * 
 * Responsabilidades:
 *   1. Renderizar Login si no hay autenticación
 *   2. Renderizar Dashboard si hay autenticación
 *   3. Manejar navegación entre vistas
 *   4. Gestionar estado de edición para cada entidad
 *   5. Proporcionar mecanismo de refresco a componentes hijos
 */
function App() {
  // ===== ESTADO DE AUTENTICACIÓN =====
  /**
   * view: Vista activa actualmente
   * Opciones: 'dashboard', 'products', 'categories', 'subcategories', 'users'
   */
  const [view, setView] = useState('dashboard');
  
  /**
   * auth: Datos del usuario autenticado
   * Estructura: { user: {_id, username, email, role}, token: "jwt..." }
   * Se obtiene de localStorage al cargar la app
   */
  const [auth, setAuth] = useState(() => getAuthFromStorage());

  // ===== ESTADO DE EDICIÓN Y REFRESCO POR ENTIDAD =====
  /**
   * Productos
   * - editingProduct: Producto siendo editado (null si modo creación)
   * - refreshProductCounter: Número que cambia para forzar refresco de lista
   */
  const [editingProduct, setEditingProduct] = useState(null);
  const [refreshProductCounter, setRefreshProductCounter] = useState(0);
  
  /**
   * Categorías
   */
  const [editingCategory, setEditingCategory] = useState(null);
  const [refreshCategoryCounter, setRefreshCategoryCounter] = useState(0);
  
  /**
   * Subcategorías
   */
  const [editingSubcategory, setEditingSubcategory] = useState(null);
  const [refreshSubcategoryCounter, setRefreshSubcategoryCounter] = useState(0);
  
  /**
   * Usuarios
   */
  const [editingUser, setEditingUser] = useState(null);
  const [refreshUserCounter, setRefreshUserCounter] = useState(0);

  // ===== HANDLERS DE EDICIÓN - PRODUCTOS =====
  /**
   * Abre el formulario de edición con la entidad seleccionada
   */
  const handleEditProduct = (product) => setEditingProduct(product);
  
  /**
   * Cierra el formulario y incrementa contador para refresco
   * El "key" del ProductList cambia, forzando que se vuelva a montar
   */
  const handleSuccessProduct = () => { 
    setEditingProduct(null); 
    setRefreshProductCounter(c => c + 1); 
  };
  
  /**
   * Cierra el formulario sin guardar
   */
  const handleCancelProduct = () => setEditingProduct(null);

  // ===== HANDLERS DE EDICIÓN - CATEGORÍAS =====
  const handleEditCategory = (category) => setEditingCategory(category);
  const handleSuccessCategory = () => { 
    setEditingCategory(null); 
    setRefreshCategoryCounter(c => c + 1); 
  };
  const handleCancelCategory = () => setEditingCategory(null);

  // ===== HANDLERS DE EDICIÓN - SUBCATEGORÍAS =====
  const handleEditSubcategory = (subcategory) => setEditingSubcategory(subcategory);
  const handleSuccessSubcategory = () => { 
    setEditingSubcategory(null); 
    setRefreshSubcategoryCounter(c => c + 1); 
  };
  const handleCancelSubcategory = () => setEditingSubcategory(null);

  // ===== HANDLERS DE EDICIÓN - USUARIOS =====
  const handleEditUser = (user) => setEditingUser(user);
  const handleSuccessUser = () => { 
    setEditingUser(null); 
    setRefreshUserCounter(c => c + 1); 
  };
  const handleCancelUser = () => setEditingUser(null);

  // ===== HANDLERS DE AUTENTICACIÓN =====
  /**
   * Logout: Limpia estado y localStorage
   * Si un token expira, authUtils llamas a esto automáticamente
   */
  const handleLogout = () => { 
    setAuth(null); 
    localStorage.removeItem('auth'); 
  };
  
  /**
   * Login: Guarda datos de autenticación en estado y localStorage
   * @param {Object} data - Objeto {user, token} del servidor
   */
  const handleLogin = (data) => { 
    setAuth(data); 
    localStorage.setItem('auth', JSON.stringify(data)); 
  };

  // ===== RENDERIZACIÓN CONDICIONAL =====
  /**
   * Si no está autenticado, mostrar solo Login
   */
  if (!auth) {
    return (
      <div className="container mt-4">
        <Login onLogin={handleLogin} />
      </div>
    );
  }

  // ===== CONTENIDO POR VISTA =====
  /**
   * Determina qué componente mostrar según la vista activa
   * Cada vista tiene:
   *   - Un botón "Crear" que abre formulario con entidad vacía
   *   - Una lista de entidades
   *   - Un formulario que aparece si hay edición activa
   * 
   * El "key" de la lista se cambia para simular re-render
   * cuando se actualiza con éxito una entidad
   */
  let dashboardContent = null;
  
  if (view === 'dashboard') {
    // Dashboard muestra estadísticas y accesos rápidos
    dashboardContent = null; // DashboardMenu se encarga de mostrar contenido
  } 
  else if (view === 'products') {
    dashboardContent = editingProduct ? (
      <ProductForm 
        product={editingProduct} 
        onSuccess={handleSuccessProduct} 
        onCancel={handleCancelProduct} 
      />
    ) : (
      <>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <button 
            className="btn btn-success" 
            onClick={() => setEditingProduct({})}
          >
            Crear Producto
          </button>
        </div>
        {/* key fuerza remount cuando cambia el contador */}
        <ProductList 
          key={refreshProductCounter} 
          onEdit={handleEditProduct} 
        />
      </>
    );
  } 
  else if (view === 'categories') {
    dashboardContent = editingCategory ? (
      <CategoryForm 
        category={editingCategory} 
        onSuccess={handleSuccessCategory} 
        onCancel={handleCancelCategory} 
      />
    ) : (
      <>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <button 
            className="btn btn-success" 
            onClick={() => setEditingCategory({})}
          >
            Crear Categoría
          </button>
        </div>
        <CategoryList 
          key={refreshCategoryCounter} 
          onEdit={handleEditCategory} 
        />
      </>
    );
  } 
  else if (view === 'subcategories') {
    dashboardContent = editingSubcategory ? (
      <SubcategoryForm 
        subcategory={editingSubcategory} 
        onSuccess={handleSuccessSubcategory} 
        onCancel={handleCancelSubcategory} 
      />
    ) : (
      <>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <button 
            className="btn btn-success" 
            onClick={() => setEditingSubcategory({})}
          >
            Crear Subcategoría
          </button>
        </div>
        <SubcategoryList 
          key={refreshSubcategoryCounter} 
          onEdit={handleEditSubcategory} 
        />
      </>
    );
  } 
  else if (view === 'users') {
    dashboardContent = editingUser ? (
      <UserForm 
        user={editingUser} 
        onSuccess={handleSuccessUser} 
        onCancel={handleCancelUser} 
      />
    ) : (
      <>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <button 
            className="btn btn-success" 
            onClick={() => setEditingUser({})}
          >
            Crear Usuario
          </button>
        </div>
        <UserList 
          key={refreshUserCounter} 
          onEdit={handleEditUser} 
        />
      </>
    );
  }

  // ===== RENDERIZACIÓN FINAL =====
  /**
   * Si estamos en dashboard, no mostrar contenido adicional
   * Si estamos en otra vista, mostrar el contenido con background
   */
  return (
    <DashboardMenu 
      view={view} 
      setView={setView} 
      user={auth.user} 
      onLogout={handleLogout}
    >
      {view === 'dashboard' ? null : (
        <div className="container mt-4">{dashboardContent}</div>
      )}
    </DashboardMenu>
  );
}

export default App;