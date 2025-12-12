import React, { useState, useEffect } from 'react';
import { repairService, companyService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Toast';
import './Repairs.css';

const UserRepairs = () => {
  const { user } = useAuth();
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { toasts, showSuccess, showError, removeToast } = useToast();
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    is_urgent: false,
    company_id: user?.company_id || '',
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
    // Osveži svakih 30 sekundi da korisnik vidi ažurirani status
    const interval = setInterval(loadRepairs, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadRepairs = async () => {
    try {
      const response = await repairService.getAll();
      setRepairs(response.data);
    } catch (error) {
      console.error('Error loading repairs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!user?.company_id) {
        showError('Niste povezani sa kompanijom. Kontaktirajte administratora.');
        return;
      }
      await repairService.create({
        ...formData,
        company_id: user.company_id,
      });
      setShowModal(false);
      setFormData({ title: '', category: '', description: '', is_urgent: false, company_id: user?.company_id || '' });
      loadRepairs();
      showSuccess('Kvar je uspešno prijavljen!');
    } catch (error) {
      console.error('Error creating repair:', error);
      showError('Greška pri prijavi kvara: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="repairs">
      <div className="header">
        <h1>Moje Popravke</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">Prijavi kvar</button>
      </div>

      {showModal && (
        <div className="modal">
          <div className="modal-content repair-form" style={{ maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '2px solid #e0e0e0' }}>
              <h2 style={{ margin: 0, color: '#2c3e50' }}>Prijava kvara</h2>
              <button 
                onClick={() => setShowModal(false)} 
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
            <form onSubmit={handleSubmit}>
              {user?.company && (
                <div style={{ 
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
                  color: 'white',
                  padding: '1rem 1.25rem', 
                  borderRadius: '8px',
                  marginBottom: '1.5rem',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}>
                  <div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.25rem' }}>Kompanija</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{user.company.name}</div>
                </div>
              )}

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                  Kategorija problema <span style={{ color: '#e74c3c' }}>*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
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
                  Naslov kvara <span style={{ color: '#e74c3c' }}>*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Npr. Ne radi printer, Problem sa internetom, Kvar na video nadzoru..."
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
                  onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                />
                <small style={{ display: 'block', color: '#7f8c8d', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  Kratak naslov koji jasno opisuje problem
                </small>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                  Detaljan opis problema <span style={{ color: '#e74c3c' }}>*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Opisite detaljno problem koji ste primetili...&#10;&#10;Primer:&#10;- Kada se javlja problem?&#10;- Koje su simptome?&#10;- Da li je problem konstantan ili povremen?&#10;- Da li ste pokušali nešto da rešite?"
                  required
                  rows="8"
                  style={{ 
                    resize: 'vertical',
                    width: '100%',
                    padding: '0.875rem',
                    border: '2px solid #e0e0e0',
                    borderRadius: '6px',
                    fontSize: '1rem',
                    fontFamily: 'inherit',
                    lineHeight: '1.5',
                    transition: 'border-color 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3498db'}
                  onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                />
                <small style={{ display: 'block', color: '#7f8c8d', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  Što detaljniji opis, brže ćemo moći da rešimo problem
                </small>
              </div>

              <div style={{ 
                marginBottom: '1.5rem',
                padding: '1rem',
                background: formData.is_urgent ? '#fff3cd' : '#f8f9fa',
                border: `2px solid ${formData.is_urgent ? '#ffc107' : '#e0e0e0'}`,
                borderRadius: '6px',
                transition: 'all 0.3s'
              }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', margin: 0 }}>
                  <input
                    type="checkbox"
                    checked={formData.is_urgent}
                    onChange={(e) => setFormData({ ...formData, is_urgent: e.target.checked })}
                    style={{ 
                      width: '22px', 
                      height: '22px', 
                      cursor: 'pointer',
                      accentColor: '#ffc107'
                    }}
                  />
                  <div>
                    <span style={{ fontSize: '1.1rem', fontWeight: '600', color: formData.is_urgent ? '#856404' : '#2c3e50' }}>
                      Hitno - zahteva hitnu intervenciju
                    </span>
                    {formData.is_urgent && (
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
                  Prijavi kvar
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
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

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Kategorija</th>
              <th>Naslov</th>
              <th>Opis</th>
              <th>Status</th>
              <th>Hitno</th>
              <th>Datum prijave</th>
              <th>Datum popravke</th>
            </tr>
          </thead>
          <tbody>
            {repairs.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                  Nema prijavljenih kvarova
                </td>
              </tr>
            ) : (
              repairs.map((repair) => {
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
                    <td><strong>{repair.title || 'Bez naslova'}</strong></td>
                    <td>{repair.description}</td>
                  <td>
                    <span style={{
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.9rem',
                      backgroundColor: repair.status === 'zavrseno' ? '#2ecc71' : 
                                      repair.status === 'u_radu' ? '#f39c12' : '#3498db',
                      color: 'white'
                    }}>
                      {repair.status === 'novo' ? 'Novo' : repair.status === 'u_radu' ? 'U radu' : 'Završeno'}
                    </span>
                  </td>
                  <td>
                    {repair.is_urgent ? (
                      <span style={{ color: 'red', fontWeight: 'bold' }}>Hitno</span>
                    ) : (
                      <span style={{ color: '#666' }}>Ne</span>
                    )}
                  </td>
                  <td style={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                    {new Date(repair.created_at).toLocaleString('sr-RS', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td style={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                    {repair.completed_at 
                      ? new Date(repair.completed_at).toLocaleString('sr-RS', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : '-'}
                  </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default UserRepairs;

