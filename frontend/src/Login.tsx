import React, { useState } from 'react';
import api from './api';

interface LoginProps {
  onLogin: (token: string, user: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await api.post('/register', { email, password });
        // Auto login
        const res = await api.post('/login', new URLSearchParams({ username: email, password }), {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });
        onLogin(res.data.access_token, email);
      } else {
        const res = await api.post('/login', new URLSearchParams({ username: email, password }), {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });
        onLogin(res.data.access_token);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Chyba při přihlášení');
    }
  };

  return (
    <div className="glass" style={{ maxWidth: '400px', margin: '4rem auto', padding: '2rem' }}>
      <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
        {isRegister ? 'Registrace' : 'Přihlášení'}
      </h2>
      {error && <div className="error-msg">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label>Email</label>
          <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div className="input-group">
          <label>Heslo</label>
          <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
          <button className="btn" type="submit">
            {isRegister ? 'Zaregistrovat' : 'Přihlásit'}
          </button>
          <button className="btn btn-secondary" type="button" onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Mám už účet (Přihlásit)' : 'Nemám účet (Registrace)'}
          </button>
        </div>
      </form>
    </div>
  );
}
