import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaFilter } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getAll, remove } from '../../services/employeeService';

const STATUS_STYLE = {
  ACTIVE:     'badge-active',
  INACTIVE:   'badge-inactive',
  TERMINATED: 'badge-rejected',
};

const EmployeeList = () => {
  const [employees,  setEmployees]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [department, setDepartment] = useState('');
  const [status,     setStatus]     = useState('');

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAll({
        search:     search     || undefined,
        department: department || undefined,
        status:     status     || undefined,
      });
      setEmployees(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  }, [search, department, status]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete employee "${name}"?`)) return;
    try {
      await remove(id);
      toast.success('Employee deleted');
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const DEPARTMENTS = ['Engineering', 'HR', 'Finance', 'Marketing', 'Operations'];

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title="Employee Management" />
        <div className="ems-content">
          <div className="page-card">
            <div className="page-card-header">
              <h5>All Employees ({employees.length})</h5>
              <div className="d-flex gap-2 flex-wrap">
                <div className="search-wrapper">
                  <FaSearch className="search-icon" />
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Search employees..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && fetchEmployees()}
                  />
                </div>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 150 }}
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                >
                  <option value="">All Departments</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 120 }}
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="TERMINATED">TERMINATED</option>
                </select>
                <button className="btn btn-sm btn-outline-secondary" onClick={fetchEmployees}>
                  <FaFilter /> Filter
                </button>
                <Link to="/employees/new" className="btn btn-sm btn-primary">
                  <FaPlus /> Add Employee
                </Link>
              </div>
            </div>

            {loading ? (
              <div className="loading-wrapper">
                <div className="spinner-border text-primary" />
              </div>
            ) : employees.length === 0 ? (
              <div className="empty-state">
                <FaSearch />
                <br />No employees found.
                <br />
                <Link to="/employees/new" className="btn btn-primary btn-sm mt-3">
                  <FaPlus /> Add First Employee
                </Link>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="ems-table">
                  <thead>
                    <tr>
                      <th>Emp Code</th><th>Name</th><th>Email</th><th>Phone</th>
                      <th>Department</th><th>Designation</th><th>Join Date</th>
                      <th>Status</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map(emp => (
                      <tr key={emp.id}>
                        <td>
                          <code style={{ color: '#4f8ef7', background: '#eff6ff', padding: '2px 6px', borderRadius: 4 }}>
                            {emp.empCode}
                          </code>
                        </td>
                        <td style={{ fontWeight: 500 }}>{emp.firstName} {emp.lastName}</td>
                        <td style={{ color: '#6b7280', fontSize: '0.82rem' }}>{emp.email}</td>
                        <td>{emp.phone}</td>
                        <td>{emp.department}</td>
                        <td>{emp.designation}</td>
                        <td>{emp.joinDate}</td>
                        <td>
                          <span className={`status-badge ${STATUS_STYLE[emp.status] || ''}`}>
                            {emp.status}
                          </span>
                        </td>
                        <td>
                          <Link
                            to={`/employees/edit/${emp.id}`}
                            className="btn btn-sm btn-outline-primary btn-icon me-1"
                            title="Edit"
                          >
                            <FaEdit />
                          </Link>
                          <button
                            className="btn btn-sm btn-outline-danger btn-icon"
                            title="Delete"
                            onClick={() => handleDelete(emp.id, `${emp.firstName} ${emp.lastName}`)}
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeList;
