import { useState, useEffect } from 'react';

const API_BASE = 'https://queue-easy.onrender.com';

function App() {
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [appointments, setAppointments] = useState([]);

  // Auth State
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState('home'); // home, login, register, dashboard
  const [roleContext, setRoleContext] = useState(null); // 'PATIENT' or 'DOCTOR'

  // Forms
  const [loginEmail, setLoginEmail] = useState('');
  const [regUser, setRegUser] = useState({ name: '', email: '', password: 'password' });
  const [newAppt, setNewAppt] = useState({ serviceId: '', date: '' });
  const [newService, setNewService] = useState({ name: '', description: '' });

  const fetchData = async () => {
    try {
      const [uRes, sRes, aRes] = await Promise.all([
        fetch(`${API_BASE}/users`),
        fetch(`${API_BASE}/services`),
        fetch(`${API_BASE}/appointments`)
      ]);
      setUsers(await uRes.json());
      setServices(await sRes.json());
      setAppointments(await aRes.json());
    } catch (err) {
      console.error("Fetch failed", err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    const user = users.find(u => u.email === loginEmail);
    if (!user) {
      return alert("Account not found! Please register first.");
    }
    if (user.role !== roleContext && !(user.role === 'USER' && roleContext === 'PATIENT')) {
      return alert(`This account is registered as a ${user.role}. Please log in from the correct portal!`);
    }
    setCurrentUser(user);
    setView('dashboard');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    await fetch(`${API_BASE}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...regUser, role: roleContext })
    });
    setRegUser({ name: '', email: '', password: 'password' });
    setView('login');
    fetchData();
    alert(`Registered successfully as a ${roleContext}! You can now login.`);
  };

  const handleBookAppt = async (e) => {
    e.preventDefault();
    if (!newAppt.serviceId || !newAppt.date) return alert("Select service and date");
    await fetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUser.id,
        serviceId: newAppt.serviceId,
        date: newAppt.date
      })
    });
    setNewAppt({ serviceId: '', date: '' });
    fetchData();
    alert("Token requested!");
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    await fetch(`${API_BASE}/services`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newService)
    });
    setNewService({ name: '', description: '' });
    fetchData();
  };

  const updateApptStatus = async (id, status) => {
    await fetch(`${API_BASE}/appointments/${id}?status=${status}`, {
      method: 'PUT'
    });
    fetchData();
  };

  const logout = () => {
    setCurrentUser(null);
    setView('home');
    setRoleContext(null);
    setLoginEmail('');
  };

  const navigateHome = () => {
    setView('home');
    setRoleContext(null);
  };

  // ----------------------------------------------------
  // VIEWS
  // ----------------------------------------------------

  if (view === 'home') {
    return (
      <>
        <h1>Welcome to QueueEasy</h1>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '1.2rem', marginBottom: '3rem' }}>
          Please select your role to proceed to the portal
        </p>
        
        <div className="home-container">
          <div className="role-card" onClick={() => { setRoleContext('PATIENT'); setView('login'); }}>
            <h2>⚕️ Patient Portal</h2>
            <p>Book tokens, view your appointments</p>
          </div>
          
          <div className="role-card" onClick={() => { setRoleContext('DOCTOR'); setView('login'); }}>
            <h2>🩺 Doctor Portal</h2>
            <p>Manage services, patients, and clinic queue</p>
          </div>
        </div>
      </>
    );
  }

  if (view === 'login') {
    const isDoc = roleContext === 'DOCTOR';
    return (
      <>
        <h1>QueueEasy <span>{isDoc ? 'Doctor Login' : 'Patient Login'}</span></h1>
        <div className="auth-container">
          <div className="glass-panel">
            <h2>Welcome Back</h2>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" required value={loginEmail} onChange={e => setLoginEmail(e.target.value)} placeholder={isDoc ? "doctor@clinic.com" : "patient@example.com"} />
              </div>
              <button type="submit" style={isDoc ? { background: '#2563eb' } : {}}>Sign In</button>
            </form>
            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center' }}>
              <a href="#" onClick={(e) => { e.preventDefault(); setView('register'); }} style={{ color: 'var(--accent-color)', textDecoration: 'none', fontWeight: '500' }}>
                Need an account? Register Here
              </a>
              <a href="#" onClick={(e) => { e.preventDefault(); navigateHome(); }} style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>
                &larr; Back to Selection
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (view === 'register') {
    const isDoc = roleContext === 'DOCTOR';
    return (
      <>
        <h1>QueueEasy <span>{isDoc ? 'Doctor Registration' : 'Patient Registration'}</span></h1>
        <div className="auth-container">
          <div className="glass-panel">
            <h2>Create Account</h2>
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" required value={regUser.name} onChange={e => setRegUser({...regUser, name: e.target.value})} placeholder={isDoc ? "Dr. John Doe" : "Alice Smith"} />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" required value={regUser.email} onChange={e => setRegUser({...regUser, email: e.target.value})} placeholder={isDoc ? "doctor@clinic.com" : "alice@example.com"} />
              </div>
              <button type="submit" style={isDoc ? { background: '#2563eb' } : {}}>Create Account</button>
            </form>
            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center' }}>
              <a href="#" onClick={(e) => { e.preventDefault(); setView('login'); }} style={{ color: 'var(--accent-color)', textDecoration: 'none', fontWeight: '500' }}>
                Already have an account? Login
              </a>
              <a href="#" onClick={(e) => { e.preventDefault(); navigateHome(); }} style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>
                &larr; Back to Selection
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Dashboard View
  const isDoctor = currentUser?.role === 'DOCTOR';
  
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ margin: 0 }}>QueueEasy <span>{isDoctor ? 'Doctor Dashboard' : 'Patient Dashboard'}</span></h1>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', background: 'var(--glass-bg)', padding: '0.75rem 1.5rem', borderRadius: '50px', border: '1px solid var(--glass-border)' }}>
          <span style={{ fontWeight: '500' }}>Welcome, {currentUser?.name}</span>
          <button className="btn-small btn-danger" onClick={logout} style={{ width: 'auto', padding: '0.4rem 1.2rem', borderRadius: '50px' }}>Sign Out</button>
        </div>
      </div>

      <div className="container" style={{ gridTemplateColumns: isDoctor ? '1fr 2fr' : '1fr 2fr' }}>
        
        {isDoctor ? (
          <>
            {/* ---------------- DOCTOR DASHBOARD ---------------- */}
            <div className="glass-panel delay-1">
              <h2>Add Medical Service</h2>
              <form onSubmit={handleAddService}>
                <div className="form-group">
                  <label>Service Name (e.g. Cardiology)</label>
                  <input type="text" required value={newService.name} onChange={e => setNewService({...newService, name: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <input type="text" required value={newService.description} onChange={e => setNewService({...newService, description: e.target.value})} />
                </div>
                <button type="submit" style={{ background: '#2563eb' }}>Publish Service</button>
              </form>
            </div>

            <div className="glass-panel delay-2">
              <h2>Service Queue Manager</h2>
              <div className="list-container" style={{ maxHeight: '500px' }}>
                {appointments.map(a => {
                  const uName = users.find(u => u.id === a.userId)?.name || "Unknown Patient";
                  const sName = services.find(s => s.id === a.serviceId)?.name || "Unknown Service";
                  return (
                    <div key={a.id} className="list-item">
                      <div className="list-item-header">
                        <span className="list-item-title">Token #{a.queueNumber} - Patient: {uName}</span>
                        <span className={`badge ${a.status ? a.status.toLowerCase() : ''}`}>{a.status}</span>
                      </div>
                      <div className="list-item-subtitle">{sName} | Date: {a.date}</div>
                      
                      {a.status === 'PENDING' && (
                        <div className="action-buttons" style={{ marginTop: '0.75rem' }}>
                          <button className="btn-small btn-success" onClick={() => updateApptStatus(a.id, 'ACCEPTED')}>Accept</button>
                          <button className="btn-small btn-danger" onClick={() => updateApptStatus(a.id, 'REJECTED')}>Reject</button>
                        </div>
                      )}
                    </div>
                  )
                }).reverse()}
                {appointments.length === 0 && <div className="list-item-subtitle" style={{textAlign: 'center', marginTop: '1rem'}}>No patients in queue currently.</div>}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* ---------------- PATIENT DASHBOARD ---------------- */}
            <div className="glass-panel delay-1">
              <h2>Book Token</h2>
              <form onSubmit={handleBookAppt}>
                <div className="form-group">
                  <label>Clinical Service</label>
                  <select required value={newAppt.serviceId} onChange={e => setNewAppt({...newAppt, serviceId: e.target.value})}>
                    <option value="">Choose a service...</option>
                    {services.map(s => <option key={s.id} value={s.id}>{s.name} - {s.description}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Schedule Date</label>
                  <input type="date" required value={newAppt.date} onChange={e => setNewAppt({...newAppt, date: e.target.value})} />
                </div>
                <button type="submit" style={{ background: 'linear-gradient(to right, #10b981, #059669)' }}>Generate Token</button>
              </form>
            </div>

            <div className="glass-panel delay-2">
              <h2>My Registered Tokens</h2>
              <div className="list-container" style={{ maxHeight: '500px' }}>
                {appointments.filter(a => a.userId === currentUser.id).map(a => {
                  const sName = services.find(s => s.id === a.serviceId)?.name || "Unknown Service";
                  return (
                    <div key={a.id} className="list-item" style={{ borderLeft: '4px solid var(--accent-color)' }}>
                      <div className="list-item-header">
                        <span className="list-item-title" style={{ fontSize: '1.4rem', color: 'var(--text-main)' }}>Token #{a.queueNumber}</span>
                        <span className={`badge ${a.status ? a.status.toLowerCase() : ''}`}>{a.status}</span>
                      </div>
                      <div className="list-item-subtitle" style={{ fontSize: '1.1rem', marginTop: '0.5rem', color: '#cbd5e1' }}>{sName}</div>
                      <div className="list-item-subtitle" style={{ marginTop: '0.25rem' }}>Scheduled for: {a.date}</div>
                    </div>
                  )
                }).reverse()}
                {appointments.filter(a => a.userId === currentUser.id).length === 0 && (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>You do not have any pending tokens.</div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default App;
