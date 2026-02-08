import React, { useEffect, useState } from 'react';
import styles from './Dashboard.module.css';
import { apiFetch } from '../utils/authUtils';

const quickAccess = [
  {
    label: 'Categorías',
    icon: 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/icons/tags.svg',
    color: '#6610f2',
    view: 'categories',
  },
  {
    label: 'Subcategorías',
    icon: 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/icons/list-ul.svg',
    color: '#fd7e14',
    view: 'subcategories',
  },
  {
    label: 'Productos',
    icon: 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/icons/box-seam.svg',
    color: '#0d6efd',
    view: 'products',
  },
  {
    label: 'Usuarios',
    icon: 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/icons/people-fill.svg',
    color: '#20c997',
    view: 'users',
  },
];

export default function DashboardMenu({ view, setView, user, onLogout, children }) {
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [errorStats, setErrorStats] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      setLoadingStats(true);
      setErrorStats(null);
      try {
        const data = await apiFetch('http://localhost:3000/api/statistics', { method: 'GET' });
        setStats(data);
      } catch (err) {
        setErrorStats('No se pudieron cargar las estadísticas');
      } finally {
        setLoadingStats(false);
      }
    }
    fetchStats();
  }, []);

  return (
    <div className={styles['dashboard-layout']}>
      <aside className={styles['dashboard-sidebar']}>
        <div className={styles['sidebar-title']}>Menú</div>
  <button className={styles['sidebar-link'] + (view === 'dashboard' ? ' active' : '')} onClick={() => setView('dashboard')}>Dashboard</button>
  <button className={styles['sidebar-link'] + (view === 'categories' ? ' active' : '')} onClick={() => setView('categories')}>Categorías</button>
  <button className={styles['sidebar-link'] + (view === 'subcategories' ? ' active' : '')} onClick={() => setView('subcategories')}>Subcategorías</button>
  <button className={styles['sidebar-link'] + (view === 'products' ? ' active' : '')} onClick={() => setView('products')}>Productos</button>
  <button className={styles['sidebar-link'] + (view === 'users' ? ' active' : '')} onClick={() => setView('users')}>Usuarios</button>
        <div style={{flex: 1}}></div>
        <div className="mt-4 text-center" style={{fontSize: '1.08rem', color:'#fff', fontWeight:600, letterSpacing:0.2}}>
          <span style={{display:'block', fontSize:'1.15rem', marginBottom:2}}>👤 {user?.username || 'Usuario'}</span>
          <button className="btn btn-danger btn-sm mt-2" onClick={onLogout}>Salir</button>
        </div>
      </aside>
      <main className={styles['dashboard-content']}>
        {view === 'dashboard' && (
          <>
            <div className="d-flex flex-column align-items-center" style={{marginTop:'2.5rem', marginBottom:'2.5rem'}}>
              <h2 style={{fontWeight:700, color:'#2c3e50', marginBottom:10, fontSize:'2.1rem'}}>Bienvenido al Panel de Administración</h2>
              <div style={{fontSize:'1.18rem', color:'#2c3e50', fontWeight:600, marginBottom:24}}>
                Usuario actual: <span style={{color:'#007bff'}}>{user?.username || 'Usuario'}</span>
              </div>
            </div>
            <div className={styles['quick-access']} style={{justifyContent:'center', gap:'2.5rem', marginBottom:'2.5rem'}}>
              {quickAccess.map(q => (
                <button
                  key={q.view}
                  className={styles['quick-btn']}
                  onClick={() => setView(q.view)}
                >
                  <span style={{
                    display:'inline-flex',alignItems:'center',justifyContent:'center',
                    background:q.color+'22',borderRadius:'50%',padding:18, marginBottom:10
                  }}>
                    <img src={q.icon} alt={q.label} style={{
                      width:48, height:48,
                      filter:`invert(1) sepia(1) saturate(5) hue-rotate(${q.color === '#0d6efd' ? 200 : q.color === '#6610f2' ? 270 : q.color === '#fd7e14' ? 20 : q.color === '#20c997' ? 140 : 50}deg) brightness(1.1)`,
                      color:q.color
                    }} />
                  </span>
                  <div style={{fontSize:'1.18rem', fontWeight:500, marginTop: '0.5rem'}}>{q.label}</div>
                </button>
              ))}
            </div>
            {/* Estadísticas en la parte inferior */}
            <div style={{width:'100%', marginTop:'3rem', display:'flex', justifyContent:'center'}}>
              <div style={{display:'flex', gap:'2rem', flexWrap:'wrap', justifyContent:'center', width:'100%'}}>
                {loadingStats ? (
                  <div style={{background:'#fffbe6', borderRadius:16, boxShadow:'0 2px 12px rgba(0,0,0,0.07)', padding:'2rem 3rem', minWidth:220, minHeight:120, display:'flex', flexDirection:'column', alignItems:'center'}}>
                    <div style={{fontWeight:700, fontSize:'1.2rem', color:'#856404'}}>Estadísticas</div>
                    <div style={{fontSize:'1.05rem', color:'#856404', marginTop:6}}>Cargando estadísticas...</div>
                  </div>
                ) : errorStats ? (
                  <div style={{background:'#fffbe6', borderRadius:16, boxShadow:'0 2px 12px rgba(0,0,0,0.07)', padding:'2rem 3rem', minWidth:220, minHeight:120, display:'flex', flexDirection:'column', alignItems:'center'}}>
                    <div style={{fontWeight:700, fontSize:'1.2rem', color:'#856404'}}>Estadísticas</div>
                    <div style={{fontSize:'1.05rem', color:'#dc3545', marginTop:6}}>{errorStats}</div>
                  </div>
                ) : stats ? (
                  <>
                    <div style={{background:'#e3f2fd', borderRadius:16, boxShadow:'0 2px 12px rgba(0,0,0,0.07)', padding:'1.5rem 2.2rem', minWidth:180, minHeight:120, display:'flex', flexDirection:'column', alignItems:'center'}}>
                      <img src="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/icons/tags.svg" alt="Categorías" style={{width:36, height:36, marginBottom:8, filter:'invert(17%) sepia(97%) saturate(7492%) hue-rotate(270deg) brightness(97%) contrast(101%)'}} />
                      <div style={{fontWeight:700, fontSize:'1.1rem', color:'#6610f2'}}>Categorías</div>
                      <div style={{fontSize:'2rem', fontWeight:700, color:'#6610f2', marginTop:4}}>{stats.totalCategories}</div>
                    </div>
                    <div style={{background:'#fff3e0', borderRadius:16, boxShadow:'0 2px 12px rgba(0,0,0,0.07)', padding:'1.5rem 2.2rem', minWidth:180, minHeight:120, display:'flex', flexDirection:'column', alignItems:'center'}}>
                      <img src="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/icons/list-ul.svg" alt="Subcategorías" style={{width:36, height:36, marginBottom:8, filter:'invert(63%) sepia(97%) saturate(7492%) hue-rotate(20deg) brightness(97%) contrast(101%)'}} />
                      <div style={{fontWeight:700, fontSize:'1.1rem', color:'#fd7e14'}}>Subcategorías</div>
                      <div style={{fontSize:'2rem', fontWeight:700, color:'#fd7e14', marginTop:4}}>{stats.totalSubcategories}</div>
                    </div>
                    <div style={{background:'#e3f2fd', borderRadius:16, boxShadow:'0 2px 12px rgba(0,0,0,0.07)', padding:'1.5rem 2.2rem', minWidth:180, minHeight:120, display:'flex', flexDirection:'column', alignItems:'center'}}>
                      <img src="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/icons/box-seam.svg" alt="Productos" style={{width:36, height:36, marginBottom:8, filter:'invert(24%) sepia(98%) saturate(7492%) hue-rotate(202deg) brightness(97%) contrast(101%)'}} />
                      <div style={{fontWeight:700, fontSize:'1.1rem', color:'#0d6efd'}}>Productos</div>
                      <div style={{fontSize:'2rem', fontWeight:700, color:'#0d6efd', marginTop:4}}>{stats.totalProducts}</div>
                    </div>
                    <div style={{background:'#e6fcf5', borderRadius:16, boxShadow:'0 2px 12px rgba(0,0,0,0.07)', padding:'1.5rem 2.2rem', minWidth:180, minHeight:120, display:'flex', flexDirection:'column', alignItems:'center'}}>
                      <img src="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/icons/people-fill.svg" alt="Usuarios" style={{width:36, height:36, marginBottom:8, filter:'invert(62%) sepia(97%) saturate(7492%) hue-rotate(140deg) brightness(97%) contrast(101%)'}} />
                      <div style={{fontWeight:700, fontSize:'1.1rem', color:'#20c997'}}>Usuarios</div>
                      <div style={{fontSize:'2rem', fontWeight:700, color:'#20c997', marginTop:4}}>{stats.totalUsers}</div>
                    </div>
                  </>
                ) : null}
              </div>
            </div>
          </>
        )}
        {/* Aquí se renderiza el contenido dinámico */}
        <div style={{width: '100%'}}>
          {view !== 'dashboard' && (
            <div style={{margin:'2rem 0 1.5rem 0', textAlign:'left'}}>
              <button className="btn btn-outline-primary" onClick={() => setView('dashboard')}>
                ← Volver al Dashboard
              </button>
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
