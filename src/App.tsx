import { useState } from 'react';
import { CodeNexaChatbot, CURRICULUM_DAYS } from './features/nexabot';
import './App.css';

const SAMPLE_DAYS = [1, 8, 12, 15, 19, 22, 30, 35, 45];

export function App() {
  const [selectedDay, setSelectedDay] = useState<number>(12);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left'>('bottom-right');

  const currentQuest =
    CURRICULUM_DAYS.find((d) => d.day === selectedDay) ?? CURRICULUM_DAYS[0];

  return (
    <div className="cn-demo-page">
      <header className="cn-demo-nav">
        <div className="cn-demo-brand">
          <span className="cn-demo-logo">CN</span>
          <div>
            <strong>CodeNexa</strong>
            <span className="cn-demo-tag">45-Day Python Quest</span>
          </div>
        </div>
        <div className="cn-demo-stats">
          <span>Day {currentQuest.day} / 45</span>
          <span>1,240 XP</span>
        </div>
      </header>

      <main className="cn-demo-main">
        <section className="cn-demo-hero">
          <p className="cn-demo-phase">{currentQuest.phase}</p>
          <h1>
            Day {currentQuest.day}: {currentQuest.topic}
          </h1>
          <p className="cn-demo-lead">
            Preview how <strong>NexaBot</strong> plugs into your existing{' '}
            <strong>CodeNexa</strong> website. Switch the active day, theme, or corner
            position below, then test the tutor widget.
          </p>

          <div className="cn-demo-day-picker">
            {SAMPLE_DAYS.map((day) => (
              <button
                key={day}
                type="button"
                className={`cn-demo-day-btn ${selectedDay === day ? 'active' : ''}`}
                onClick={() => setSelectedDay(day)}
              >
                Day {day}
              </button>
            ))}
          </div>

          <div className="cn-demo-day-picker" style={{ marginTop: 12 }}>
            <button
              type="button"
              className={`cn-demo-day-btn ${theme === 'dark' ? 'active' : ''}`}
              onClick={() => setTheme('dark')}
            >
              Dark Theme
            </button>
            <button
              type="button"
              className={`cn-demo-day-btn ${theme === 'light' ? 'active' : ''}`}
              onClick={() => setTheme('light')}
            >
              Light Theme
            </button>
            <button
              type="button"
              className={`cn-demo-day-btn ${position === 'bottom-right' ? 'active' : ''}`}
              onClick={() => setPosition('bottom-right')}
            >
              Bottom Right
            </button>
            <button
              type="button"
              className={`cn-demo-day-btn ${position === 'bottom-left' ? 'active' : ''}`}
              onClick={() => setPosition('bottom-left')}
            >
              Bottom Left
            </button>
          </div>
        </section>

        <section className="cn-demo-card">
          <h2>Drop-in Feature Import (Copy 1 Folder: src/features/nexabot)</h2>
          <pre className="cn-demo-snippet">
{`import { CodeNexaChatbot } from '@/features/nexabot';

<CodeNexaChatbot
  currentDay={${currentQuest.day}}
  currentTopic="${currentQuest.topic}"
  theme="${theme}"
  position="${position}"
  apiEndpoint="/api/codenexa-chat"
/>`}
          </pre>
        </section>
      </main>

      <CodeNexaChatbot
        currentDay={currentQuest.day}
        currentTopic={currentQuest.topic}
        theme={theme}
        position={position}
        defaultOpen={true}
      />
    </div>
  );
}

export default App;
