import { useState, useEffect, useRef, useCallback } from 'react';
import { X, RotateCcw, Sparkles, Trophy, Star } from 'lucide-react';
import { MEMORY_GAME_PAIRS } from '../data/bibleWorldData';
import { playSoftPop, playHarpNote, playPraiseMelody } from '../utils/soundEffects';
import ArkPairUpGame from './ArkPairUpGame';
import BibleTriviaGame from './BibleTriviaGame';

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
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

const MATCH_NOTES = [329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

const ARCADE_TABS = [
  { id: 'memory', label: 'Memory Match', emoji: '🃏' },
  { id: 'ark', label: 'Ark Pair-Up', emoji: '⛵' },
  { id: 'trivia', label: 'Bible Trivia', emoji: '🏆' },
];

export default function BibleArcadeModal({
  open,
  initialTab = 'memory',
  isNight,
  soundEnabled,
  onWinGame,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [difficulty, setDifficulty] = useState('easy');
  const pairCount = difficulty === 'easy' ? 4 : 6;

  const [cards, setCards] = useState(() => buildDeck(4));
  const [flipped, setFlipped] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [moves, setMoves] = useState(0);
  const [lastMatch, setLastMatch] = useState(null);
  const [won, setWon] = useState(false);
  const [bestScores, setBestScores] = useState(loadBestScores);

  const lockRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (open) setActiveTab(initialTab);
  }, [open, initialTab]);

  const clearPendingTimer = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPendingTimer();
  }, []);

  const startNewGame = useCallback(
    (mode) => {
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
    },
    [difficulty]
  );

  if (!open) return null;

  const handleCardClick = (card) => {
    if (lockRef.current || won) return;
    if (matchedIds.includes(card.id) || flipped.includes(card.uid)) return;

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
      const nextMatched = [...matchedIds, firstCard.id];
      playHarpNote(MATCH_NOTES[(nextMatched.length - 1) % MATCH_NOTES.length], soundEnabled, 1.0);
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
          onWinGame?.('memory_champ', 'bible');
        }
      }, 320);
    } else {
      timerRef.current = window.setTimeout(() => {
        setFlipped([]);
        lockRef.current = false;
      }, 760);
    }
  };

  const starRating = moves <= pairCount + 2 ? 3 : moves <= pairCount + 5 ? 2 : 1;
  const bestForMode = bestScores[difficulty];

  return (
    <div className="passport-backdrop" onClick={onClose}>
      <div
        className={`game-card ${isNight ? 'game-card--night' : ''}`}
        role="dialog"
        aria-label="Bible Learners Arcade"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="game-card__head">
          <div className="passport-title-wrap">
            <span className="game-logo-badge" aria-hidden="true">
              🎮
            </span>
            <div>
              <h2 className="passport-title">Bible Kids Arcade</h2>
              <p className="passport-sub">3 fun games to play, learn &amp; earn golden stars!</p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close Arcade">
            <X size={19} />
          </button>
        </div>

        {/* Arcade Game Tabs */}
        <div className="arcade-tabs" role="tablist" aria-label="Choose a Bible game">
          {ARCADE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                className={`arcade-tab ${active ? 'arcade-tab--active' : ''}`}
                onClick={() => {
                  playSoftPop(soundEnabled);
                  setActiveTab(tab.id);
                }}
              >
                <span aria-hidden="true">{tab.emoji}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: MEMORY MATCH */}
        {activeTab === 'memory' && (
          <div className="arcade-pane">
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

            {won ? (
              <div className="game-victory">
                <div className="game-victory__trophy">
                  <Trophy size={38} color="#d97706" />
                </div>
                <h3 className="game-victory__title">Hooray! You Matched Them All!</h3>
                <div className="game-victory__stars">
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
        )}

        {/* TAB 2: ARK PAIR-UP */}
        {activeTab === 'ark' && (
          <ArkPairUpGame
            soundEnabled={soundEnabled}
            onWin={() => onWinGame?.('ark_captain', 'ark')}
          />
        )}

        {/* TAB 3: BIBLE TRIVIA */}
        {activeTab === 'trivia' && (
          <BibleTriviaGame
            soundEnabled={soundEnabled}
            onWin={() => onWinGame?.('trivia_hero', 'bible')}
          />
        )}
      </div>
    </div>
  );
}
