
import { useState } from 'react'
import './App.css'

const moods = [
  { name: '开心', emoji: '☀️', color: 'yellow' },
  { name: '平静', emoji: '🌿', color: 'green' },
  { name: '疲惫', emoji: '🌙', color: 'blue' },
  { name: '低落', emoji: '🌧️', color: 'purple' },
]

function App() {
  const [selectedMood, setSelectedMood] = useState('平静')
  const [diary, setDiary] = useState('')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    if (!diary.trim()) {
      alert('先写下一点今天的心情吧。')
      return
    }

    const entry = {
      content: diary,
      mood: selectedMood,
      date: new Date().toISOString(),
    }

    const oldEntries = JSON.parse(
      localStorage.getItem('soulpet-diaries') || '[]'
    )

    localStorage.setItem(
      'soulpet-diaries',
      JSON.stringify([entry, ...oldEntries])
    )

    setSaved(true)
    setDiary('')
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-icon">✦</span>
          <span>SoulPet</span>
          <span className="brand-subtitle">心屿</span>
        </a>

        <nav className="navigation">
          <a className="nav-active" href="#home">我的小岛</a>
          <a href="#diary">心情日记</a>
          <a href="#growth">成长记录</a>
        </nav>

        <div className="user-avatar">♡</div>
      </header>

      <main className="main-content" id="home">
        <section className="welcome-section">
          <div>
            <p className="eyebrow">YOUR LITTLE SAFE PLACE</p>
            <h1>今天也辛苦啦，<span>欢迎回家。</span></h1>
            <p className="welcome-text">
              不必时刻保持完美，在这里，你可以做最真实的自己。
            </p>
          </div>
          <div className="date-label">
            <span>✿</span> 今天，给自己一点时间
          </div>
        </section>

        <section className="hero-card">
          <div className="hero-decoration decoration-one">✧</div>
          <div className="hero-decoration decoration-two">✦</div>

          <div className="pet-info">
            <span className="pet-label">YOUR LITTLE COMPANION</span>
            <h2>这是你的小伙伴，<br />棉花糖。</h2>
            <p className="pet-description">
              今天的我也在这里陪着你。<br />
              无论发生什么，都可以和我说说。
            </p>

            <div className="pet-status">
              <span className="status-dot" />
              <span>正在安静地陪伴你</span>
            </div>

            <div className="growth-area">
              <div className="growth-heading">
                <span>陪伴成长值</span>
                <strong>28 / 100</strong>
              </div>
              <div className="progress-track">
                <div className="progress-value" />
              </div>
              <small>每一次真诚的记录，都是一次成长。</small>
            </div>
          </div>

          <div className="pet-scene">
            <div className="pet-glow" />
            <div className="pet-character">
              <div className="pet-ear ear-left" />
              <div className="pet-ear ear-right" />
              <div className="pet-face">
                <div className="pet-eyes">
                  <i />
                  <i />
                </div>
                <div className="pet-blush blush-left" />
                <div className="pet-blush blush-right" />
                <div className="pet-mouth" />
              </div>
            </div>
            <div className="pet-shadow" />
            <div className="pet-caption">“今天也想听听你的故事。”</div>
          </div>
        </section>

        <section className="mood-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">HOW ARE YOU FEELING?</p>
              <h2>此刻的心情</h2>
            </div>
            <span className="section-note">没有对错，只有真实的你。</span>
          </div>

          <div className="mood-grid">
            {moods.map((mood) => (
              <button
                key={mood.name}
                className={`mood-card ${mood.color} ${
                  selectedMood === mood.name ? 'mood-selected' : ''
                }`}
                onClick={() => {
                  setSelectedMood(mood.name)
                  setSaved(false)
                }}
              >
                <span className="mood-emoji">{mood.emoji}</span>
                <span>{mood.name}</span>
                {selectedMood === mood.name && (
                  <span className="mood-check">✓</span>
                )}
              </button>
            ))}
          </div>
        </section>

        <section className="diary-section" id="diary">
          <div className="diary-heading">
            <div>
              <p className="eyebrow">A MOMENT WITH YOURSELF</p>
              <h2>写下今天的小故事</h2>
            </div>
            <span className="diary-flower">❀</span>
          </div>

          <p className="diary-prompt">
            今天有什么事情让你印象深刻？开心也好，难过也好，都值得被温柔记录。
          </p>

          <textarea
            value={diary}
            onChange={(event) => {
              setDiary(event.target.value)
              setSaved(false)
            }}
            placeholder="亲爱的自己，今天我想说……"
          />

          <div className="diary-footer">
            <span>♡ 你的心事只属于你和你的小岛</span>
            <button className="save-button" onClick={handleSave}>
              {saved ? '已保存 ✓' : '保存今天的心情 →'}
            </button>
          </div>
          {saved && (
            <p className="save-message">小岛已经替你收好这份心情啦。♡</p>
          )}
        </section>

        <footer className="footer">
          <span>✦ SoulPet · 心屿</span>
          <span>让每一种情绪，都有一个温柔的回应。</span>
        </footer>
      </main>
    </div>
  )
}

export default App
