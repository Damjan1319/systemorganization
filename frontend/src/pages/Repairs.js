import React, { useState, useEffect } from 'react';
import { repairService } from '../services/api';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Toast';
import './Repairs.css';

const Repairs = () => {
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [editingRepair, setEditingRepair] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [viewingRepair, setViewingRepair] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const { toasts, showSuccess, showError, removeToast } = useToast();
  const [editFormData, setEditFormData] = useState({
    title: '',
    category: '',
    description: '',
    status: '',
    price: '',
    is_urgent: false,
    completed_at: '',
  });

  const categories = [
    { value: 'racunari', label: 'Računari' },
    { value: 'video_nadzor', label: 'Video nadzor' },
    { value: 'mreze', label: 'Mreže' },
    { value: 'elektrika', label: 'Elektrika' },
    { value: 'ostalo', label: 'Ostalo' },
  ];

  useEffect(() => {
    loadRepairs();
  }, [filter, dateFrom, dateTo]);

  const loadRepairs = async () => {
    try {
      const params = {};
      if (filter) params.status = filter;
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;
      const response = await repairService.getAll(params);
      setRepairs(response.data);
    } catch (error) {
      console.error('Error loading repairs:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('sr-RS', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await repairService.update(id, { status });
      console.log('Status updated:', response.data);
      await loadRepairs();
      showSuccess('Status je uspešno ažuriran!');
    } catch (error) {
      console.error('Error updating repair:', error);
      showError('Greška pri ažuriranju statusa: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEdit = (repair) => {
    setEditingRepair(repair);
    // Konvertuj cenu u string bez formatiranja
    const priceValue = repair.price ? parseFloat(repair.price).toString() : '0';
    // Formatiraj completed_at za input type="datetime-local"
    const completedAt = repair.completed_at 
      ? new Date(repair.completed_at).toISOString().slice(0, 16)
      : '';
    setEditFormData({
      title: repair.title || '',
      category: repair.category || '',
      description: repair.description || '',
      status: repair.status || 'novo',
      price: priceValue,
      is_urgent: repair.is_urgent || false,
      completed_at: completedAt,
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      // Konvertuj cenu u broj pre slanja - koristi Number umesto parseFloat za tačnost
      const priceValue = editFormData.price ? Number(editFormData.price) : 0;
      const submitData = {
        ...editFormData,
        price: priceValue,
      };
      // Ako je status zavrseno i nije postavljen completed_at, postavi trenutni datum
      if (submitData.status === 'zavrseno' && !submitData.completed_at) {
        submitData.completed_at = new Date().toISOString();
      }
      // Ako status nije zavrseno, obriši completed_at
      if (submitData.status !== 'zavrseno') {
        submitData.completed_at = null;
      }
      await repairService.update(editingRepair.id, submitData);
      setShowEditModal(false);
      setEditingRepair(null);
      loadRepairs();
      showSuccess('Popravka je uspešno ažurirana!');
    } catch (error) {
      console.error('Error updating repair:', error);
      showError('Greška pri ažuriranju popravke: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="repairs">
      <h1>Popravke</h1>
      <div className="filters">
        <button onClick={() => setFilter('')} className={filter === '' ? 'active' : ''}>Sve</button>
        <button onClick={() => setFilter('novo')} className={filter === 'novo' ? 'active' : ''}>Novo</button>
        <button onClick={() => setFilter('u_radu')} className={filter === 'u_radu' ? 'active' : ''}>U radu</button>
        <button onClick={() => setFilter('zavrseno')} className={filter === 'zavrseno' ? 'active' : ''}>Završeno</button>
      </div>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '1rem', 
        marginBottom: '1.5rem',
        padding: '1rem',
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', fontSize: '0.9rem' }}>
            Datum prijave od:
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '0.9rem'
            }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', fontSize: '0.9rem' }}>
            Datum prijave do:
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '0.9rem'
            }}
          />
        </div>
        {(dateFrom || dateTo) && (
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              onClick={() => { setDateFrom(''); setDateTo(''); }}
              style={{
                padding: '0.5rem 1rem',
                background: '#e74c3c',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              Obriši filter
            </button>
          </div>
        )}
      </div>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th style={{ width: '80px' }}>Kat.</th>
              <th style={{ width: '150px' }}>Naslov</th>
              <th style={{ width: '60px', textAlign: 'center' }}>Detalji</th>
              <th style={{ width: '100px' }}>Kompanija</th>
              <th style={{ width: '100px' }}>Korisnik</th>
              <th style={{ width: '110px' }}>Datum prijave</th>
              <th style={{ width: '110px' }}>Datum popravke</th>
              <th style={{ width: '100px' }}>Status</th>
              <th style={{ width: '60px', textAlign: 'center' }}>Hitno</th>
              <th style={{ width: '90px', textAlign: 'right' }}>Cena</th>
              <th style={{ width: '100px' }}>Akcije</th>
            </tr>
          </thead>
          <tbody>
            {repairs.map((repair) => {
              const categoryLabel = categories.find(c => c.value === repair.category)?.label || repair.category || 'N/A';
              return (
                <tr key={repair.id}>
                  <td>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.85rem',
                      backgroundColor: '#e3f2fd',
                      color: '#1976d2',
                      fontWeight: '500'
                    }}>
                      {categoryLabel}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.85rem' }}><strong>{repair.title || 'Bez naslova'}</strong></td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      onClick={() => {
                        setViewingRepair(repair);
                        setShowViewModal(true);
                      }}
                      style={{
                        padding: '0.25rem 0.5rem',
                        background: '#3498db',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                        fontWeight: '500'
                      }}
                      title="Prikaži detalje"
                    >
                      👁️
                    </button>
                  </td>
                <td style={{ fontSize: '0.85rem' }}>{repair.company?.name}</td>
                <td style={{ fontSize: '0.85rem' }}>{repair.user?.name}</td>
                <td style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                  {new Date(repair.created_at).toLocaleDateString('sr-RS', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  })}
                  <br />
                  <span style={{ color: '#666', fontSize: '0.75rem' }}>
                    {new Date(repair.created_at).toLocaleTimeString('sr-RS', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </td>
                <td style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                  {repair.completed_at ? (
                    <>
                      {new Date(repair.completed_at).toLocaleDateString('sr-RS', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      })}
                      <br />
                      <span style={{ color: '#666', fontSize: '0.75rem' }}>
                        {new Date(repair.completed_at).toLocaleTimeString('sr-RS', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </>
                  ) : '-'}
                </td>
                  <td>
                    <select
                      value={repair.status}
                      onChange={(e) => updateStatus(repair.id, e.target.value)}
                      style={{
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.85rem',
                        border: '1px solid #ddd',
                        backgroundColor: repair.status === 'zavrseno' ? '#2ecc71' : 
                                        repair.status === 'u_radu' ? '#f39c12' : '#3498db',
                        color: 'white',
                        cursor: 'pointer',
                        fontWeight: '500',
                        width: '100%'
                      }}
                    >
                      <option value="novo" style={{ backgroundColor: '#3498db' }}>Novo</option>
                      <option value="u_radu" style={{ backgroundColor: '#f39c12' }}>U radu</option>
                      <option value="zavrseno" style={{ backgroundColor: '#2ecc71' }}>Završeno</option>
                    </select>
                  </td>
                <td style={{ textAlign: 'center' }}>
                  {repair.is_urgent ? (
                    <span style={{ color: 'red', fontWeight: 'bold', fontSize: '0.85rem' }}>Hitno</span>
                  ) : (
                    <span style={{ color: '#666', fontSize: '0.85rem' }}>-</span>
                  )}
                </td>
                <td style={{ textAlign: 'right', fontWeight: '500', fontSize: '0.85rem' }}>
                  {parseFloat(repair.price || 0).toLocaleString('sr-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} RSD
                </td>
                <td>
                  <button 
                    onClick={() => handleEdit(repair)} 
                    className="btn-edit" 
                    style={{ 
                      padding: '0.4rem 0.8rem', 
                      fontSize: '0.85rem',
                      width: '100%'
                    }}
                  >
                    Izmeni
                  </button>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showEditModal && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '2px solid #e0e0e0' }}>
              <h2 style={{ margin: 0, color: '#2c3e50' }}>Izmeni popravku</h2>
              <button 
                onClick={() => { setShowEditModal(false); setEditingRepair(null); }} 
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  fontSize: '1.5rem', 
                  cursor: 'pointer', 
                  color: '#999',
                  padding: '0.25rem 0.5rem'
                }}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                  Kategorija
                </label>
                <select
                  value={editFormData.category}
                  onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                  style={{ 
                    width: '100%', 
                    padding: '0.875rem', 
                    border: '2px solid #e0e0e0', 
                    borderRadius: '6px', 
                    fontSize: '1rem',
                    backgroundColor: '#fff',
                    transition: 'border-color 0.3s',
                    cursor: 'pointer'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3498db'}
                  onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                >
                  <option value="">-- Izaberite kategoriju --</option>
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                  Naslov
                </label>
                <input
                  type="text"
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  placeholder="Npr. Ne radi printer, Problem sa internetom..."
                  style={{
                    width: '100%',
                    padding: '0.875rem',
                    border: '2px solid #e0e0e0',
                    borderRadius: '6px',
                    fontSize: '1rem',
                    transition: 'border-color 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3498db'}
                  onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                  Opis <span style={{ color: '#e74c3c' }}>*</span>
                </label>
                <textarea
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  rows="6"
                  required
                  style={{
                    width: '100%',
                    padding: '0.875rem',
                    border: '2px solid #e0e0e0',
                    borderRadius: '6px',
                    fontSize: '1rem',
                    fontFamily: 'inherit',
                    lineHeight: '1.5',
                    transition: 'border-color 0.3s',
                    resize: 'vertical'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3498db'}
                  onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                    Status <span style={{ color: '#e74c3c' }}>*</span>
                  </label>
                  <select
                    value={editFormData.status}
                    onChange={(e) => {
                      const newStatus = e.target.value;
                      setEditFormData({ 
                        ...editFormData, 
                        status: newStatus,
                        // Automatski postavi completed_at ako se status promeni na zavrseno
                        completed_at: newStatus === 'zavrseno' && !editFormData.completed_at 
                          ? new Date().toISOString().slice(0, 16)
                          : newStatus !== 'zavrseno' 
                            ? ''
                            : editFormData.completed_at
                      });
                    }}
                    required
                    style={{
                      width: '100%',
                      padding: '0.875rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '6px',
                      fontSize: '1rem',
                      backgroundColor: '#fff',
                      transition: 'border-color 0.3s',
                      cursor: 'pointer'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3498db'}
                    onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                  >
                    <option value="novo">Novo</option>
                    <option value="u_radu">U radu</option>
                    <option value="zavrseno">Završeno</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                    Cena (RSD) <span style={{ color: '#e74c3c' }}>*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editFormData.price}
                    onChange={(e) => {
                      const value = e.target.value;
                      // Dozvoli samo brojeve i decimalnu tačku
                      if (value === '' || /^\d*\.?\d*$/.test(value)) {
                        setEditFormData({ ...editFormData, price: value });
                      }
                    }}
                    placeholder="0.00"
                    required
                    style={{
                      width: '100%',
                      padding: '0.875rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '6px',
                      fontSize: '1rem',
                      transition: 'border-color 0.3s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3498db'}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e0e0e0';
                      // Osiguraj da se vrednost čuva tačno kako je uneta
                      const numValue = parseFloat(e.target.value);
                      if (!isNaN(numValue)) {
                        setEditFormData({ ...editFormData, price: numValue.toString() });
                      }
                    }}
                  />
                </div>
              </div>

              {editFormData.status === 'zavrseno' && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                    Datum i vreme popravke
                  </label>
                  <input
                    type="datetime-local"
                    value={editFormData.completed_at}
                    onChange={(e) => setEditFormData({ ...editFormData, completed_at: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.875rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '6px',
                      fontSize: '1rem',
                      transition: 'border-color 0.3s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3498db'}
                    onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                  />
                  <small style={{ display: 'block', color: '#7f8c8d', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                    Ako ostavite prazno, biće postavljen trenutni datum i vreme
                  </small>
                </div>
              )}

              <div style={{ 
                marginBottom: '1.5rem',
                padding: '1rem',
                background: editFormData.is_urgent ? '#fff3cd' : '#f8f9fa',
                border: `2px solid ${editFormData.is_urgent ? '#ffc107' : '#e0e0e0'}`,
                borderRadius: '6px',
                transition: 'all 0.3s'
              }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', margin: 0 }}>
                  <input
                    type="checkbox"
                    checked={editFormData.is_urgent}
                    onChange={(e) => setEditFormData({ ...editFormData, is_urgent: e.target.checked })}
                    style={{ 
                      width: '22px', 
                      height: '22px', 
                      cursor: 'pointer',
                      accentColor: '#ffc107'
                    }}
                  />
                  <div>
                    <span style={{ fontSize: '1.1rem', fontWeight: '600', color: editFormData.is_urgent ? '#856404' : '#2c3e50' }}>
                      Hitno - zahteva hitnu intervenciju
                    </span>
                    {editFormData.is_urgent && (
                      <div style={{ fontSize: '0.85rem', color: '#856404', marginTop: '0.25rem' }}>
                        Ovaj kvar će biti prioritetno obrađen
                      </div>
                    )}
                  </div>
                </label>
              </div>

              <div style={{ 
                display: 'flex', 
                gap: '1rem', 
                marginTop: '2rem',
                paddingTop: '1.5rem',
                borderTop: '2px solid #e0e0e0'
              }}>
                <button 
                  type="submit" 
                  className="btn-primary"
                  style={{
                    flex: 1,
                    padding: '0.875rem 1.5rem',
                    fontSize: '1rem',
                    fontWeight: '600',
                    boxShadow: '0 2px 8px rgba(52, 152, 219, 0.3)'
                  }}
                >
                  Sačuvaj izmene
                </button>
                <button 
                  type="button" 
                  onClick={() => { setShowEditModal(false); setEditingRepair(null); }} 
                  className="btn-secondary"
                  style={{
                    padding: '0.875rem 1.5rem',
                    fontSize: '1rem',
                    fontWeight: '500'
                  }}
                >
                  Otkaži
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showViewModal && viewingRepair && (
        <div className="modal" onClick={(e) => {
          if (e.target.className === 'modal') {
            setShowViewModal(false);
            setViewingRepair(null);
          }
        }}>
          <div className="modal-content" style={{ 
            maxWidth: '700px', 
            maxHeight: '90vh',
            overflowY: 'auto',
            margin: '2rem auto'
          }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: '1.5rem', 
              paddingBottom: '1rem', 
              borderBottom: '2px solid #e0e0e0',
              position: 'sticky',
              top: 0,
              background: 'white',
              zIndex: 10,
              paddingTop: 0
            }}>
              <h2 style={{ margin: 0, color: '#2c3e50', fontSize: '1.5rem' }}>Detalji popravke</h2>
              <button 
                onClick={() => { setShowViewModal(false); setViewingRepair(null); }} 
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  fontSize: '1.8rem', 
                  cursor: 'pointer', 
                  color: '#999',
                  padding: '0.25rem 0.5rem',
                  lineHeight: 1
                }}
              >
                ×
              </button>
            </div>
            
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              <div style={{ 
                padding: '1rem', 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '8px',
                color: 'white'
              }}>
                <div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>Naslov</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                  {viewingRepair.title || 'Bez naslova'}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ 
                  padding: '1rem', 
                  background: '#f8f9fa', 
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0'
                }}>
                  <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>Kategorija</div>
                  <div style={{ fontSize: '1rem', color: '#2c3e50', fontWeight: '600' }}>
                    {categories.find(c => c.value === viewingRepair.category)?.label || viewingRepair.category || 'N/A'}
                  </div>
                </div>
                <div style={{ 
                  padding: '1rem', 
                  background: '#f8f9fa', 
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0'
                }}>
                  <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>Status</div>
                  <div style={{ 
                    fontSize: '1rem', 
                    fontWeight: '600',
                    color: viewingRepair.status === 'zavrseno' ? '#2ecc71' : 
                           viewingRepair.status === 'u_radu' ? '#f39c12' : '#3498db'
                  }}>
                    {viewingRepair.status === 'novo' ? 'Novo' : viewingRepair.status === 'u_radu' ? 'U radu' : 'Završeno'}
                  </div>
                </div>
              </div>

              <div style={{ 
                padding: '1rem', 
                background: '#f8f9fa', 
                borderRadius: '6px',
                border: '1px solid #e0e0e0'
              }}>
                <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.75rem', fontWeight: '500' }}>Opis problema</div>
                <div style={{ 
                  fontSize: '0.95rem', 
                  color: '#2c3e50', 
                  lineHeight: '1.6',
                  whiteSpace: 'pre-wrap', 
                  wordBreak: 'break-word'
                }}>
                  {viewingRepair.description}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ 
                  padding: '1rem', 
                  background: '#f8f9fa', 
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0'
                }}>
                  <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>Kompanija</div>
                  <div style={{ fontSize: '1rem', color: '#2c3e50', fontWeight: '600' }}>
                    {viewingRepair.company?.name}
                  </div>
                </div>
                <div style={{ 
                  padding: '1rem', 
                  background: '#f8f9fa', 
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0'
                }}>
                  <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>Korisnik</div>
                  <div style={{ fontSize: '1rem', color: '#2c3e50', fontWeight: '600' }}>
                    {viewingRepair.user?.name}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ 
                  padding: '1rem', 
                  background: '#f8f9fa', 
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0'
                }}>
                  <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>Datum prijave</div>
                  <div style={{ fontSize: '0.95rem', color: '#2c3e50', fontWeight: '600' }}>
                    {formatDateTime(viewingRepair.created_at)}
                  </div>
                </div>
                <div style={{ 
                  padding: '1rem', 
                  background: '#f8f9fa', 
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0'
                }}>
                  <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>Datum popravke</div>
                  <div style={{ fontSize: '0.95rem', color: '#2c3e50', fontWeight: '600' }}>
                    {viewingRepair.completed_at ? formatDateTime(viewingRepair.completed_at) : '-'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div style={{ 
                  padding: '1rem', 
                  background: '#f8f9fa', 
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0'
                }}>
                  <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>Hitno</div>
                  <div style={{ 
                    fontSize: '1rem', 
                    fontWeight: '600',
                    color: viewingRepair.is_urgent ? '#e74c3c' : '#666'
                  }}>
                    {viewingRepair.is_urgent ? 'Da' : 'Ne'}
                  </div>
                </div>
                <div style={{ 
                  padding: '1rem', 
                  background: '#f8f9fa', 
                  borderRadius: '6px',
                  border: '1px solid #e0e0e0',
                  gridColumn: 'span 2'
                }}>
                  <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>Cena</div>
                  <div style={{ fontSize: '1.2rem', color: '#2c3e50', fontWeight: 'bold' }}>
                    {parseFloat(viewingRepair.price || 0).toLocaleString('sr-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} RSD
                  </div>
                </div>
              </div>
            </div>

            <div style={{ 
              display: 'flex', 
              gap: '1rem', 
              marginTop: '2rem',
              paddingTop: '1.5rem',
              borderTop: '2px solid #e0e0e0',
              position: 'sticky',
              bottom: 0,
              background: 'white',
              zIndex: 10
            }}>
              <button 
                type="button" 
                onClick={() => {
                  setShowViewModal(false);
                  setViewingRepair(null);
                  handleEdit(viewingRepair);
                }} 
                className="btn-primary"
                style={{
                  flex: 1,
                  padding: '0.875rem 1.5rem',
                  fontSize: '1rem',
                  fontWeight: '600'
                }}
              >
                Izmeni popravku
              </button>
              <button 
                type="button" 
                onClick={() => { setShowViewModal(false); setViewingRepair(null); }} 
                className="btn-secondary"
                style={{
                  padding: '0.875rem 1.5rem',
                  fontSize: '1rem',
                  fontWeight: '500'
                }}
              >
                Zatvori
              </button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default Repairs;

