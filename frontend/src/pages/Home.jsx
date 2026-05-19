import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiShield, FiZap, FiTrendingUp, FiCheckCircle } from 'react-icons/fi';
import './Home.css';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">🤖 AI-Powered System</div>
          <h1>Smart Complaint<br /><span>Management System</span></h1>
          <p>Register, track, and resolve complaints efficiently with the power of Artificial Intelligence. Get instant priority detection and department recommendations.</p>
          <div className="hero-btns">
            {user ? (
              <>
                <Link to="/register" className="btn btn-primary">+ New Complaint</Link>
                <Link to="/complaints" className="btn btn-outline" style={{color:'white', borderColor:'white'}}>View Complaints</Link>
              </>
            ) : (
              <>
                <Link to="/signup" className="btn btn-primary">Get Started Free</Link>
                <Link to="/login" className="btn btn-outline" style={{color:'white', borderColor:'white'}}>Login</Link>
              </>
            )}
          </div>
        </div>
        <div className="hero-image">🏛️</div>
      </section>

      {/* Stats */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {[
              { num: '10,000+', label: 'Complaints Resolved' },
              { num: '98%', label: 'Satisfaction Rate' },
              { num: '24/7', label: 'AI Support' },
              { num: '< 2 Days', label: 'Avg Resolution Time' },
            ].map((s, i) => (
              <div className="stat-card" key={i}>
                <div className="stat-num">{s.num}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Why Choose Us?</h2>
          <div className="features-grid">
            {[
              { icon: <FiZap />, title: 'AI Priority Detection', desc: 'Our AI instantly detects complaint urgency and assigns High, Medium, or Low priority.', color: '#4f46e5' },
              { icon: <FiShield />, title: 'Secure & Private', desc: 'JWT authentication and bcrypt encryption keep your data safe at all times.', color: '#06b6d4' },
              { icon: <FiTrendingUp />, title: 'Real-time Tracking', desc: 'Track complaint status from Pending to Resolved with live updates.', color: '#10b981' },
              { icon: <FiCheckCircle />, title: 'Auto Department Routing', desc: 'AI recommends the right government department for faster resolution.', color: '#f59e0b' },
            ].map((f, i) => (
              <div className="feature-card" key={i}>
                <div className="feature-icon" style={{ background: f.color + '20', color: f.color }}>{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="steps-section">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div className="steps-grid">
            {[
              { step: '01', title: 'Register Account', desc: 'Create your free account in seconds.' },
              { step: '02', title: 'Submit Complaint', desc: 'Fill in complaint details with category and location.' },
              { step: '03', title: 'AI Analysis', desc: 'Our AI analyzes and categorizes your complaint.' },
              { step: '04', title: 'Get Resolution', desc: 'Track progress and receive automated updates.' },
            ].map((s, i) => (
              <div className="step-card" key={i}>
                <div className="step-num">{s.step}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="cta-section">
          <div className="container">
            <div className="cta-box">
              <h2>Ready to Get Started?</h2>
              <p>Join thousands of citizens who trust our platform for complaint resolution.</p>
              <Link to="/signup" className="btn btn-primary">Create Free Account →</Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}