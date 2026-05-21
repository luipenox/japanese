import React, { useState, useEffect } from 'react';
import api from './api';
import { toRomaji } from 'wanakana';

interface Word {
  id: string;
  kanji: string;
  hiragana: string;
  czech_meaning: string;
  context: string;
}

export default function Dictionary() {
  const [words, setWords] = useState<Word[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showConfirm, setShowConfirm] = useState<string | null>(null);

  useEffect(() => {
    fetchWords();
  }, []);

  const fetchWords = async () => {
    try {
      const res = await api.get('/words');
      setWords(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const removeWord = async (id: string) => {
    try {
      await api.delete(`/words/${id}`);
      fetchWords();
      setShowConfirm(null);
    } catch (e) {
      console.error(e);
    }
  };

  const playText = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.8;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  };

  const filteredWords = words.filter(w => 
    w.kanji.toLowerCase().includes(searchTerm.toLowerCase()) || 
    w.hiragana.toLowerCase().includes(searchTerm.toLowerCase()) || 
    w.czech_meaning.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem' }}>
        <div>
          <h2 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '1rem' }}>Moje studijní cesta</h2>
          <p style={{ color: 'var(--text-muted)' }}>Máte uloženo {words.length} slovíček k procvičování.</p>
        </div>
        <div style={{ width: '350px' }}>
          <input 
            type="text" 
            className="search-input" 
            placeholder="Hledat ve slovníčku..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
        </div>
      </div>

      <div className="glass" style={{ background: 'var(--bg-card)', borderRadius: '24px', border: '1px solid var(--border)', overflow: 'hidden' }}>
        <table className="dictionary-table">
          <thead>
            <tr>
              <th>Kandži</th>
              <th>Čtení</th>
              <th>Význam</th>
              <th>Příklad užití</th>
              <th>Akce</th>
            </tr>
          </thead>
          <tbody>
            {filteredWords.map(word => (
              <tr key={word.id} style={{ transition: 'var(--transition)' }}>
                <td style={{ width: '150px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ fontSize: '2rem', fontWeight: 800 }}>{word.kanji}</div>
                    <button className="btn-icon" style={{ width: '32px', height: '32px' }} onClick={() => playText(word.kanji)}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
                    </button>
                  </div>
                </td>
                <td style={{ width: '160px' }}>
                  <div style={{ fontWeight: 600, color: 'var(--primary)' }}>{word.hiragana}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{toRomaji(word.hiragana)}</div>
                </td>
                <td style={{ fontWeight: 600, width: '200px' }}>{word.czech_meaning}</td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                  {word.context}
                </td>
                <td style={{ width: '100px', textAlign: 'right' }}>
                  <button 
                    className="btn-icon" 
                    onClick={() => setShowConfirm(word.id)}
                    style={{ color: '#f43f5e', borderColor: 'transparent' }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showConfirm && (
        <div className="modal-overlay">
          <div className="word-focus-card" style={{ maxWidth: '400px', padding: '3rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Opravdu smazat?</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem' }}>Slovíčko bude trvale odstraněno z vaší cesty.</p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="search-input" onClick={() => setShowConfirm(null)} style={{ padding: '12px' }}>Zrušit</button>
              <button className="btn-primary" style={{ background: '#f43f5e', color: 'white' }} onClick={() => removeWord(showConfirm)}>Smazat</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
