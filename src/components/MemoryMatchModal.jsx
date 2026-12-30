import { useState, useEffect, useRef, useCallback } from 'react';
import { X, RotateCcw, Sparkles, Trophy, Star } from 'lucide-react';
import { MEMORY_GAME_PAIRS } from '../data/bibleWorldData';
import {
  playSoftPop,
  playHarpNote,
  playPraiseMelody,
} from '../utils/soundEffects';

const BEST_STORAGE_KEY = 'bible_learners_memory_best_v1';

function loadBestScores() {
  try {
    const raw = window.localStorage.getItem(BEST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function buildDeck(pairCount) {
  const chosen = MEMORY_GAME_PAIRS.slice(0, pairCount);
  const deck = [];
  chosen.forEach((pair) => {
    deck.push({ ...pair, uid: `${pair.id}-a` });
    deck.push({ ...pair, uid: `${pair.id}-b` });
  });
  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

const MATCH_NOTES = [329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

export default function MemoryMatchModal({
  open,
  isNight,
  soundEnabled,
  onWin,
  onClose,
}) {
  const [difficulty, setDifficulty] = useState('easy'); // easy: 4 pairs, fun: 6 pairs
  const pairCount = difficulty === 'easy' ? 4 : 6;

  const [cards, setCards] = useState(() => buildDeck(4));
  const [flipped, setFlipped] = useState([]); // uids currently face up for comparison
  const [matchedIds, setMatchedIds] = useState([]); // pair ids matched
  const [moves, setMoves] = useState(0);
  const [lastMatch, setLastMatch] = useState(null);
  const [won, setWon] = useState(false);
  const [bestScores, setBestScores] = useState(loadBestScores);

  const lockRef = useRef(false);
  const timerRef = useRef(null);

  const clearPendingTimer = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPendingTimer();
  }, []);

  const startNewGame = useCallback((mode) => {
    clearPendingTimer();
    lockRef.current = false;
    const targetMode = mode || difficulty;
    const count = targetMode === 'easy' ? 4 : 6;
    setDifficulty(targetMode);
    setCards(buildDeck(count));
    setFlipped([]);
    setMatchedIds([]);
    setMoves(0);
    setLastMatch(null);
    setWon(false);
  }, [difficulty]);

  if (!open) return null;

  const handleCardClick = (card) => {
    if (lockRef.current || won) return;
    if (matchedIds.includes(card.id)) return;
    if (flipped.includes(card.uid)) return;

    playSoftPop(soundEnabled);
    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length < 2) return;

    const nextMoves = moves + 1;
    setMoves(nextMoves);
    lockRef.current = true;

    const [firstUid, secondUid] = nextFlipped;
    const firstCard = cards.find((c) => c.uid === firstUid);
    const secondCard = cards.find((c) => c.uid === secondUid);

    if (firstCard && secondCard && firstCard.id === secondCard.id) {
      // Matched!
      const nextMatched = [...matchedIds, firstCard.id];
      const noteFreq = MATCH_NOTES[(nextMatched.length - 1) % MATCH_NOTES.length];
      playHarpNote(noteFreq, soundEnabled, 1.0);
      setLastMatch(firstCard);

      timerRef.current = window.setTimeout(() => {
        setMatchedIds(nextMatched);
        setFlipped([]);
        lockRef.current = false;

        if (nextMatched.length >= pairCount) {
          setWon(true);
          playPraiseMelody(soundEnabled);
          setBestScores((prev) => {
            const currentBest = prev[difficulty];
            if (!currentBest || nextMoves < currentBest) {
              const updated = { ...prev, [difficulty]: nextMoves };
              try {
                window.localStorage.setItem(BEST_STORAGE_KEY, JSON.stringify(updated));
              } catch {
                // Ignore storage quota errors
              }
              return updated;
            }
            return prev;
          });
          onWin?.();
        }
      }, 320);
    } else {
      // Flip back gently
      timerRef.current = window.setTimeout(() => {
        setFlipped([]);
        lockRef.current = false;
      }, 760);
    }
  };

  const starRating =
    moves <= pairCount + 2 ? 3 : moves <= pairCount + 5 ? 2 : 1;
  const bestForMode = bestScores[difficulty];

  return (
    <div className="passport-backdrop" onClick={onClose}>
      <div
        className={`game-card ${isNight ? 'game-card--night' : ''}`}
        role="dialog"
        aria-label="Bible Memory Match Game"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="game-card__head">
          <div className="passport-title-wrap">
            <span className="game-logo-badge" aria-hidden="true">
              🎮
            </span>
            <div>
              <h2 className="passport-title">Bible Memory Match</h2>
              <p className="passport-sub">
                Flip two cards to match Bible stories & values!
              </p>
            </div>
          </div>
          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Close Memory Game"
          >
            <X size={19} />
          </button>
        </div>

        {/* Difficulty & Stats Bar */}
        <div className="game-toolbar">
          <div className="game-mode-switch" role="group" aria-label="Game difficulty">
            <button
              className={`game-mode-btn ${difficulty === 'easy' ? 'game-mode-btn--active' : ''}`}
              onClick={() => {
                playSoftPop(soundEnabled);
                startNewGame('easy');
              }}
            >
              Easy (4 pairs)
            </button>
            <button
              className={`game-mode-btn ${difficulty === 'fun' ? 'game-mode-btn--active' : ''}`}
              onClick={() => {
                playSoftPop(soundEnabled);
                startNewGame('fun');
              }}
            >
              Fun (6 pairs)
            </button>
          </div>

          <div className="game-stats">
            <span className="game-stat-pill">
              Pairs {matchedIds.length}/{pairCount}
            </span>
            <span className="game-stat-pill">Moves {moves}</span>
            {bestForMode && (
              <span className="game-stat-pill game-stat-pill--best">
                Best {bestForMode}
              </span>
            )}
          </div>
        </div>

        {/* Mini Bible Lesson Feedback Banner */}
        <div
          className={`match-banner ${lastMatch ? 'match-banner--show' : ''}`}
          style={lastMatch ? { '--match-color': lastMatch.color } : undefined}
        >
          {lastMatch ? (
            <>
              <strong>
                {lastMatch.emoji} {lastMatch.label}!
              </strong>{' '}
              <span>
                {lastMatch.lesson} <em>({lastMatch.ref})</em>
              </span>
            </>
          ) : (
            <span>✨ Tap any two glowing cards to discover a Bible pair!</span>
          )}
        </div>

        {/* Card Grid or Victory Celebration */}
        {won ? (
          <div className="game-victory">
            <div className="game-victory__trophy" aria-hidden="true">
              <Trophy size={38} color="#d97706" />
            </div>
            <h3 className="game-victory__title">Hooray! You Matched Them All!</h3>
            <div className="game-victory__stars" aria-label={`${starRating} out of 3 stars`}>
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  size={28}
                  fill={n <= starRating ? '#fbbf24' : 'transparent'}
                  color={n <= starRating ? '#d97706' : '#cbd5e1'}
                />
              ))}
            </div>
            <p className="game-victory__summary">
              Finished in <strong>{moves} moves</strong>!
              {bestForMode && moves <= bestForMode ? ' 🎉 New best score!' : ''}
            </p>
            <div className="game-victory__actions">
              <button
                className="sparkle-btn"
                onClick={() => {
                  playSoftPop(soundEnabled);
                  startNewGame(difficulty);
                }}
              >
                <RotateCcw size={16} /> Play Again
              </button>
              <button
                className="game-alt-btn"
                onClick={() => {
                  playSoftPop(soundEnabled);
                  startNewGame(difficulty === 'easy' ? 'fun' : 'easy');
                }}
              >
                <Sparkles size={15} /> Try {difficulty === 'easy' ? 'Fun (6 Pairs)' : 'Easy (4 Pairs)'}
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`memory-grid ${difficulty === 'easy' ? 'memory-grid--easy' : 'memory-grid--fun'}`}
          >
            {cards.map((card) => {
              const isMatched = matchedIds.includes(card.id);
              const isFaceUp = isMatched || flipped.includes(card.uid);
              return (
                <button
                  key={card.uid}
                  type="button"
                  className={`mem-tile ${isFaceUp ? 'mem-tile--flipped' : ''} ${
                    isMatched ? 'mem-tile--matched' : ''
                  }`}
                  style={{ '--tile-color': card.color }}
                  onClick={() => handleCardClick(card)}
                  aria-label={isFaceUp ? card.label : 'Hidden Bible card'}
                >
                  <div className="mem-tile__inner">
                    <div className="mem-tile__face mem-tile__back">
                      <span>✦</span>
                    </div>
                    <div className="mem-tile__face mem-tile__front">
                      <span className="mem-tile__emoji" aria-hidden="true">
                        {card.emoji}
                      </span>
                      <span className="mem-tile__label">{card.label}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div className="passport-footer">
          <span className="passport-cheer">
            <Sparkles size={14} /> Win a round to earn the Memory Champion star!
          </span>
          {!won && (
            <button
              className="passport-reset-btn"
              onClick={() => {
                playSoftPop(soundEnabled);
                startNewGame(difficulty);
              }}
            >
              <RotateCcw size={13} /> Shuffle
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
