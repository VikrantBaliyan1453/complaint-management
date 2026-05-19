import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiCpu, FiSave } from 'react-icons/fi';
import './ComplaintDetail.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

export default function ComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/complaints/${id}`);
        setComplaint(res.data.complaint);
        setStatus(res.data.complaint.status);
      } catch { toast.error('Failed to load complaint'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  const updateStatus = async () => {
    setSaving(true);
    try {
      await axios.put(`${API_URL}/api/complaints/${id}`, { status });
      toast.success('Status updated!');
      setComplaint(prev => ({ ...prev, status }));
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const runAI = async () => {
    setAiLoading(true);
    try {
      const res = await axios.post(`${API_URL}/api/ai/analyze`, {
        complaintId: id,
        title: complaint.title,
        description: complaint.description,
        category: complaint.category
      });
      setComplaint(prev => ({ ...prev, aiAnalysis: res.data.analysis }));
      toast.success('AI Analysis done! 🤖');
    } catch { toast.error('AI Analysis failed'); }
    finally { setAiLoading(false); }
  };

  const getBadge = (s) => {
    const map = { 'Pending': 'pending', 'In Progress': 'progress', 'Resolved': 'resolved', 'Rejected': 'rejected' };
    return map[s] || 'pending';
  };

  if (loading) return <div className="loading-spinner"></div>;
  if (!complaint) return <div className="container"><p>Complaint not found</p></div>;

  return (
    <div className="detail-page">
      <div className="page-header">
        <div className="container">
          <button className="btn btn-outline back-btn" onClick={() => navigate('/complaints')} style={{color:'white',borderColor:'white'}}>
            <FiArrowLeft /> Back
          </button>
          <h1>Complaint Details</h1>
          <p>ID: {complaint._id}</p>
        </div>
      </div>

      <div className="container">
        <div className="detail-layout">
          {/* Left */}
          <div>
            <div className="card detail-card">
              <div className="detail-header">
                <div>
                  <span className="complaint-category">{complaint.category}</span>
                  <h2>{complaint.title}</h2>
                </div>
                <span className={`badge badge-${getBadge(complaint.status)}`}>{complaint.status}</span>
              </div>
              <div className="detail-grid">
                <div className="detail-item"><span className="detail-label">Name</span><span>{complaint.name}</span></div>
                <div className="detail-item"><span className="detail-label">Email</span><span>{complaint.email}</span></div>
                <div className="detail-item"><span className="detail-label">Location</span><span>{complaint.location}</span></div>
                <div className="detail-item"><span className="detail-label">Date</span><span>{new Date(complaint.createdAt).toLocaleString()}</span></div>
              </div>
              <div className="detail-desc">
                <span className="detail-label">Description</span>
                <p>{complaint.description}</p>
              </div>
            </div>

            {/* Status Update */}
            <div className="card mt-20">
              <h3>Update Status</h3>
              <div className="status-update-row">
                <select className="form-control" value={status} onChange={e => setStatus(e.target.value)}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
                <button className="btn btn-success" onClick={updateStatus} disabled={saving}>
                  <FiSave /> {saving ? 'Saving...' : 'Save Status'}
                </button>
              </div>
            </div>
          </div>

          {/* AI Panel */}
          <div className="card ai-detail-card">
            <div className="ai-header">
              <h3>🤖 AI Analysis</h3>
              <button className="btn btn-primary btn-sm" onClick={runAI} disabled={aiLoading}>
                <FiCpu /> {aiLoading ? 'Analyzing...' : 'Run AI'}
              </button>
            </div>
            {aiLoading && <div className="loading-spinner"></div>}
            {complaint.aiAnalysis?.priority ? (
              <div className="ai-results">
                <div className="ai-result-item">
                  <div className="ai-result-label">Priority Level</div>
                  <span className={`badge badge-${complaint.aiAnalysis.priority.toLowerCase()}`}>{complaint.aiAnalysis.priority}</span>
                </div>
                <div className="ai-result-item">
                  <div className="ai-result-label">Department</div>
                  <div className="ai-result-value">{complaint.aiAnalysis.department}</div>
                </div>
                <div className="ai-result-item column">
                  <div className="ai-result-label">Summary</div>
                  <p>{complaint.aiAnalysis.summary}</p>
                </div>
                <div className="ai-result-item column">
                  <div className="ai-result-label">Auto Response</div>
                  <div className="auto-response">{complaint.aiAnalysis.autoResponse}</div>
                </div>
              </div>
            ) : (
              <div className="ai-empty">
                <div style={{ fontSize: 40, marginBottom: 12 }}>🤖</div>
                <p>Click <strong>Run AI</strong> to analyze this complaint with Claude AI.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}