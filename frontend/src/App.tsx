import React, { useEffect, useState } from 'react';
import { api, setToken } from './api';
import Board from './components/Board';

function App() {
  const [token, setTok] = useState<string | null>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [projectId, setProjectId] = useState<string | null>(null);

  useEffect(() => {
    const t = localStorage.getItem('token');
    if (t) { setTok(t); setToken(t); fetchProjects(); }
  }, []);

  async function fetchProjects() {
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
      if (res.data.length > 0 && !projectId) setProjectId(res.data[0].id);
    } catch (e) {
      console.error(e);
    }
  }

  async function loginDemo() {
    // simple demo user creation/login flow:
    try {
      await api.post('/auth/register', { username: 'demo', email: 'demo@x.com', password: 'demo', orgName: 'DemoOrg' });
    } catch (e) { /* ignore if exists */ }
    const r = await api.post('/auth/login', { usernameOrEmail: 'demo', password: 'demo' });
    const t = r.data.token;
    localStorage.setItem('token', t);
    setTok(t);
    setToken(t);
    fetchProjects();
  }

  if (!token) {
    return <div style={{padding:20}}>
      <h2>Jira-Lite (MVP)</h2>
      <p>Click demo to create demo user/login</p>
      <button onClick={loginDemo}>Demo Login</button>
    </div>;
  }

  return (
    <div style={{padding:20}}>
      <h2>Jira-Lite</h2>
      <div style={{display:'flex', gap:12}}>
        <div style={{minWidth:200}}>
          <h3>Projects</h3>
          <ul>
            {projects.map(p => <li key={p.id}><button onClick={()=>setProjectId(p.id)}>{p.name}</button></li>)}
          </ul>
        </div>
        <div style={{flex:1}}>
          {projectId ? <Board projectId={projectId} /> : <div>Select a project</div>}
        </div>
      </div>
    </div>
  );
}

export default App;

