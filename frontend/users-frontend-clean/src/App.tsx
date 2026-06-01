import { useState, useEffect, useCallback } from 'react'
import type { User, UserFormData } from './types'
import { api } from './api'
import './App.css'

type View = 'detail' | 'edit' | 'create'

interface Toast { id: number; message: string; type: 'success' | 'error' }

function App() {
  const [users, setUsers] = useState<User[]>([])
  const [selected, setSelected] = useState<User | null>(null)
  const [view, setView] = useState<View>('detail')
  const [loading, setLoading] = useState(true)
  const [loadingAction, setLoadingAction] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [form, setForm] = useState<UserFormData>({ name: '', phone: '' })

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000)
  }

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.getAll()
      setUsers(data)
    } catch {
      setError('No se pudo conectar al servidor. ¿Está corriendo en localhost:3000?')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadUsers() }, [loadUsers])

  const selectUser = (user: User) => {
    setSelected(user)
    setView('detail')
  }

  const startCreate = () => {
    setSelected(null)
    setForm({ name: '', phone: '' })
    setView('create')
  }

  const startEdit = () => {
    if (!selected) return
    setForm({ name: selected.name, phone: selected.phone })
    setView('edit')
  }

  const handleCreate = async () => {
    if (!form.name.trim() || !form.phone.trim()) {
      addToast('Nombre y teléfono son requeridos', 'error')
      return
    }
    setLoadingAction(true)
    try {
      const newUser = await api.create(form)
      setUsers(prev => [...prev, newUser])
      setSelected(newUser)
      setView('detail')
      addToast(`Usuario "${newUser.name}" creado`, 'success')
    } catch (e: any) {
      addToast(e.message, 'error')
    } finally {
      setLoadingAction(false)
    }
  }

  const handleUpdate = async () => {
    if (!selected) return
    if (!form.name.trim() || !form.phone.trim()) {
      addToast('Nombre y teléfono son requeridos', 'error')
      return
    }
    setLoadingAction(true)
    try {
      const updated = await api.update(selected.id, form)
      setUsers(prev => prev.map(u => u.id === updated.id ? updated : u))
      setSelected(updated)
      setView('detail')
      addToast('Usuario actualizado', 'success')
    } catch (e: any) {
      addToast(e.message, 'error')
    } finally {
      setLoadingAction(false)
    }
  }

  const handleDelete = async () => {
    if (!selected) return
    if (!confirm(`¿Eliminar a "${selected.name}"?`)) return
    setLoadingAction(true)
    try {
      await api.delete(selected.id)
      setUsers(prev => prev.filter(u => u.id !== selected.id))
      setSelected(null)
      setView('detail')
      addToast('Usuario eliminado', 'success')
    } catch (e: any) {
      addToast(e.message, 'error')
    } finally {
      setLoadingAction(false)
    }
  }

  const formatDate = (d?: string) =>
    d ? new Date(d).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }) : '—'

  return (
    <div className="app">
      {/* HEADER */}
      <header className="header">
        <div className="header-dot" />
        <h1>USERS<span>_</span>MANAGER</h1>
        <span className="header-badge">localhost:3000</span>
      </header>

      <div className="main">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-header">
            <h2>Usuarios</h2>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className="count-badge">{users.length}</span>
              <button className="btn-new" onClick={startCreate}>+ NUEVO</button>
            </div>
          </div>

          <div className="user-list">
            {loading ? (
              <div className="loading" style={{ height: '120px' }}>
                <div className="spinner" /> Cargando...
              </div>
            ) : users.length === 0 ? (
              <p className="no-users">Sin usuarios aún</p>
            ) : (
              users.map(user => (
                <div
                  key={user.id}
                  className={`user-card ${selected?.id === user.id ? 'active' : ''}`}
                  onClick={() => selectUser(user)}
                >
                  <div className="user-card-id">#{user.id}</div>
                  <div className="user-card-name">{user.name}</div>
                  <div className="user-card-phone">{user.phone}</div>
                </div>
              ))
            )}
          </div>
        </aside>

        {/* CONTENT */}
        <main className="content">
          {/* TOOLBAR */}
          {view === 'detail' && selected && (
            <div className="content-toolbar">
              <button className="btn btn-edit" onClick={startEdit}>EDITAR</button>
              <button className="btn btn-delete" onClick={handleDelete} disabled={loadingAction}>
                {loadingAction ? '...' : 'ELIMINAR'}
              </button>
              <button className="btn btn-refresh" onClick={loadUsers}>↻ RECARGAR</button>
            </div>
          )}
          {(view === 'edit' || view === 'create') && (
            <div className="content-toolbar">
              <button
                className="btn btn-save"
                onClick={view === 'create' ? handleCreate : handleUpdate}
                disabled={loadingAction}
              >
                {loadingAction ? '...' : '✓ GUARDAR'}
              </button>
              <button className="btn btn-cancel" onClick={() => { setView('detail'); setSelected(selected) }}>
                CANCELAR
              </button>
            </div>
          )}
          {view === 'detail' && !selected && (
            <div className="content-toolbar">
              <button className="btn btn-refresh" onClick={loadUsers} style={{ marginLeft: 0 }}>↻ RECARGAR</button>
            </div>
          )}

          {/* BODY */}
          <div className="content-body">
            {error && <div className="error-banner">⚠ {error}</div>}

            {/* EMPTY */}
            {!selected && view === 'detail' && !error && (
              <div className="empty-state">
                <div className="empty-icon">◈</div>
                <p>SELECCIONA UN USUARIO</p>
                <p style={{ fontSize: '0.7rem' }}>O crea uno nuevo</p>
              </div>
            )}

            {/* DETAIL */}
            {selected && view === 'detail' && (
              <>
                <div className="detail-id">#{selected.id}</div>
                <div className="detail-grid">
                  <div className="detail-field">
                    <div className="detail-label">Nombre</div>
                    <div className="detail-value">{selected.name}</div>
                  </div>
                  <div className="detail-field">
                    <div className="detail-label">Teléfono</div>
                    <div className="detail-value mono">{selected.phone}</div>
                  </div>
                  <div className="detail-field">
                    <div className="detail-label">Creado</div>
                    <div className="detail-value mono" style={{ fontSize: '0.8rem' }}>
                      {formatDate(selected.created_at)}
                    </div>
                  </div>
                  <div className="detail-field">
                    <div className="detail-label">Actualizado</div>
                    <div className="detail-value mono" style={{ fontSize: '0.8rem' }}>
                      {formatDate(selected.updated_at)}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* FORM CREATE / EDIT */}
            {(view === 'create' || view === 'edit') && (
              <div className="form">
                <div className="form-title">
                  {view === 'create' ? '+ NUEVO USUARIO' : `EDITAR USUARIO #${selected?.id}`}
                </div>
                <div className="form-group">
                  <label className="form-label">Nombre</label>
                  <input
                    className="form-input"
                    placeholder="ej. Juan Pérez"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Teléfono</label>
                  <input
                    className="form-input"
                    placeholder="ej. 3001234567"
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  />
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* TOASTS */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>{t.message}</div>
        ))}
      </div>
    </div>
  )
}

export default App
