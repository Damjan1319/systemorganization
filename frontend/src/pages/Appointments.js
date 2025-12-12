import React, { useState, useEffect } from 'react';
import { appointmentService } from '../services/api';
import { useToast } from '../hooks/useToast';
import { ToastContainer } from '../components/Toast';
import './Appointments.css';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [viewingAppointment, setViewingAppointment] = useState(null);
  const { toasts, showSuccess, showError, removeToast } = useToast();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    appointment_date: '',
    color: '#3498db',
  });

  useEffect(() => {
    loadAppointments();
  }, [currentDate]);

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
      // Konvertuj datetime-local u format koji backend očekuje
      let appointmentDate = formData.appointment_date;
      if (appointmentDate) {
        const date = new Date(appointmentDate);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        appointmentDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      }

      const submitData = {
        ...formData,
        appointment_date: appointmentDate,
      };

      if (selectedAppointment) {
        await appointmentService.update(selectedAppointment.id, submitData);
        showSuccess('Obaveza je uspešno ažurirana!');
      } else {
        await appointmentService.create(submitData);
        showSuccess('Obaveza je uspešno dodata!');
      }

      setShowModal(false);
      setSelectedAppointment(null);
      resetForm();
      loadAppointments();
    } catch (error) {
      console.error('Error saving appointment:', error);
      showError('Greška pri čuvanju obaveze: ' + (error.response?.data?.message || error.message));
    }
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
      appointment_date: '',
      color: '#3498db',
    });
    setSelectedAppointment(null);
  };

  const handleEdit = (appointment) => {
    setSelectedAppointment(appointment);
    // Konvertuj datum iz baze u format za datetime-local
    let appointmentDate = '';
    if (appointment.appointment_date) {
      const date = new Date(appointment.appointment_date);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      appointmentDate = `${year}-${month}-${day}T${hours}:${minutes}`;
    }
    
    setFormData({
      title: appointment.title,
      description: appointment.description || '',
      appointment_date: appointmentDate,
      color: appointment.color || '#3498db',
    });
    setShowModal(true);
  };

  const handleView = (appointment) => {
    setViewingAppointment(appointment);
  };

  // Kalendar logika
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Dodaj prazne ćelije za dane pre početka meseca
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Dodaj dane meseca
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const getAppointmentsForDate = (date) => {
    if (!date) return [];
    return appointments.filter(apt => {
      const aptDate = new Date(apt.appointment_date);
      return aptDate.getDate() === date.getDate() &&
             aptDate.getMonth() === date.getMonth() &&
             aptDate.getFullYear() === date.getFullYear();
    });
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

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const days = getDaysInMonth(currentDate);
  const monthNames = ['Januar', 'Februar', 'Mart', 'April', 'Maj', 'Jun', 'Jul', 'Avgust', 'Septembar', 'Oktobar', 'Novembar', 'Decembar'];
  const dayNames = ['Ned', 'Pon', 'Uto', 'Sre', 'Čet', 'Pet', 'Sub'];

  return (
    <div className="appointments">
      <div className="header">
        <h1>Kalendar obaveza</h1>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary">
          Dodaj obavezu
        </button>
      </div>

      <div className="calendar-container">
        <div className="calendar-header">
          <button onClick={() => navigateMonth(-1)} className="nav-btn">‹</button>
          <h2>
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <button onClick={() => navigateMonth(1)} className="nav-btn">›</button>
          <button onClick={goToToday} className="today-btn">Danas</button>
        </div>

        <div className="calendar-grid">
          {dayNames.map(day => (
            <div key={day} className="calendar-day-header">{day}</div>
          ))}
          
          {days.map((date, index) => {
            const dayAppointments = getAppointmentsForDate(date);
            const isToday = date && 
              date.getDate() === new Date().getDate() &&
              date.getMonth() === new Date().getMonth() &&
              date.getFullYear() === new Date().getFullYear();
            const isPast = date && date < new Date() && !isToday;

            return (
              <div
                key={index}
                className={`calendar-day ${!date ? 'empty' : ''} ${isToday ? 'today' : ''} ${isPast ? 'past' : ''}`}
                onClick={() => date && setShowModal(true)}
              >
                {date && (
                  <>
                    <div className="day-number">{date.getDate()}</div>
                    <div className="day-appointments">
                      {dayAppointments.slice(0, 3).map(apt => (
                        <div
                          key={apt.id}
                          className="appointment-dot"
                          style={{ backgroundColor: apt.color }}
                          title={apt.title}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleView(apt);
                          }}
                        />
                      ))}
                      {dayAppointments.length > 3 && (
                        <div className="more-appointments">+{dayAppointments.length - 3}</div>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal za dodavanje/izmenu */}
      {showModal && (
        <div className="modal" onClick={(e) => {
          if (e.target.className === 'modal') {
            setShowModal(false);
            resetForm();
          }
        }}>
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '2px solid #e0e0e0' }}>
              <h2 style={{ margin: 0, color: '#2c3e50' }}>
                {selectedAppointment ? 'Izmeni obavezu' : 'Dodaj obavezu'}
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
                  placeholder="Npr. Sastanak sa klijentom"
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
                  rows="3"
                  placeholder="Dodatne napomene..."
                />
              </div>

              <div className="form-group">
                <label>Boja</label>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    style={{ width: '60px', height: '40px', cursor: 'pointer' }}
                  />
                  <span style={{ fontSize: '0.9rem', color: '#666' }}>
                    Izaberite boju za prikaz u kalendaru
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  {selectedAppointment ? 'Sačuvaj izmene' : 'Dodaj obavezu'}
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

      {/* Modal za pregled obaveze */}
      {viewingAppointment && (
        <div className="modal" onClick={(e) => {
          if (e.target.className === 'modal') {
            setViewingAppointment(null);
          }
        }}>
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '2px solid #e0e0e0' }}>
              <h2 style={{ margin: 0, color: '#2c3e50' }}>Detalji obaveze</h2>
              <button 
                onClick={() => setViewingAppointment(null)} 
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

            <div style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <strong style={{ color: '#2c3e50', display: 'block', marginBottom: '0.5rem' }}>Naslov:</strong>
                <p style={{ margin: 0, padding: '0.75rem', background: '#f8f9fa', borderRadius: '4px' }}>
                  {viewingAppointment.title}
                </p>
              </div>

              <div>
                <strong style={{ color: '#2c3e50', display: 'block', marginBottom: '0.5rem' }}>Datum i vreme:</strong>
                <p style={{ margin: 0, padding: '0.75rem', background: '#f8f9fa', borderRadius: '4px' }}>
                  {formatDateTime(viewingAppointment.appointment_date)}
                </p>
              </div>

              {viewingAppointment.description && (
                <div>
                  <strong style={{ color: '#2c3e50', display: 'block', marginBottom: '0.5rem' }}>Opis:</strong>
                  <p style={{ margin: 0, padding: '0.75rem', background: '#f8f9fa', borderRadius: '4px', whiteSpace: 'pre-wrap' }}>
                    {viewingAppointment.description}
                  </p>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '2px solid #e0e0e0' }}>
              <button 
                onClick={() => {
                  setViewingAppointment(null);
                  handleEdit(viewingAppointment);
                }} 
                className="btn-primary"
                style={{ flex: 1 }}
              >
                Izmeni
              </button>
              <button 
                onClick={() => {
                  handleDelete(viewingAppointment.id);
                  setViewingAppointment(null);
                }} 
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
              <button 
                onClick={() => setViewingAppointment(null)} 
                className="btn-secondary"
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

export default Appointments;

