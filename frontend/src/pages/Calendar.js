import React, { useState, useEffect } from 'react';
import { appointmentService, companyService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Toast';
import './Calendar.css';

const Calendar = () => {
  const { user, isAdmin } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const { toasts, showSuccess, showError, removeToast } = useToast();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    appointment_date: '',
    color: '#3498db',
    company_id: '',
    custom_company: '',
    company_type: 'none', // 'none', 'list', 'custom'
  });

  useEffect(() => {
    if (isAdmin) {
      loadCompanies();
    }
    loadAppointments();
  }, [currentDate, isAdmin]);

  const loadCompanies = async () => {
    try {
      const response = await companyService.getAll();
      setCompanies(response.data);
    } catch (error) {
      console.error('Error loading companies:', error);
    }
  };

  const loadAppointments = async () => {
    try {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth() + 1;
      const response = await appointmentService.getAll({ year, month });
      setAppointments(response.data);
    } catch (error) {
      console.error('Error loading appointments:', error);
      showError('Greška pri učitavanju obaveza');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Konvertuj datetime-local u format koji backend očekuje (bez timezone konverzije)
      let appointmentDate = formData.appointment_date;
      if (appointmentDate) {
        // datetime-local format je "YYYY-MM-DDTHH:mm", parsiraj direktno bez Date objekta
        const [datePart, timePart] = appointmentDate.split('T');
        const [year, month, day] = datePart.split('-');
        const [hours, minutes] = timePart.split(':');
        appointmentDate = `${year}-${month}-${day} ${hours}:${minutes}:00`;
      }

      const submitData = {
        title: formData.title,
        description: formData.description,
        appointment_date: appointmentDate,
        color: formData.color,
        company_id: formData.company_type === 'list' ? formData.company_id : null,
        custom_company: formData.company_type === 'custom' ? formData.custom_company : null,
      };

      if (editingAppointment) {
        await appointmentService.update(editingAppointment.id, submitData);
        showSuccess('Obaveza je uspešno ažurirana!');
      } else {
        await appointmentService.create(submitData);
        showSuccess('Obaveza je uspešno dodata!');
      }

      setShowModal(false);
      setEditingAppointment(null);
      resetForm();
      loadAppointments();
    } catch (error) {
      console.error('Error saving appointment:', error);
      showError('Greška pri čuvanju obaveze: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEdit = (appointment) => {
    setEditingAppointment(appointment);
    // Parsiraj datum iz backend-a bez timezone konverzije
    // Backend vraća format "YYYY-MM-DD HH:mm:ss"
    const dateStr = appointment.appointment_date;
    let appointmentDate = '';
    if (dateStr) {
      if (dateStr.includes('T')) {
        // ISO format
        const [datePart, timePart] = dateStr.split('T');
        const [year, month, day] = datePart.split('-');
        const [time] = timePart.split('.');
        const [hours, minutes] = time.split(':');
        appointmentDate = `${year}-${month}-${day}T${hours}:${minutes}`;
      } else {
        // "YYYY-MM-DD HH:mm:ss" format
        const [datePart, timePart] = dateStr.split(' ');
        const [year, month, day] = datePart.split('-');
        const [hours, minutes] = timePart.split(':');
        appointmentDate = `${year}-${month}-${day}T${hours}:${minutes}`;
      }
    }

    let companyType = 'none';
    if (appointment.company_id) {
      companyType = 'list';
    } else if (appointment.custom_company) {
      companyType = 'custom';
    }

    setFormData({
      title: appointment.title,
      description: appointment.description || '',
      appointment_date: appointmentDate,
      color: appointment.color || '#3498db',
      company_id: appointment.company_id ? appointment.company_id.toString() : '',
      custom_company: appointment.custom_company || '',
      company_type: companyType,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Da li ste sigurni da želite da obrišete ovu obavezu?')) {
      try {
        await appointmentService.delete(id);
        showSuccess('Obaveza je uspešno obrisana!');
        loadAppointments();
      } catch (error) {
        console.error('Error deleting appointment:', error);
        showError('Greška pri brisanju obaveze');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      appointment_date: selectedDate || '',
      color: '#3498db',
      company_id: '',
      custom_company: '',
      company_type: 'none',
    });
    setEditingAppointment(null);
    setSelectedDate(null);
  };

  const handleDateClick = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    // Koristi trenutno vreme umesto fiksnog 09:00
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}T${hours}:${minutes}`;
    setSelectedDate(dateString);
    setFormData(prev => ({ ...prev, appointment_date: dateString }));
    setShowModal(true);
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Prazna polja za dane pre početka meseca
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Dani u mesecu
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const getAppointmentsForDate = (date) => {
    if (!date) return [];
    // Koristi lokalni datum bez timezone konverzije
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    
    return appointments.filter(apt => {
      // Parsiraj datum iz appointment-a bez timezone konverzije
      const aptDateStr = apt.appointment_date;
      let aptDate = '';
      if (aptDateStr) {
        if (aptDateStr.includes('T')) {
          aptDate = aptDateStr.split('T')[0];
        } else {
          aptDate = aptDateStr.split(' ')[0];
        }
      }
      return aptDate === dateStr;
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('sr-RS', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const monthNames = [
    'Januar', 'Februar', 'Mart', 'April', 'Maj', 'Jun',
    'Jul', 'Avgust', 'Septembar', 'Oktobar', 'Novembar', 'Decembar'
  ];

  const weekDays = ['Ned', 'Pon', 'Uto', 'Sre', 'Čet', 'Pet', 'Sub'];

  const days = getDaysInMonth(currentDate);
  const isToday = (date) => {
    if (!date) return false;
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  return (
    <div className="calendar">
      <div className="calendar-header">
        <h1>Kalendar obaveza</h1>
        {isAdmin && (
          <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">
            Dodaj obavezu
          </button>
        )}
      </div>

      <div className="calendar-controls">
        <button onClick={prevMonth} className="btn-nav">← Prethodni</button>
        <h2>
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={goToToday} className="btn-nav">Danas</button>
          <button onClick={nextMonth} className="btn-nav">Sledeći →</button>
        </div>
      </div>

      <div className="calendar-grid">
        {weekDays.map(day => (
          <div key={day} className="calendar-weekday">{day}</div>
        ))}
        
        {days.map((date, index) => {
          const dayAppointments = getAppointmentsForDate(date);
          const isPast = date && date < new Date() && !isToday(date);
          
          return (
            <div
              key={index}
              className={`calendar-day ${!date ? 'empty' : ''} ${isToday(date) ? 'today' : ''} ${isPast ? 'past' : ''}`}
              onClick={() => isAdmin && date && handleDateClick(date)}
            >
              {date && (
                <>
                  <div className="day-number">{date.getDate()}</div>
                  <div className="day-appointments">
                    {dayAppointments.slice(0, 3).map(apt => (
                      <div
                        key={apt.id}
                        className="appointment-badge"
                        style={{ backgroundColor: apt.color }}
                        title={`${formatTime(apt.appointment_date)} - ${apt.title}${apt.company ? ` (${apt.company.name})` : apt.custom_company ? ` (${apt.custom_company})` : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(apt);
                        }}
                      >
                        {formatTime(apt.appointment_date)} {apt.title}
                      </div>
                    ))}
                    {dayAppointments.length > 3 && (
                      <div className="appointment-more">
                        +{dayAppointments.length - 3} više
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="modal" onClick={(e) => {
          if (e.target.className === 'modal') {
            setShowModal(false);
            resetForm();
          }
        }}>
          <div className="modal-content" style={{ maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '2px solid #e0e0e0' }}>
              <h2 style={{ margin: 0, color: '#2c3e50' }}>
                {editingAppointment ? 'Izmeni obavezu' : 'Dodaj obavezu'}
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
                <label>Naslov obaveze <span style={{ color: '#e74c3c' }}>*</span></label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Npr. Pregled opreme, Servis..."
                  required
                />
              </div>

              <div className="form-group">
                <label>Datum i vreme <span style={{ color: '#e74c3c' }}>*</span></label>
                <input
                  type="datetime-local"
                  value={formData.appointment_date}
                  onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Opis</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="4"
                  placeholder="Detalji obaveze..."
                />
              </div>

              {isAdmin && (
                <div className="form-group">
                  <label style={{ marginBottom: '1rem', display: 'block' }}>Kompanija</label>
                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '1rem',
                    padding: '1.25rem',
                    background: '#f8f9fa',
                    borderRadius: '8px',
                    border: '2px solid #e0e0e0'
                  }}>
                    <label style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.75rem', 
                      cursor: 'pointer',
                      padding: '0.875rem',
                      borderRadius: '6px',
                      background: formData.company_type === 'none' ? '#e3f2fd' : 'white',
                      border: formData.company_type === 'none' ? '2px solid #2196f3' : '2px solid #e0e0e0',
                      transition: 'all 0.3s'
                    }}>
                      <input
                        type="radio"
                        name="company_type"
                        value="none"
                        checked={formData.company_type === 'none'}
                        onChange={(e) => setFormData({ ...formData, company_type: e.target.value, company_id: '', custom_company: '' })}
                        style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#2196f3' }}
                      />
                      <div style={{ flex: 1 }}>
                        <span style={{ fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                          Bez kompanije
                        </span>
                        <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.25rem' }}>
                          Opšta obaveza (vidljiva samo adminima)
                        </div>
                      </div>
                    </label>
                    
                    <label style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.75rem', 
                      cursor: 'pointer',
                      padding: '0.875rem',
                      borderRadius: '6px',
                      background: formData.company_type === 'list' ? '#e3f2fd' : 'white',
                      border: formData.company_type === 'list' ? '2px solid #2196f3' : '2px solid #e0e0e0',
                      transition: 'all 0.3s'
                    }}>
                      <input
                        type="radio"
                        name="company_type"
                        value="list"
                        checked={formData.company_type === 'list'}
                        onChange={(e) => setFormData({ ...formData, company_type: e.target.value, custom_company: '' })}
                        style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#2196f3' }}
                      />
                      <div style={{ flex: 1 }}>
                        <span style={{ fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                          Kompanija sa spiska
                        </span>
                        <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.25rem' }}>
                          Izaberite kompaniju iz liste
                        </div>
                      </div>
                    </label>
                    {formData.company_type === 'list' && (
                      <div style={{ marginLeft: '2.75rem', marginTop: '-0.5rem' }}>
                        <select
                          value={formData.company_id}
                          onChange={(e) => setFormData({ ...formData, company_id: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '2px solid #e0e0e0',
                            borderRadius: '6px',
                            fontSize: '0.95rem',
                            backgroundColor: 'white',
                            transition: 'border-color 0.3s',
                            cursor: 'pointer'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#2196f3'}
                          onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                        >
                          <option value="">-- Izaberite kompaniju --</option>
                          {companies.map(company => (
                            <option key={company.id} value={company.id}>
                              {company.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    
                    <label style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.75rem', 
                      cursor: 'pointer',
                      padding: '0.875rem',
                      borderRadius: '6px',
                      background: formData.company_type === 'custom' ? '#e3f2fd' : 'white',
                      border: formData.company_type === 'custom' ? '2px solid #2196f3' : '2px solid #e0e0e0',
                      transition: 'all 0.3s'
                    }}>
                      <input
                        type="radio"
                        name="company_type"
                        value="custom"
                        checked={formData.company_type === 'custom'}
                        onChange={(e) => setFormData({ ...formData, company_type: e.target.value, company_id: '' })}
                        style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#2196f3' }}
                      />
                      <div style={{ flex: 1 }}>
                        <span style={{ fontWeight: '600', color: '#2c3e50', fontSize: '0.95rem' }}>
                          Druga kompanija
                        </span>
                        <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.25rem' }}>
                          Unesite naziv kompanije
                        </div>
                      </div>
                    </label>
                    {formData.company_type === 'custom' && (
                      <div style={{ marginLeft: '2.75rem', marginTop: '-0.5rem' }}>
                        <input
                          type="text"
                          value={formData.custom_company}
                          onChange={(e) => setFormData({ ...formData, custom_company: e.target.value })}
                          placeholder="Naziv kompanije..."
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            border: '2px solid #e0e0e0',
                            borderRadius: '6px',
                            fontSize: '0.95rem',
                            transition: 'border-color 0.3s'
                          }}
                          onFocus={(e) => e.target.style.borderColor = '#2196f3'}
                          onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="form-group">
                <label>Boja</label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    style={{ width: '60px', height: '40px', cursor: 'pointer' }}
                  />
                  <input
                    type="text"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    style={{ flex: 1 }}
                    placeholder="#3498db"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  {editingAppointment ? 'Sačuvaj izmene' : 'Dodaj obavezu'}
                </button>
                {editingAppointment && (
                  <button
                    type="button"
                    onClick={() => handleDelete(editingAppointment.id)}
                    style={{
                      padding: '0.875rem 1.5rem',
                      background: '#e74c3c',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: '500'
                    }}
                  >
                    Obriši
                  </button>
                )}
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

export default Calendar;

