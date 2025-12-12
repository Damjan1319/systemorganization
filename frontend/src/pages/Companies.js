import React, { useState, useEffect } from 'react';
import { companyService } from '../services/api';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Toast';
import './Companies.css';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const { toasts, showSuccess, showError, removeToast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    street: '',
    number: '',
    budget: '',
    call_count: 0,
    is_active: true,
    company_password: '',
  });

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    try {
      const response = await companyService.getAll();
      setCompanies(response.data);
    } catch (error) {
      console.error('Error loading companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCompany) {
        await companyService.update(editingCompany.id, formData);
        setEditingCompany(null);
        showSuccess('Kompanija je uspešno ažurirana!');
      } else {
        await companyService.create(formData);
        showSuccess('Kompanija je uspešno kreirana!');
      }
      setShowModal(false);
      setFormData({ name: '', street: '', number: '', budget: '', call_count: 0, is_active: true, company_password: '' });
      loadCompanies();
    } catch (error) {
      console.error('Error saving company:', error);
      showError('Greška pri čuvanju kompanije: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEdit = (company) => {
    setEditingCompany(company);
    setFormData({
      name: company.name,
      street: company.street,
      number: company.number,
      budget: company.budget,
      call_count: company.call_count || 0,
      is_active: company.is_active,
      company_password: '',
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCompany(null);
    setFormData({ name: '', street: '', number: '', budget: '', call_count: 0, is_active: true, company_password: '' });
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="companies">
      <div className="header">
        <h1>Kompanije</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">Dodaj kompaniju</button>
      </div>

      {showModal && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '2px solid #e0e0e0' }}>
              <h2 style={{ margin: 0, color: '#2c3e50' }}>
                {editingCompany ? 'Izmeni kompaniju' : 'Nova kompanija'}
              </h2>
              <button 
                onClick={handleCloseModal} 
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                    Naziv kompanije <span style={{ color: '#e74c3c' }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Npr. Zgrada Centar, Firma ABC..."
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
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                    Budžet (RSD) <span style={{ color: '#e74c3c' }}>*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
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
                    onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                  Adresa
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                  <div>
                    <input
                      type="text"
                      value={formData.street}
                      onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                      placeholder="Naziv ulice"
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
                  </div>
                  <div>
                    <input
                      type="text"
                      value={formData.number}
                      onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                      placeholder="Broj"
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
                  </div>
                </div>
              </div>

              {editingCompany && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                    Broj telefonskih poziva
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.call_count}
                    onChange={(e) => setFormData({ ...formData, call_count: parseInt(e.target.value) || 0 })}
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
                    Broj poziva se automatski povećava kada korisnik prijavi kvar
                  </small>
                </div>
              )}

              {!editingCompany && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                    Šifra za nalog kompanije
                  </label>
                  <input
                    type="password"
                    value={formData.company_password || ''}
                    onChange={(e) => setFormData({ ...formData, company_password: e.target.value })}
                    placeholder="Ostavite prazno za podrazumevanu šifru"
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
                    Ako ostavite prazno, koristiće se podrazumevana šifra: <strong>password</strong>
                  </small>
                </div>
              )}

              <div style={{ 
                marginBottom: '1.5rem',
                padding: '1rem',
                background: formData.is_active ? '#d4edda' : '#f8f9fa',
                border: `2px solid ${formData.is_active ? '#28a745' : '#e0e0e0'}`,
                borderRadius: '6px',
                transition: 'all 0.3s'
              }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', margin: 0 }}>
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    style={{ 
                      width: '22px', 
                      height: '22px', 
                      cursor: 'pointer',
                      accentColor: '#28a745'
                    }}
                  />
                  <span style={{ fontSize: '1rem', fontWeight: '500', color: formData.is_active ? '#155724' : '#6c757d' }}>
                    {formData.is_active ? 'Kompanija je aktivna' : 'Kompanija je neaktivna'}
                  </span>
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
                  {editingCompany ? 'Sačuvaj izmene' : 'Kreiraj kompaniju'}
                </button>
                <button 
                  type="button" 
                  onClick={handleCloseModal} 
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
              <th>Naziv</th>
              <th>Adresa</th>
              <th>Budžet</th>
              <th>Potrošeno</th>
              <th>Preostalo</th>
              <th>Status</th>
              <th>Broj poziva</th>
              <th>Akcije</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => {
              const totalSpent = company.repairs?.filter(r => r.status === 'zavrseno')
                .reduce((sum, r) => sum + (parseFloat(r.price) || 0), 0) || 0;
              const remaining = parseFloat(company.budget) - totalSpent;
              return (
                <tr key={company.id}>
                  <td>{company.name}</td>
                  <td>{company.street} {company.number}</td>
                  <td>{parseFloat(company.budget).toFixed(2)} RSD</td>
                  <td>{totalSpent.toFixed(2)} RSD</td>
                  <td style={{ color: remaining < 0 ? 'red' : 'green', fontWeight: 'bold' }}>
                    {remaining.toFixed(2)} RSD
                  </td>
                  <td>{company.is_active ? 'Aktivan' : 'Neaktivan'}</td>
                  <td>{company.call_count || 0}</td>
                  <td>
                    <button onClick={() => handleEdit(company)} className="btn-edit">Izmeni</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default Companies;

