import React, { useState, useEffect } from 'react';
import { statisticsService, companyService } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import './Statistics.css';

const Statistics = () => {
  const [stats, setStats] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [companyStats, setCompanyStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    loadStats();
    loadCompanies();
  }, []);

  const loadStats = async () => {
    try {
      const response = await statisticsService.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCompanies = async () => {
    try {
      const response = await companyService.getAll();
      setCompanies(response.data);
      // Učitaj statistiku za svaku kompaniju
      const statsPromises = response.data.map(company => 
        statisticsService.getCompanyStats(company.id)
          .then(res => ({ id: company.id, data: res.data }))
          .catch(() => ({ id: company.id, data: null }))
      );
      const statsResults = await Promise.all(statsPromises);
      const statsMap = {};
      statsResults.forEach(({ id, data }) => {
        statsMap[id] = data;
      });
      setCompanyStats(statsMap);
    } catch (error) {
      console.error('Error loading companies:', error);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!stats) return <div>No data</div>;

  const chartData = stats.monthly_usage.map(item => ({
    month: `${item.year}-${String(item.month).padStart(2, '0')}`,
    total: parseFloat(item.total),
  }));

  return (
    <div className="statistics">
      <h1>Statistika</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Ukupan budžet</h3>
          <p>{stats.total_budget} RSD</p>
        </div>
        <div className="stat-card">
          <h3>Potrošeno</h3>
          <p>{stats.total_spent} RSD</p>
        </div>
        <div className="stat-card">
          <h3>Preostalo</h3>
          <p>{stats.remaining_budget} RSD</p>
        </div>
        <div className="stat-card">
          <h3>Ukupno popravki</h3>
          <p>{stats.total_repairs}</p>
        </div>
        <div className="stat-card">
          <h3>Aktivne kompanije</h3>
          <p>{stats.active_companies}</p>
        </div>
      </div>
      <div className="chart-container">
        <h2>Mesečna potrošnja kredita</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="total" stroke="#3498db" name="Potrošnja (RSD)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="companies-stats" style={{ marginTop: '3rem' }}>
        <h2>Statistika po kompanijama</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
          {companies.map((company) => {
            const companyStat = companyStats[company.id];
            if (!companyStat) return null;
            
            const totalSpent = parseFloat(companyStat.total_spent || 0);
            const remaining = parseFloat(companyStat.remaining_budget || 0);
            const totalBudget = parseFloat(company.budget || 0);
            
            return (
              <div key={company.id} style={{
                background: 'white',
                padding: '1.5rem',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                border: selectedCompany === company.id ? '2px solid #3498db' : '1px solid #ddd',
                cursor: 'pointer'
              }}
              onClick={() => setSelectedCompany(selectedCompany === company.id ? null : company.id)}
              >
                <h3 style={{ marginTop: 0, color: '#2c3e50' }}>{company.name}</h3>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  <div>
                    <strong>Ukupan budžet:</strong> {totalBudget.toFixed(2)} RSD
                  </div>
                  <div>
                    <strong>Potrošeno:</strong> {totalSpent.toFixed(2)} RSD
                  </div>
                  <div>
                    <strong>Preostalo:</strong> 
                    <span style={{ 
                      color: remaining < 0 ? 'red' : 'green', 
                      fontWeight: 'bold',
                      marginLeft: '0.5rem'
                    }}>
                      {remaining.toFixed(2)} RSD
                    </span>
                  </div>
                  <div>
                    <strong>Broj poziva:</strong> {companyStat.call_count || 0}
                  </div>
                  <div>
                    <strong>Ukupno popravki:</strong> {companyStat.total_repairs || 0}
                  </div>
                </div>
                {selectedCompany === company.id && companyStat.monthly_usage && (
                  <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #ddd' }}>
                    <h4>Mesečna potrošnja</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={companyStat.monthly_usage.slice(0, 6).map(item => ({
                        month: `${item.year}-${String(item.month).padStart(2, '0')}`,
                        potrošnja: parseFloat(item.total || 0)
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="potrošnja" fill="#3498db" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Statistics;

