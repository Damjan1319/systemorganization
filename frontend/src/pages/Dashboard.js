import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { companyService, repairService } from '../services/api';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [companyData, setCompanyData] = useState(null);
  const [urgentRepairs, setUrgentRepairs] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (user?.company_id) {
      loadCompanyData();
    }
    if (isAdmin) {
      loadUrgentRepairs();
      loadAdminStats();
    }
  }, [user, isAdmin]);

  const loadCompanyData = async () => {
    try {
      const response = await companyService.getById(user.company_id);
      setCompanyData(response.data);
    } catch (error) {
      console.error('Error loading company data:', error);
    }
  };

  const calculateBudget = () => {
    if (!companyData) return { total: 0, spent: 0, remaining: 0 };
    const total = parseFloat(companyData.budget) || 0;
    const spent = companyData.repairs?.filter(r => r.status === 'zavrseno')
      .reduce((sum, r) => sum + (parseFloat(r.price) || 0), 0) || 0;
    const remaining = total - spent;
    return { total, spent, remaining };
  };

  const loadUrgentRepairs = async () => {
    try {
      const response = await repairService.getAll({ is_urgent: true });
      let urgent = response.data.filter(r => r.status !== 'zavrseno');
      
      // Za običnog admina, filtriraj samo popravke za upravljane kompanije
      if (user?.role === 'admin' && user?.managed_companies) {
        const managedCompanyIds = user.managed_companies.map(c => c.id);
        urgent = urgent.filter(r => managedCompanyIds.includes(r.company_id));
      }
      
      // Sortiraj po hitnosti i datumu (hitne prvo, zatim po datumu kreiranja)
      urgent.sort((a, b) => {
        if (a.is_urgent && !b.is_urgent) return -1;
        if (!a.is_urgent && b.is_urgent) return 1;
        return new Date(b.created_at) - new Date(a.created_at);
      });
      
      setUrgentRepairs(urgent.slice(0, 5)); // Prikaži prvih 5
    } catch (error) {
      console.error('Error loading urgent repairs:', error);
    }
  };

  const loadAdminStats = async () => {
    try {
      const companies = await companyService.getAll();
      const allRepairs = await repairService.getAll();
      
      // Za običnog admina, koristi samo upravljane kompanije
      const managedCompanyIds = user?.managed_companies?.map(c => c.id) || [];
      const relevantCompanies = user?.role === 'super_admin' 
        ? companies.data 
        : companies.data.filter(c => managedCompanyIds.includes(c.id));
      const relevantRepairs = user?.role === 'super_admin'
        ? allRepairs.data
        : allRepairs.data.filter(r => managedCompanyIds.includes(r.company_id));
      
      const totalBudget = relevantCompanies.reduce((sum, c) => sum + parseFloat(c.budget || 0), 0);
      const totalSpent = relevantRepairs
        .filter(r => r.status === 'zavrseno')
        .reduce((sum, r) => sum + parseFloat(r.price || 0), 0);
      setStats({
        totalCompanies: relevantCompanies.length,
        totalRepairs: relevantRepairs.length,
        activeRepairs: relevantRepairs.filter(r => r.status !== 'zavrseno').length,
        totalBudget,
        totalSpent,
        remaining: totalBudget - totalSpent,
      });
    } catch (error) {
      console.error('Error loading admin stats:', error);
    }
  };

  const budget = calculateBudget();

  return (
    <div className="dashboard">
      <h1>Dobrodošli, {user?.name}!</h1>
      
      {isAdmin && urgentRepairs.length > 0 && (
        <div className="urgent-repairs-section" style={{ 
          background: '#fff3cd', 
          border: '2px solid #ffc107', 
          borderRadius: '8px', 
          padding: '1.5rem', 
          marginBottom: '2rem' 
        }}>
          <h2 style={{ marginTop: 0, color: '#856404' }}>🔴 Hitne Popravke</h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            {urgentRepairs.map((repair) => (
              <div key={repair.id} style={{ 
                background: 'white', 
                padding: '1rem', 
                borderRadius: '4px',
                border: '1px solid #ffc107'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <strong>{repair.title || 'Bez naslova'}</strong>
                    <p style={{ margin: '0.5rem 0', color: '#666' }}>{repair.description}</p>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.9rem' }}>
                      <span><strong>Kompanija:</strong> {repair.company?.name}</span>
                      <span><strong>Status:</strong> 
                        <span style={{
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          marginLeft: '0.5rem',
                          backgroundColor: repair.status === 'u_radu' ? '#f39c12' : '#3498db',
                          color: 'white',
                          fontSize: '0.85rem'
                        }}>
                          {repair.status === 'novo' ? 'Novo' : repair.status === 'u_radu' ? 'U radu' : 'Završeno'}
                        </span>
                      </span>
                    </div>
                  </div>
                  <Link to="/repairs" className="btn-primary" style={{ padding: '0.5rem 1rem', textDecoration: 'none' }}>
                    Pregledaj
                  </Link>
                </div>
              </div>
            ))}
          </div>
          {urgentRepairs.length >= 5 && (
            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <Link to="/repairs" style={{ color: '#856404', fontWeight: 'bold' }}>
                Vidi sve hitne popravke →
              </Link>
            </div>
          )}
        </div>
      )}

      <div className="dashboard-cards">
        <div className="card">
          <h3>Uloga</h3>
          <p>{user?.role === 'super_admin' ? 'Super Admin' : user?.role === 'admin' ? 'Admin' : 'Korisnik'}</p>
        </div>
        {user?.company && (
          <>
            <div className="card">
              <h3>Kompanija</h3>
              <p>{user.company.name}</p>
            </div>
            {companyData && (
              <>
                <div className="card">
                  <h3>Ukupan budžet</h3>
                  <p>{budget.total.toFixed(2)} RSD</p>
                </div>
                <div className="card">
                  <h3>Potrošeno</h3>
                  <p>{budget.spent.toFixed(2)} RSD</p>
                </div>
                <div className="card">
                  <h3>Preostali budžet</h3>
                  <p style={{ color: budget.remaining < 0 ? 'red' : 'green', fontWeight: 'bold' }}>
                    {budget.remaining.toFixed(2)} RSD
                  </p>
                </div>
                <div className="card">
                  <h3>Broj poziva</h3>
                  <p>{companyData.call_count || 0}</p>
                </div>
              </>
            )}
          </>
        )}
        {isAdmin && (
          <>
            <div className="card">
              <h3>{user?.role === 'super_admin' ? 'Ukupno kompanija' : 'Upravljane kompanije'}</h3>
              <p>
                {user?.role === 'super_admin' 
                  ? (stats?.totalCompanies || 0)
                  : (user?.managed_companies?.length || 0)
                }
              </p>
            </div>
            {stats && (
              <>
                <div className="card">
                  <h3>Ukupan budžet</h3>
                  <p>{stats.totalBudget.toFixed(2)} RSD</p>
                </div>
                <div className="card">
                  <h3>Potrošeno</h3>
                  <p>{stats.totalSpent.toFixed(2)} RSD</p>
                </div>
                <div className="card">
                  <h3>Preostalo</h3>
                  <p style={{ color: stats.remaining < 0 ? 'red' : 'green', fontWeight: 'bold' }}>
                    {stats.remaining.toFixed(2)} RSD
                  </p>
                </div>
                <div className="card">
                  <h3>Ukupno popravki</h3>
                  <p>{stats.totalRepairs}</p>
                </div>
                <div className="card">
                  <h3>Aktivne popravke</h3>
                  <p>{stats.activeRepairs}</p>
                </div>
                <div className="card">
                  <h3>Hitne popravke</h3>
                  <p style={{ color: urgentRepairs.length > 0 ? 'red' : 'green', fontWeight: 'bold' }}>
                    {urgentRepairs.length}
                  </p>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

