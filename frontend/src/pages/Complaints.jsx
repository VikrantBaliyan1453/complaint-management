import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiSearch, FiFilter, FiEye, FiTrash2, FiPlus, FiMapPin } from 'react-icons/fi';
import './Complaints.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const CATEGORIES = ['All', 'Water Supply', 'Electricity', 'Roads', 'Sanitation', 'Garbage', 'Other'];
const STATUSES = ['All', 'Pending', 'In Progress', 'Resolved', 'Rejected'];

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      let url = `${API_URL}/api/complaints`;
      const params = [];
      if (category !== 'All') params.push(`category=${category}`);
      if (status !== 'All') params.push(`status=${status}`);
      if (params.length) url += '?' + params.join('&');
      const res = await axios.get(url);
      setComplaints(res.data.complaints);
    } catch {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const searchComplaints = async () => {
    if (!search.trim()) { fetchComplaints(); return; }
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/complaints/search?location=${search}`);
      setComplaints(res.data.complaints);
    } catch {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const deleteComplaint = async (id) => {
    if (!window.confirm('Delete this complaint?')) return;
    try {
      await axios.delete(`${API_URL}/api/complaints/${id}`);
      toast.success('Complaint deleted!');
      fetchComplaints();
    } catch {
      toast.error('Delete failed');
    }
  };

  useEffect(() => { fetchComplaints(); }, [category, status]);

  const getStatusBadge = (s) => {
    const map = { 'Pending': 'pending', 'In Progress': 'progress', 'Resolved': 'resolved', 'Rejected': 'rejected' };
    return map[s] || 'pending';
  };

  return (
    <div className="complaints-page">
      <div className="page-header">
        <div className="container">
          <div className="header-row">
            <div>
              <h1>📋 All Complaints</h1>
              <p>View, filter and manage complaints</p>
            </div>
            <Link to="/register" className="btn btn-primary"><FiPlus /> New Complaint</Link>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Filters */}
        <div className="card filters-card">
          <div className="filters-row">
            <div className="search-box">
              <FiMapPin className="search-icon" />
              <input type="text" placeholder="Search by location..."
                value={search} onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && searchComplaints()} />
              <button className="btn btn-primary btn-sm" onClick={searchComplaints}><FiSearch /></button>
            </div>
            <div className="filter-selects">
              <select value={category} onChange={e => setCategory(e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <select value={status} onChange={e => setStatus(e.target.value)}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="loading-spinner"></div>
        ) : complaints.length === 0 ? (
          <div className="empty-state card">
            <div style={{ fontSize: 48 }}>📭</div>
            <h3>No complaints found</h3>
            <p>Try changing filters or <Link to="/register">submit a new complaint</Link></p>
          </div>
        ) : (
          <div className="complaints-grid">
            {complaints.map(c => (
              <div className="complaint-card card" key={c._id}>
                <div className="complaint-card-header">
                  <span className="complaint-category">{c.category}</span>
                  <span className={`badge badge-${getStatusBadge(c.status)}`}>{c.status}</span>
                </div>
                <h3 className="complaint-title">{c.title}</h3>
                <p className="complaint-desc">{c.description.substring(0, 100)}...</p>
                <div className="complaint-meta">
                  <span><FiMapPin /> {c.location}</span>
                  <span>👤 {c.name}</span>
                  <span>🗓️ {new Date(c.createdAt).toLocaleDateString()}</span>
                </div>
                {c.aiAnalysis?.priority && (
                  <div className="ai-mini">
                    🤖 Priority: <span className={`badge badge-${c.aiAnalysis.priority.toLowerCase()}`}>{c.aiAnalysis.priority}</span>
                    &nbsp;| {c.aiAnalysis.department}
                  </div>
                )}
                <div className="complaint-actions">
                  <Link to={`/complaints/${c._id}`} className="btn btn-outline btn-sm"><FiEye /> View</Link>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteComplaint(c._id)}><FiTrash2 /> Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}