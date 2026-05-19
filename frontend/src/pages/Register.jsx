import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiSend, FiCpu } from 'react-icons/fi';
import './Register.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CATEGORIES = ['Water Supply', 'Electricity', 'Roads', 'Sanitation', 'Garbage', 'Other'];

export default function Register() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    title: '',
    description: '',
    category: '',
    location: ''
  });

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAnalyze = async () => {
    if (!form.title || !form.description || !form.category) {
      toast.error('Fill title, description and category first!');
      return;
    }
    setAiLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/ai/analyze`, {
        title: form.title,
        description: form.description,
        category: form.category
      });
      setAiResult(res.data.analysis);
      toast.success('AI Analysis complete! 🤖');
    } catch {
      toast.error('AI analysis failed. Submit anyway!');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const { name, email, title, description, category, location } = form;
    if (!name || !email || !title || !description || !category || !location) {
      setError('All fields are required');
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/complaints`, form);
      const complaintId = res.data.complaint._id;
      // Save AI analysis if exists
      if (aiResult && complaintId) {
        await axios.post(`${API_URL}/api/ai/analyze`, {
          complaintId,
          title: form.title,
          description: form.description,
          category: form.category
        });
      }
      toast.success('Complaint registered successfully! ✅');
      navigate('/complaints');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="page-header">
        <div className="container">
          <h1>📝 Register New Complaint</h1>
          <p>Fill in the details below. Use AI Analysis for instant categorization.</p>
        </div>
      </div>

      <div className="container">
        <div className="register-layout">
          {/* Form */}
          <div className="card">
            <h3 className="form-section-title">Complaint Details</h3>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input name="name" type="text" className="form-control" placeholder="Your name"
                    value={form.name} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input name="email" type="email" className="form-control" placeholder="Your email"
                    value={form.email} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Complaint Title *</label>
                <input name="title" type="text" className="form-control" placeholder="Brief title of the issue"
                  value={form.title} onChange={handleChange} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select name="category" className="form-control" value={form.category} onChange={handleChange}>
                    <option value="">Select Category</option>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Location *</label>
                  <input name="location" type="text" className="form-control" placeholder="Area/City"
                    value={form.location} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea name="description" className="form-control" rows="5"
                  placeholder="Describe the issue in detail..."
                  value={form.description} onChange={handleChange} />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={handleAnalyze} disabled={aiLoading}>
                  <FiCpu /> {aiLoading ? 'Analyzing...' : 'AI Analyze'}
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  <FiSend /> {loading ? 'Submitting...' : 'Submit Complaint'}
                </button>
              </div>
            </form>
          </div>

          {/* AI Result Panel */}
          <div className="ai-panel">
            <div className="card">
              <h3 className="form-section-title">🤖 AI Analysis Result</h3>
              {aiLoading && <div className="loading-spinner"></div>}
              {!aiResult && !aiLoading && (
                <div className="ai-empty">
                  <div className="ai-empty-icon">🤖</div>
                  <p>Click <strong>"AI Analyze"</strong> button to get instant AI analysis of your complaint.</p>
                </div>
              )}
              {aiResult && (
                <div className="ai-results">
                  <div className="ai-item">
                    <span className="ai-label">Priority</span>
                    <span className={`badge badge-${aiResult.priority?.toLowerCase()}`}>{aiResult.priority}</span>
                  </div>
                  <div className="ai-item">
                    <span className="ai-label">Department</span>
                    <span className="ai-value">{aiResult.department}</span>
                  </div>
                  <div className="ai-item column">
                    <span className="ai-label">Summary</span>
                    <p className="ai-text">{aiResult.summary}</p>
                  </div>
                  <div className="ai-item column">
                    <span className="ai-label">Auto Response</span>
                    <p className="ai-text ai-response">{aiResult.autoResponse}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}