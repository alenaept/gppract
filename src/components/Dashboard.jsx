import React, { useState, useEffect } from 'react';

function Dashboard({ token, user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('https://pm9.web.edu/api/v1/org/departments', {
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' },
      });
      
      const data = await response.json();
      setStats({
        departments: data.data?.length || data.length || 0,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setStats({ departments: 0 });
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loader">Загрузка...</div>;

  return (
    <div>
      
      <div className="grid">
        <div className="stat-card">
          <div className="stat-value">{stats?.departments || 0}</div>
          <div className="stat-label">Отделов</div>
        </div>
      </div>
      
      <div className="card" style={{ marginTop: '24px' }}>
        <div className="card-header">
          <div className="card-title">Ваша роль</div>
        </div>
        <div className="card-content">
          <p style={{ marginBottom: '8px' }}>
            <strong>Роль:</strong> {user?.role || 'Нет роли'}
          </p>
          <p style={{ color: '#666', fontSize: '14px' }}>
            Доступные разделы: {user?.role === 'admin' || user?.role === 'org' ? 'Организация' : 'Только дашборд'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;