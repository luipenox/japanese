import React from 'react';

const hiraganaData = [
  { kana: 'あ', romaji: 'a' }, { kana: 'い', romaji: 'i' }, { kana: 'う', romaji: 'u' }, { kana: 'え', romaji: 'e' }, { kana: 'お', romaji: 'o' },
  { kana: 'か', romaji: 'ka' }, { kana: 'き', romaji: 'ki' }, { kana: 'く', romaji: 'ku' }, { kana: 'け', romaji: 'ke' }, { kana: 'こ', romaji: 'ko' },
  { kana: 'さ', romaji: 'sa' }, { kana: 'し', romaji: 'shi' }, { kana: 'す', romaji: 'su' }, { kana: 'せ', romaji: 'se' }, { kana: 'そ', romaji: 'so' },
  { kana: 'た', romaji: 'ta' }, { kana: 'ち', romaji: 'chi' }, { kana: 'つ', romaji: 'tsu' }, { kana: 'て', romaji: 'te' }, { kana: 'と', romaji: 'to' },
  { kana: 'な', romaji: 'na' }, { kana: 'に', romaji: 'ni' }, { kana: 'ぬ', romaji: 'nu' }, { kana: 'ね', romaji: 'ne' }, { kana: 'の', romaji: 'no' },
  { kana: 'は', romaji: 'ha' }, { kana: 'ひ', romaji: 'hi' }, { kana: 'ふ', romaji: 'fu' }, { kana: 'へ', romaji: 'he' }, { kana: 'ほ', romaji: 'ho' },
  { kana: 'ま', romaji: 'ma' }, { kana: 'み', romaji: 'mi' }, { kana: 'む', romaji: 'mu' }, { kana: 'め', romaji: 'me' }, { kana: 'も', romaji: 'mo' },
  { kana: 'や', romaji: 'ya' }, { kana: '', romaji: '' }, { kana: 'ゆ', romaji: 'yu' }, { kana: '', romaji: '' }, { kana: 'よ', romaji: 'yo' },
  { kana: 'ら', romaji: 'ra' }, { kana: 'り', romaji: 'ri' }, { kana: 'る', romaji: 'ru' }, { kana: 'れ', romaji: 're' }, { kana: 'ろ', romaji: 'ro' },
  { kana: 'わ', romaji: 'wa' }, { kana: '', romaji: '' }, { kana: '', romaji: '' }, { kana: '', romaji: '' }, { kana: 'を', romaji: 'wo' },
  { kana: 'ん', romaji: 'n' }, { kana: '', romaji: '' }, { kana: '', romaji: '' }, { kana: '', romaji: '' }, { kana: '', romaji: '' }
];

export default function Hiragana() {
  const playKana = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      utterance.rate = 0.9; // Slightly slower for clarity
      window.speechSynthesis.cancel(); // Abort previous to avoid overlap
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="glass animate-fade-in" style={{ padding: '2rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>Přehled Hiragany (五十音)</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', textAlign: 'center' }}>Klikněte na jakýkoliv znak pro poslech výslovnosti 🔊</p>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(5, 1fr)', 
        gap: '1rem',
        maxWidth: '600px',
        margin: '0 auto'
      }}>
        {hiraganaData.map((item, index) => (
          <div 
            key={index} 
            className={item.kana ? "glass" : ""} 
            onClick={() => item.kana && playKana(item.kana)}
            style={{ 
              padding: '1rem', 
              textAlign: 'center',
              minHeight: '80px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              cursor: item.kana ? 'pointer' : 'default',
              background: item.kana ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
              border: item.kana ? '1px solid var(--glass-border)' : 'none',
              transition: 'transform 0.2s, background 0.2s'
            }}
            onMouseEnter={(e) => { if(item.kana) e.currentTarget.style.transform = 'scale(1.05)'; }}
            onMouseLeave={(e) => { if(item.kana) e.currentTarget.style.transform = 'scale(1)'; }}
          >
            {item.kana && (
              <>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)' }}>{item.kana}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{item.romaji}</div>
              </>
            )}
          </div>
        ))}
      </div>
      
      <div style={{ marginTop: '3rem' }}>
        <h3 style={{ marginBottom: '1.5rem' }}>Doplňkové znaky (Dakuten)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '1rem' }}>
            {[
                {k:'が', r:'ga'}, {k:'ぎ', r:'gi'}, {k:'ぐ', r:'gu'}, {k:'げ', r:'ge'}, {k:'ご', r:'go'},
                {k:'ざ', r:'za'}, {k:'じ', r:'ji'}, {k:'ず', r:'zu'}, {k:'ぜ', r:'ze'}, {k:'ぞ', r:'zo'},
                {k:'だ', r:'da'}, {k:'ぢ', r:'ji'}, {k:'づ', r:'zu'}, {k:'で', r:'de'}, {k:'ど', r:'do'},
                {k:'ば', r:'ba'}, {k:'び', r:'bi'}, {k:'ぶ', r:'bu'}, {k:'べ', r:'be'}, {k:'ぼ', r:'bo'},
                {k:'ぱ', r:'pa'}, {k:'ぴ', r:'pi'}, {k:'ぷ', r:'pu'}, {k:'ぺ', r:'pe'}, {k:'ぽ', r:'po'}
            ].map((item, i) => (
                <div 
                  key={i} 
                  className="glass" 
                  onClick={() => playKana(item.k)}
                  style={{ 
                    padding: '0.8rem', 
                    textAlign: 'center', 
                    background: 'rgba(255, 255, 255, 0.03)', 
                    cursor: 'pointer',
                    transition: 'transform 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                    <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--accent)' }}>{item.k}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{item.r}</div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
}
