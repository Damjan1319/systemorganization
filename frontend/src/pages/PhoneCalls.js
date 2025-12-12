import React, { useState, useEffect } from 'react';
import { phoneCallService, companyService } from '../services/api';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Toast';
import './PhoneCalls.css';

const PhoneCalls = () => {
  const [phoneCalls, setPhoneCalls] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCall, setEditingCall] = useState(null);
  const { toasts, showSuccess, showError, removeToast } = useToast();
  const [formData, setFormData] = useState({
    company_id: '',
    phone_number: '',
    caller_name: '',
    call_date: '',
    description: '',
    duration_seconds: '',
  });
  const [filterCompany, setFilterCompany] = useState('');

  useEffect(() => {
    loadCompanies();
    loadPhoneCalls();
  }, [filterCompany]);

  const loadCompanies = async () => {
    try {
      const response = await companyService.getAll();
      setCompanies(response.data);
    } catch (error) {
      console.error('Error loading companies:', error);
    }
  };

  const loadPhoneCalls = async () => {
    try {
      setLoading(true);
      const params = filterCompany ? { company_id: filterCompany } : {};
      const response = await phoneCallService.getAll(params);
      setPhoneCalls(response.data || []);
    } catch (error) {
      console.error('Error loading phone calls:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Greška pri učitavanju poziva';
      showError(errorMessage);
      setPhoneCalls([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Konvertuj datetime-local u format koji backend očekuje (bez timezone konverzije)
      let callDate = formData.call_date;
      if (callDate) {
        // datetime-local vraća format "YYYY-MM-DDTHH:mm"
        // Konvertujemo u ISO format ali sa lokalnim vremenom (bez timezone offset)
        const date = new Date(callDate);
        // Koristimo lokalno vreme direktno
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        callDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      }

      const submitData = {
        ...formData,
        call_date: callDate,
        duration_seconds: parseInt(formData.duration_seconds) || 0,
      };

      if (editingCall) {
        await phoneCallService.update(editingCall.id, submitData);
        showSuccess('Poziv je uspešno ažuriran!');
      } else {
        await phoneCallService.create(submitData);
        showSuccess('Poziv je uspešno dodat!');
      }

      setShowModal(false);
      setEditingCall(null);
      resetForm();
      loadPhoneCalls();
    } catch (error) {
      console.error('Error saving phone call:', error);
      showError('Greška pri čuvanju poziva: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEdit = (call) => {
    setEditingCall(call);
    // Konvertuj datum iz baze u format za datetime-local (lokalno vreme)
    let callDate = '';
    if (call.call_date) {
      const date = new Date(call.call_date);
      // Koristimo lokalno vreme bez timezone konverzije
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      callDate = `${year}-${month}-${day}T${hours}:${minutes}`;
    }
    
    setFormData({
      company_id: call.company_id.toString(),
      phone_number: call.phone_number,
      caller_name: call.caller_name,
      call_date: callDate,
      description: call.description,
      duration_seconds: call.duration_seconds.toString(),
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Da li ste sigurni da želite da obrišete ovaj poziv?')) {
      try {
        await phoneCallService.delete(id);
        showSuccess('Poziv je uspešno obrisan!');
        loadPhoneCalls();
      } catch (error) {
        console.error('Error deleting phone call:', error);
        showError('Greška pri brisanju poziva');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      company_id: '',
      phone_number: '',
      caller_name: '',
      call_date: '',
      description: '',
      duration_seconds: '',
    });
    setEditingCall(null);
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('sr-RS', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="phone-calls">
      <div className="header">
        <h1>Telefonski pozivi</h1>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">
          Dodaj poziv
        </button>
      </div>

      <div style={{ 
        marginBottom: '1.5rem',
        padding: '1rem',
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
          Filtriraj po kompaniji:
        </label>
        <select
          value={filterCompany}
          onChange={(e) => setFilterCompany(e.target.value)}
          style={{
            width: '100%',
            maxWidth: '300px',
            padding: '0.5rem',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '0.9rem'
          }}
        >
          <option value="">Sve kompanije</option>
          {companies.map(company => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Kompanija</th>
              <th>Broj</th>
              <th>Pozvao</th>
              <th>Datum i vreme</th>
              <th>Trajanje</th>
              <th>Opis</th>
              <th>Uneo</th>
              <th>Akcije</th>
            </tr>
          </thead>
          <tbody>
            {phoneCalls.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>
                  Nema unetih poziva
                </td>
              </tr>
            ) : (
              phoneCalls.map((call) => (
                <tr key={call.id}>
                  <td>{call.company?.name}</td>
                  <td style={{ fontFamily: 'monospace' }}>{call.phone_number}</td>
                  <td>{call.caller_name}</td>
                  <td style={{ fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                    {formatDateTime(call.call_date)}
                  </td>
                  <td>{formatDuration(call.duration_seconds)}</td>
                  <td style={{ 
                    maxWidth: '200px', 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }} title={call.description}>
                    {call.description}
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>{call.creator?.name}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleEdit(call)} className="btn-edit">
                        Izmeni
                      </button>
                      <button 
                        onClick={() => handleDelete(call.id)} 
                        style={{
                          padding: '0.4rem 0.8rem',
                          background: '#e74c3c',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.85rem'
                        }}
                      >
                        Obriši
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '2px solid #e0e0e0' }}>
              <h2 style={{ margin: 0, color: '#2c3e50' }}>
                {editingCall ? 'Izmeni poziv' : 'Dodaj poziv'}
              </h2>
              <button 
                onClick={() => { setShowModal(false); resetForm(); }} 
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
              <div className="form-group">
                <label>Kompanija <span style={{ color: '#e74c3c' }}>*</span></label>
                <select
                  value={formData.company_id}
                  onChange={(e) => setFormData({ ...formData, company_id: e.target.value })}
                  required
                >
                  <option value="">-- Izaberite kompaniju --</option>
                  {companies.map(company => (
                    <option key={company.id} value={company.id}>
                      {company.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Broj sa kojeg je pozvan <span style={{ color: '#e74c3c' }}>*</span></label>
                <input
                  type="text"
                  value={formData.phone_number}
                  onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                  placeholder="+381 11 123 4567"
                  required
                />
              </div>

              <div className="form-group">
                <label>Ime i prezime osobe koja je pozvala <span style={{ color: '#e74c3c' }}>*</span></label>
                <input
                  type="text"
                  value={formData.caller_name}
                  onChange={(e) => setFormData({ ...formData, caller_name: e.target.value })}
                  placeholder="Marko Marković"
                  required
                />
              </div>

              <div className="form-group">
                <label>Datum i vreme poziva <span style={{ color: '#e74c3c' }}>*</span></label>
                <input
                  type="datetime-local"
                  value={formData.call_date}
                  onChange={(e) => setFormData({ ...formData, call_date: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Opis radnje preko telefona <span style={{ color: '#e74c3c' }}>*</span></label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="4"
                  placeholder="Opis razgovora..."
                  required
                />
              </div>

              <div className="form-group">
                <label>Trajanje poziva (sekunde) <span style={{ color: '#e74c3c' }}>*</span></label>
                <input
                  type="number"
                  value={formData.duration_seconds}
                  onChange={(e) => setFormData({ ...formData, duration_seconds: e.target.value })}
                  placeholder="120"
                  min="0"
                  required
                />
                <small style={{ display: 'block', color: '#666', marginTop: '0.5rem', fontSize: '0.85rem' }}>
                  Unesite trajanje u sekundama (npr. 120 za 2 minuta)
                </small>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  {editingCall ? 'Sačuvaj izmene' : 'Dodaj poziv'}
                </button>
                <button 
                  type="button" 
                  onClick={() => { setShowModal(false); resetForm(); }} 
                  className="btn-secondary"
                >
                  Otkaži
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default PhoneCalls;

