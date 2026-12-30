import { useState } from 'react';
import { RotateCcw, Sparkles, CheckCircle2, Trophy, Star } from 'lucide-react';
import { BIBLE_TRIVIA_QUESTIONS } from '../data/bibleWorldData';
import { playSoftPop, playSparkleChime, playPraiseMelody } from '../utils/soundEffects';

export default function BibleTriviaGame({ soundEnabled, onWin }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [done, setDone] = useState(false);

  const total = BIBLE_TRIVIA_QUESTIONS.length;
  const current = BIBLE_TRIVIA_QUESTIONS[idx];

  const handleAnswer = (optIdx) => {
    if (picked !== null) return;
    setPicked(optIdx);
    if (optIdx === current.correct) {
      playSparkleChime(soundEnabled);
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      playSoftPop(soundEnabled);
      setStreak(0);
    }
  };

  const handleNext = () => {
    playSoftPop(soundEnabled);
    if (idx + 1 >= total) {
      setDone(true);
      const finalScore = score;
      if (finalScore >= 4) {
        playPraiseMelody(soundEnabled);
        onWin?.();
      }
      return;
    }
    setIdx((i) => i + 1);
    setPicked(null);
  };

  const reset = () => {
    playSoftPop(soundEnabled);
    setIdx(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setDone(false);
  };

  const starsEarned = score >= 5 ? 3 : score >= 3 ? 2 : 1;

  if (done) {
    return (
      <div className="arcade-pane">
        <div className="game-victory">
          <div className="game-victory__trophy">
            <Trophy size={36} color="#d97706" />
          </div>
          <h3 className="game-victory__title">
            {score >= 4 ? 'Awesome Bible Trivia Hero!' : 'Great Try, Little Learner!'}
          </h3>
          <div className="game-victory__stars">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                size={26}
                fill={n <= starsEarned ? '#fbbf24' : 'transparent'}
                color={n <= starsEarned ? '#d97706' : '#cbd5e1'}
              />
            ))}
          </div>
          <p className="game-victory__summary">
            You scored <strong>{score} / {total}</strong>!
            {score >= 4 ? ' 🎉 You unlocked the Trivia Hero star!' : ' Get 4/5 to unlock the Trivia Hero star!'}
          </p>
          <button className="sparkle-btn" onClick={reset}>
            <RotateCcw size={16} /> Play Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="arcade-pane">
      <div className="trivia-top">
        <div className="trivia-dots" aria-label={`Question ${idx + 1} of ${total}`}>
          {BIBLE_TRIVIA_QUESTIONS.map((_, qIdx) => (
            <span
              key={qIdx}
              className={`trivia-dot ${qIdx < idx ? 'trivia-dot--done' : ''} ${
                qIdx === idx ? 'trivia-dot--active' : ''
              }`}
            />
          ))}
        </div>
        <div className="game-stats">
          <span className="game-stat-pill">Score {score}/{total}</span>
          {streak >= 2 && (
            <span className="game-stat-pill game-stat-pill--best">
              🔥 {streak} streak
            </span>
          )}
        </div>
      </div>

      <div className="trivia-question-card">
        <span className="story-card__badge">Question {idx + 1} of {total}</span>
        <h3 className="trivia-question-text">{current.q}</h3>
      </div>

      <div className="quiz-options">
        {current.options.map((opt, optIdx) => {
          const isSelected = picked === optIdx;
          const isRight = optIdx === current.correct;
          let cls = 'quiz-btn';
          if (picked !== null) {
            if (isRight) cls += ' quiz-btn--correct';
            else if (isSelected) cls += ' quiz-btn--wrong';
          }
          return (
            <button
              key={opt}
              className={cls}
              onClick={() => handleAnswer(optIdx)}
            >
              <span>{opt}</span>
              {picked !== null && isRight && <CheckCircle2 size={18} />}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="trivia-reveal">
          <p
            className={`quiz-feedback ${
              picked === current.correct ? 'quiz-feedback--good' : 'quiz-feedback--try'
            }`}
          >
            {picked === current.correct ? '🎉 ' : '💡 '}
            {current.note}
          </p>
          <button className="sparkle-btn" onClick={handleNext}>
            <Sparkles size={16} />
            {idx + 1 >= total ? 'See My Score!' : 'Next Question'}
          </button>
        </div>
      )}

      <div className="passport-footer">
        <span className="passport-cheer">
          <Sparkles size={14} /> Score 4/5 or higher to win the Trivia Hero star!
        </span>
      </div>
    </div>
  );
}
