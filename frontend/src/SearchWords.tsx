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

export default function SearchWords() {
  const [globalWords, setGlobalWords] = useState<Word[]>([]);
  const [addedWords, setAddedWords] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [globalRes, myRes] = await Promise.all([
        api.get('/global-words'),
        api.get('/words')
      ]);
      setGlobalWords(globalRes.data);
      const myKanji = myRes.data.map((w: any) => w.kanji);
      setAddedWords(new Set(myKanji));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const addToMyDictionary = async (word: Word) => {
    try {
      await api.post('/words', {
        kanji: word.kanji,
        hiragana: word.hiragana,
        czech_meaning: word.czech_meaning,
        context: word.context
      });
      setAddedWords(prev => new Set(prev).add(word.kanji));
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

  const filteredWords = globalWords.filter(w => 
    w.kanji.toLowerCase().includes(searchTerm.toLowerCase()) || 
    w.hiragana.toLowerCase().includes(searchTerm.toLowerCase()) || 
    w.czech_meaning.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-fade-up">
      <div style={{ marginBottom: '5rem' }}> {/* Increased margin */}
        <h2 style={{ fontSize: '2.8rem', fontWeight: 800, marginBottom: '1.2rem' }}>Knihovna slovíček</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '3rem', fontSize: '1.1rem' }}>Objevujte nová slovíčka a rozšiřujte svou studijní cestu.</p>
        <div style={{ position: 'relative', maxWidth: '650px' }}>
          <input 
            type="text" 
            className="search-input" 
            placeholder="Hledat slovíčko, čtení nebo význam..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
          <span style={{ position: 'absolute', right: '25px', top: '16px', fontSize: '1.2rem', opacity: 0.3 }}>🔍</span>
        </div>
      </div>

      {loading ? (
         <div style={{ padding: '6rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '1.2rem' }}>Synchronizace s databází...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '3rem' }}> {/* Increased gap to 3rem */}
          {filteredWords.map(word => (
            <div key={word.id} className="learning-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div className="word-kanji">{word.kanji}</div>
                <button className="btn-icon" onClick={() => playText(word.kanji)}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
                </button>
              </div>
              
              <div>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.4rem' }}>{word.hiragana}</div>
                <div style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>{toRomaji(word.hiragana)}</div>
              </div>

              <div style={{ color: 'white', fontSize: '1.1rem', fontWeight: 500, lineHeight: '1.5' }}>
                {word.czech_meaning}
              </div>

              <button 
                className="btn-icon" 
                onClick={() => !addedWords.has(word.kanji) && addToMyDictionary(word)}
                style={{ 
                    alignSelf: 'flex-end', 
                    marginTop: 'auto',
                    background: addedWords.has(word.kanji) ? 'var(--primary)' : 'rgba(255, 255, 255, 0.03)',
                    color: addedWords.has(word.kanji) ? '#121417' : 'var(--primary)',
                    cursor: addedWords.has(word.kanji) ? 'default' : 'pointer',
                    borderColor: addedWords.has(word.kanji) ? 'var(--primary)' : 'var(--border)'
                }}
                title={addedWords.has(word.kanji) ? "Již uloženo" : "Přidat ke studiu"}
              >
                {addedWords.has(word.kanji) ? (
                  <svg className="animate-pop" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                ) : (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
