import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FaSearch, FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import Navbar from '../../components/Navbar';
import { getAll, mark, update, remove } from '../../services/attendanceService';
import { getActive } from '../../services/employeeService';

const STATUS_STYLE = {
  PRESENT:  ['#dcfce7', '#16a34a'],
  ABSENT:   ['#fee2e2', '#dc2626'],
  HALF_DAY: ['#fef9c3', '#ca8a04'],
  LATE:     ['#ffedd5', '#ea580c'],
  ON_LEAVE: ['#e0e7ff', '#4338ca'],
};

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const blankForm = () => ({
  employee:       { id: '' },
  attendanceDate: new Date().toISOString().split('T')[0],
  checkIn:        '09:00',
  checkOut:       '18:00',
  status:         'PRESENT',
  remarks:        '',
});

const AttendanceList = () => {
  const [attendance,  setAttendance]  = useState([]);
  const [employees,   setEmployees]   = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [employeeId,  setEmployeeId]  = useState('');
  const [month,       setMonth]       = useState(new Date().getMonth() + 1);
  const [year,        setYear]        = useState(new Date().getFullYear());
  const [showForm,    setShowForm]    = useState(false);
  const [editItem,    setEditItem]    = useState(null);
  const [form,        setForm]        = useState(blankForm());

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAll({
        employeeId: employeeId || undefined,
        month,
        year,
      });
      setAttendance(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load attendance');
    } finally {
      setLoading(false);
    }
  }, [employeeId, month, year]);

  useEffect(() => {
    getActive().then(r => setEmployees(r.data.data || [])).catch(() => {});
    fetchAttendance();
  }, [fetchAttendance]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.employee.id) { toast.error('Select an employee'); return; }
    try {
      const payload = { ...form, employee: { id: Number(form.employee.id) } };
      if (editItem) {
        await update(editItem.id, payload);
        toast.success('Attendance updated');
      } else {
        await mark(payload);
        toast.success('Attendance marked');
      }
      setShowForm(false);
      setEditItem(null);
      setForm(blankForm());
      fetchAttendance();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setForm({
      employee:       { id: item.employee?.id || '' },
      attendanceDate: item.attendanceDate || '',
      checkIn:        item.checkIn  || '09:00',
      checkOut:       item.checkOut || '18:00',
      status:         item.status   || 'PRESENT',
      remarks:        item.remarks  || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await remove(id);
      toast.success('Deleted');
      fetchAttendance();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const closeForm = () => { setShowForm(false); setEditItem(null); setForm(blankForm()); };

  return (
    <div className="ems-layout">
      <Sidebar />
      <div className="ems-main">
        <Navbar title="Attendance Management" />
        <div className="ems-content">

          {/* Mark / Edit form */}
          {showForm && (
            <div className="page-card mb-3">
              <div className="page-card-header">
                <h5>{editItem ? 'Edit Attendance' : 'Mark Attendance'}</h5>
                <button className="btn btn-sm btn-outline-secondary" onClick={closeForm}>✕</button>
              </div>
              <div className="page-card-body">
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-md-4 mb-3">
                      <label className="form-label">Employee *</label>
                      <select
                        className="form-select"
                        value={form.employee.id}
                        onChange={e => setForm({ ...form, employee: { id: e.target.value } })}
                        required
                      >
                        <option value="">Select employee</option>
                        {employees.map(e => (
                          <option key={e.id} value={e.id}>
                            {e.firstName} {e.lastName}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-3 mb-3">
                      <label className="form-label">Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={form.attendanceDate}
                        onChange={e => setForm({ ...form, attendanceDate: e.target.value })}
                      />
                    </div>
                    <div className="col-md-2 mb-3">
                      <label className="form-label">Check In</label>
                      <input
                        type="time"
                        className="form-control"
                        value={form.checkIn}
                        onChange={e => setForm({ ...form, checkIn: e.target.value })}
                      />
                    </div>
                    <div className="col-md-2 mb-3">
                      <label className="form-label">Check Out</label>
                      <input
                        type="time"
                        className="form-control"
                        value={form.checkOut}
                        onChange={e => setForm({ ...form, checkOut: e.target.value })}
                      />
                    </div>
                    <div className="col-md-3 mb-3">
                      <label className="form-label">Status</label>
                      <select
                        className="form-select"
                        value={form.status}
                        onChange={e => setForm({ ...form, status: e.target.value })}
                      >
                        {['PRESENT','ABSENT','HALF_DAY','LATE','ON_LEAVE'].map(s => (
                          <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-5 mb-3">
                      <label className="form-label">Remarks</label>
                      <input
                        className="form-control"
                        value={form.remarks}
                        onChange={e => setForm({ ...form, remarks: e.target.value })}
                        placeholder="Optional"
                      />
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary btn-sm">Save</button>
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={closeForm}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Attendance table */}
          <div className="page-card">
            <div className="page-card-header">
              <h5>Attendance ({attendance.length})</h5>
              <div className="d-flex gap-2 flex-wrap">
                <select
                  className="form-select form-select-sm"
                  style={{ width: 180 }}
                  value={employeeId}
                  onChange={e => setEmployeeId(e.target.value)}
                >
                  <option value="">All Employees</option>
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>
                  ))}
                </select>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 100 }}
                  value={month}
                  onChange={e => setMonth(Number(e.target.value))}
                >
                  {MONTHS.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
                </select>
                <select
                  className="form-select form-select-sm"
                  style={{ width: 90 }}
                  value={year}
                  onChange={e => setYear(Number(e.target.value))}
                >
                  {[2023, 2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <button className="btn btn-sm btn-outline-secondary" onClick={fetchAttendance}>
                  <FaSearch /> Load
                </button>
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => { setShowForm(true); setEditItem(null); setForm(blankForm()); }}
                >
                  <FaPlus /> Mark Attendance
                </button>
              </div>
            </div>

            {loading ? (
              <div className="loading-wrapper">
                <div className="spinner-border text-primary" />
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="ems-table">
                  <thead>
                    <tr>
                      <th>Employee</th><th>Date</th><th>Check In</th>
                      <th>Check Out</th><th>Status</th><th>Remarks</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.map(a => {
                      const [bg, color] = STATUS_STYLE[a.status] || ['#f1f5f9', '#64748b'];
                      return (
                        <tr key={a.id}>
                          <td style={{ fontWeight: 500 }}>
                            {a.employee?.firstName} {a.employee?.lastName}
                          </td>
                          <td>{a.attendanceDate}</td>
                          <td>{a.checkIn  || '-'}</td>
                          <td>{a.checkOut || '-'}</td>
                          <td>
                            <span className="status-badge" style={{ background: bg, color }}>
                              {a.status?.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td style={{ color: '#6b7280', fontSize: '0.82rem' }}>{a.remarks || '-'}</td>
                          <td>
                            <button
                              className="btn btn-sm btn-outline-primary btn-icon me-1"
                              onClick={() => handleEdit(a)}
                            >
                              <FaEdit />
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger btn-icon"
                              onClick={() => handleDelete(a.id)}
                            >
                              <FaTrash />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {attendance.length === 0 && (
                  <div className="empty-state">No attendance records for this period.</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceList;
