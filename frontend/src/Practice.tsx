import React, { useState, useEffect } from 'react';
import api from './api';
import { toHiragana, toRomaji } from 'wanakana';

interface Word {
  id: string;
  kanji: string;
  hiragana: string;
  czech_meaning: string;
  context: string;
}

export default function Practice() {
  const [words, setWords] = useState<Word[]>([]);
  const [currentWord, setCurrentWord] = useState<Word | null>(null);
  const [loading, setLoading] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info', msg: string } | null>(null);
  const [mode, setMode] = useState<'voice' | 'typing'>('typing');
  const [userInput, setUserInput] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchWords();
  }, []);

  const fetchWords = async () => {
    try {
      const res = await api.get('/words');
      setWords(res.data);
      if (res.data.length > 0) {
        pickRandomWord(res.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const pickRandomWord = (wordList: Word[]) => {
    const random = wordList[Math.floor(Math.random() * wordList.length)];
    setCurrentWord(random);
    setFeedback(null);
    setUserInput('');
    setAudioUrl(null);
  };

  const checkAnswer = (input: string) => {
    if (!currentWord) return;
    
    const trimInput = input.trim().toLowerCase();
    const normalizedInput = toHiragana(trimInput);
    const correctAnswer = toHiragana(currentWord.hiragana.trim().toLowerCase());
    const correctRomaji = toRomaji(currentWord.hiragana);

    // Matches if: 
    // 1. Transcript matches Hiragana reading
    // 2. Transcript matches Romaji
    // 3. Transcript matches exactly the Kanji (happens when the voice engine is smart)
    if (normalizedInput === correctAnswer || 
        trimInput === correctRomaji.toLowerCase() || 
        trimInput === currentWord.kanji.toLowerCase()) {
      setFeedback({ type: 'success', msg: `Správně! ${currentWord.kanji} se čte jako ${currentWord.hiragana} (${correctRomaji}).` });
      
      // Verbal confirmation
      playText("正解!"); // "Seikai!" (Correct!) in Japanese
    } else {
      setFeedback({ type: 'error', msg: `Zkuste to znovu. Vaše zadání: "${input}"` });
    }
  };

  const startListening = async () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Váš prohlížeč nepodporuje rozpoznávání řeči. Použijte prosím psaní.');
      setMode('typing');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const audioChunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        stream.getTracks().forEach(track => track.stop());
      };

      const recognition = new SpeechRecognition();
      recognition.lang = 'ja-JP';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setAudioUrl(null);
        mediaRecorder.start();
      };

      recognition.onend = () => {
        setIsListening(false);
        mediaRecorder.stop();
      };

      recognition.onerror = () => {
        setIsListening(false);
        mediaRecorder.stop();
        setFeedback({ type: 'error', msg: 'Nepodařilo se zachytit zvuk. Zkuste to znovu.' });
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setUserInput(transcript);
        checkAnswer(transcript);
      };

      recognition.start();
    } catch (e) {
      console.error(e);
      setFeedback({ type: 'error', msg: 'Přístup k mikrofonu byl odmítnut.' });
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

  if (loading) return <div>Příprava cvičení...</div>;
  if (words.length === 0) return (
    <div className="glass" style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Procvičování</h2>
        <p>Nemáte ve slovníku žádná slova. Přidejte si nějaká, abyste mohli trénovat!</p>
    </div>
  );

  return (
    <div className="glass animate-fade-in" style={{ padding: '2rem', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '1rem' }}>Jak se to čte?</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Podívejte se na znak a přečtěte ho nahlas nebo napište jeho čtení.</p>

      {currentWord && (
        <div style={{ marginBottom: '2.5rem', position: 'relative' }}>
          <button 
            onClick={() => playText(currentWord.kanji)}
            style={{ 
              position: 'absolute', 
              top: '0', 
              right: '10%',
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid var(--primary)',
              borderRadius: '50%',
              width: '40px',
              height: '40px',
              cursor: 'pointer',
              color: 'white',
              fontSize: '1.2rem'
            }}
            title="Poslechnout si výslovnost"
          >
            🔊
          </button>
          <div style={{ fontSize: '5rem', fontWeight: 900, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
            {currentWord.kanji}
          </div>
          <div style={{ color: 'var(--primary)', fontStyle: 'italic' }}>
            Význam: {currentWord.czech_meaning}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <button className={`btn ${mode === 'typing' ? '' : 'btn-secondary'}`} onClick={() => setMode('typing')}>Psaní</button>
            <button className={`btn ${mode === 'voice' ? '' : 'btn-secondary'}`} onClick={() => setMode('voice')}>Hlasem 🎤</button>
        </div>

        {mode === 'typing' ? (
          <div style={{ display: 'flex', gap: '0.5rem', width: '100%', maxWidth: '400px' }}>
            <input 
              type="text" 
              className="input" 
              placeholder="Napište čtení (hiragana nebo romaji)..." 
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && checkAnswer(userInput)}
            />
            <button className="btn" onClick={() => checkAnswer(userInput)}>Ověřit</button>
          </div>
        ) : (
          <button 
            className={`btn ${isListening ? 'btn-danger' : 'btn-primary'}`} 
            onClick={startListening}
            disabled={isListening}
            style={{ padding: '1.5rem 3rem', borderRadius: '50px', fontSize: '1.2rem', boxShadow: isListening ? '0 0 20px rgba(239, 68, 68, 0.5)' : '' }}
          >
            {isListening ? 'Poslouchám... 🎤' : 'Klikněte a přečtěte 🎤'}
          </button>
        )}

        {audioUrl && (
          <div style={{ marginTop: '1rem' }}>
            <button 
              className="btn btn-secondary" 
              onClick={() => {
                const audio = new Audio(audioUrl);
                audio.play();
              }}
              style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
            >
              ▶️ Přehrát můj pokus zaznamenaný mikrofonem
            </button>
          </div>
        )}

        {feedback && (
          <div style={{ 
            marginTop: '2rem', 
            padding: '1rem', 
            borderRadius: '12px', 
            width: '100%',
            background: feedback.type === 'success' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
            color: feedback.type === 'success' ? '#4ade80' : '#f87171',
            border: `1px solid ${feedback.type === 'success' ? '#22c55e' : '#ef4444'}`
          }}>
            {feedback.msg}
          </div>
        )}

        <button className="btn btn-secondary" style={{ marginTop: '2rem' }} onClick={() => pickRandomWord(words)}>
          Přeskočit / Další
        </button>
      </div>
    </div>
  );
}
