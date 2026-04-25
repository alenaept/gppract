import React, { useState, useEffect } from 'react';

function OrgPage({ token }) {
  const [activeTab, setActiveTab] = useState('departments');
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchData();
  }, [activeTab, search, currentPage]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage,
        per_page: 10,
      });
      if (search) params.append('q', search);

      let url = '';
      if (activeTab === 'departments') {
        url = `https://pm9.web.edu/api/v1/org/departments?${params}`;
      } else if (activeTab === 'employees') {
        url = `https://pm9.web.edu/api/v1/org/employees?${params}`;
      } else {
        url = `https://pm9.web.edu/api/v1/org/teams?${params}`;
      }

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' },
      });
      const data = await response.json();
      
      if (activeTab === 'departments') {
        setDepartments(data.data || data);
        setTotalPages(Math.ceil((data.total || (data.data?.length || data.length)) / 10));
      } else if (activeTab === 'employees') {
        setEmployees(data.data || data);
        setTotalPages(Math.ceil((data.total || (data.data?.length || data.length)) / 10));
      } else {
        setTeams(data.data || data);
        setTotalPages(Math.ceil((data.total || (data.data?.length || data.length)) / 10));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const getTableHeaders = () => {
    if (activeTab === 'departments') {
      return ['ID', 'Название', 'Код'];
    }
    if (activeTab === 'employees') {
      return ['ID', 'Имя', 'Email', 'Должность'];
    }
    return ['ID', 'Название', 'Описание'];
  };

  const getTableRow = (item) => {
    if (activeTab === 'departments') {
      return (
        <>
          <td>{item.id}</td>
          <td><strong>{item.name}</strong></td>
          <td style={{ color: '#666' }}>{item.code || '—'}</td>
        </>
      );
    }
    if (activeTab === 'employees') {
      return (
        <>
          <td>{item.id}</td>
          <td><strong>{item.first_name} {item.last_name}</strong></td>
          <td>{item.email}</td>
          <td style={{ color: '#666' }}>{item.job_title || '—'}</td>
        </>
      );
    }
    return (
      <>
        <td>{item.id}</td>
        <td><strong>{item.name}</strong></td>
        <td style={{ color: '#666' }}>{item.description || '—'}</td>
      </>
    );
  };

  const getItems = () => {
    if (activeTab === 'departments') return departments;
    if (activeTab === 'employees') return employees;
    return teams;
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <div className="card-title">Управление организацией</div>
        </div>
        <div className="card-content">
          <div className="tabs">
            <button
              className={`tab-btn ${activeTab === 'departments' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('departments');
                setSearch('');
                setCurrentPage(1);
              }}
            >
              Отделы
            </button>
            <button
              className={`tab-btn ${activeTab === 'employees' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('employees');
                setSearch('');
                setCurrentPage(1);
              }}
            >
              Сотрудники
            </button>
            <button
              className={`tab-btn ${activeTab === 'teams' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('teams');
                setSearch('');
                setCurrentPage(1);
              }}
            >
              Команды
            </button>
          </div>

          <div className="filters-bar">
            <div className="filter-group">
              <label>Поиск</label>
              <input
                type="text"
                className="filter-input"
                placeholder={`Поиск ${activeTab === 'departments' ? 'отделов' : activeTab === 'employees' ? 'сотрудников' : 'команд'}...`}
                value={search}
                onChange={handleSearch}
              />
            </div>
          </div>

          {loading ? (
            <div className="loader">Загрузка...</div>
          ) : (
            <>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      {getTableHeaders().map(header => (
                        <th key={header}>{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {getItems().length === 0 ? (
                      <tr>
                        <td colSpan={getTableHeaders().length} style={{ textAlign: 'center', color: '#999' }}>
                          Нет данных
                        </td>
                      </tr>
                    ) : (
                      getItems().map(item => (
                        <tr key={item.id}>
                          {getTableRow(item)}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      className={currentPage === page ? 'active' : ''}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default OrgPage;