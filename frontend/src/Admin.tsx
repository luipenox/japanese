import React, { useState, useEffect } from 'react';
import api from './api';

interface ScraperStatus {
  status: string;
  current_tag?: string;
  current_page?: number;
  last_word?: string;
  total_words?: number;
  last_update?: string;
}

export default function Admin() {
  const [status, setStatus] = useState<ScraperStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);

  const handleRunScraper = async () => {
    setIsRunning(true);
    try {
      await api.post('/scraper/run');
      alert('Scraper byl úspěšně spuštěn na pozadí.');
    } catch (e) {
      console.error(e);
      alert('Chyba při spouštění scraperu.');
    } finally {
      setIsRunning(false);
    }
  };

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await api.get('/admin/scraper-status');
        setStatus(res.data);
      } catch (e) {
        console.error("Failed to fetch scraper status", e);
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 3000); 
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div style={{ color: 'white', padding: '2rem' }}>Načítám stav systému...</div>;

  return (
    <div className="glass animate-fade-in" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ margin: 0 }}>Administrace systému</h2>
        <button 
          className="btn" 
          onClick={handleRunScraper} 
          disabled={isRunning || status?.status === 'active'}
          style={status?.status === 'active' ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
        >
          {status?.status === 'active' ? 'Scraper již běží...' : '🚀 Spustit Scraper Ručně'}
        </button>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
        <div className="glass" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.03)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Stav Služby</div>
          <div style={{ 
            fontSize: '1.5rem', 
            fontWeight: 700, 
            color: status?.status === 'active' ? '#22c55e' : '#f59e0b' 
          }}>
            {status?.status === 'active' ? '● Běží' : '◌ Odpočívá'}
          </div>
        </div>

        <div className="glass" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.03)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Celkem Slov</div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary)' }}>
            {status?.total_words || 0}
          </div>
        </div>

        <div className="glass" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.03)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Aktuální Tag</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 600 }}>
            {status?.current_tag ? decodeURIComponent(status.current_tag) : '-'}
          </div>
        </div>

        <div className="glass" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.03)' }}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Stránka / Poslední slovo</div>
          <div style={{ fontSize: '1.1rem' }}>
            {status?.current_page ? `Screaching page ${status.current_page}` : ''}
            <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.5rem', color: 'var(--accent)' }}>
                {status?.last_word || '-'}
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '2rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        Poslední aktualizace systému: {status?.last_update ? new Date(status.last_update).toLocaleString() : 'nikdy'}
      </div>
    </div>
  );
}
