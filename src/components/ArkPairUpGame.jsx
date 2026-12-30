import { useState, useRef, useEffect } from 'react';
import { RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { ARK_ANIMALS } from '../data/bibleWorldData';
import { playSoftPop, playHarpNote, playPraiseMelody } from '../utils/soundEffects';

function buildAnimalQueue() {
  const tokens = [];
  ARK_ANIMALS.forEach((a) => {
    tokens.push({ ...a, uid: `${a.id}-1` });
    tokens.push({ ...a, uid: `${a.id}-2` });
  });
  for (let i = tokens.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tokens[i], tokens[j]] = [tokens[j], tokens[i]];
  }
  return tokens;
}

const BOARD_NOTES = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

export default function ArkPairUpGame({ soundEnabled, onWin }) {
  const [queue, setQueue] = useState(buildAnimalQueue);
  const [picked, setPicked] = useState([]);
  const [boardedIds, setBoardedIds] = useState([]);
  const [status, setStatus] = useState('Tap two matching animals to load them onto Noah’s Ark!');
  const [wrongShake, setWrongShake] = useState(false);
  const [moves, setMoves] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const reset = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    playSoftPop(soundEnabled);
    setQueue(buildAnimalQueue());
    setPicked([]);
    setBoardedIds([]);
    setMoves(0);
    setWrongShake(false);
    setStatus('Tap two matching animals to load them onto Noah’s Ark!');
  };

  const handlePick = (token) => {
    if (boardedIds.includes(token.id)) return;
    if (picked.some((p) => p.uid === token.uid)) {
      setPicked([]);
      playSoftPop(soundEnabled);
      return;
    }
    if (picked.length >= 2) return;

    playSoftPop(soundEnabled);
    const nextPicked = [...picked, token];
    setPicked(nextPicked);

    if (nextPicked.length < 2) {
      setStatus(`Find the partner for ${token.emoji} ${token.name}!`);
      return;
    }

    setMoves((m) => m + 1);
    const [a, b] = nextPicked;
    if (a.id === b.id) {
      const nextBoarded = [...boardedIds, a.id];
      playHarpNote(BOARD_NOTES[(nextBoarded.length - 1) % BOARD_NOTES.length], soundEnabled, 1.0);
      setBoardedIds(nextBoarded);
      setPicked([]);
      setWrongShake(false);
      if (nextBoarded.length >= ARK_ANIMALS.length) {
        setStatus('🌈 Hooray! Every pair is safely aboard Noah’s Ark!');
        playPraiseMelody(soundEnabled);
        onWin?.();
      } else {
        setStatus(`⛵ ${a.emoji} ${a.name}s boarded! "${a.sound}"`);
      }
    } else {
      setWrongShake(true);
      setStatus(`Oops! ${a.emoji} and ${b.emoji} aren't a pair — try again!`);
      timerRef.current = window.setTimeout(() => {
        setPicked([]);
        setWrongShake(false);
      }, 650);
    }
  };

  const allBoarded = boardedIds.length >= ARK_ANIMALS.length;

  return (
    <div className="arcade-pane">
      {/* Noah's Ark boarding deck meter */}
      <div className="ark-deck-bar">
        <span className="ark-deck-label">
          ⛵ Ark Deck ({boardedIds.length}/{ARK_ANIMALS.length})
        </span>
        <div className="ark-deck-slots">
          {ARK_ANIMALS.map((a) => {
            const onBoard = boardedIds.includes(a.id);
            return (
              <span
                key={a.id}
                className={`ark-slot ${onBoard ? 'ark-slot--on' : ''}`}
                title={a.name}
              >
                {onBoard ? a.emoji : '·'}
              </span>
            );
          })}
        </div>
        <span className="game-stat-pill">Moves {moves}</span>
      </div>

      <div className={`match-banner ${allBoarded ? 'match-banner--show' : ''}`} style={{ '--match-color': '#2596be' }}>
        <span>{status}</span>
      </div>

      {allBoarded ? (
        <div className="game-victory">
          <div className="game-victory__trophy">
            <Trophy size={36} color="#d97706" />
          </div>
          <h3 className="game-victory__title">Ark Full &amp; Ready to Sail!</h3>
          <p className="game-victory__summary">
            You loaded all <strong>{ARK_ANIMALS.length} pairs</strong> in <strong>{moves} moves</strong>!
            You earned the <strong>Ark Captain</strong> star!
          </p>
          <button className="sparkle-btn" onClick={reset}>
            <RotateCcw size={16} /> Play Again
          </button>
        </div>
      ) : (
        <div className="animal-dock-grid">
          {queue.map((token) => {
            const isBoarded = boardedIds.includes(token.id);
            const isPicked = picked.some((p) => p.uid === token.uid);
            return (
              <button
                key={token.uid}
                type="button"
                disabled={isBoarded}
                className={`animal-token ${isPicked ? 'animal-token--picked' : ''} ${
                  isPicked && wrongShake ? 'animal-token--wrong' : ''
                } ${isBoarded ? 'animal-token--boarded' : ''}`}
                style={{ '--animal-color': token.color }}
                onClick={() => handlePick(token)}
                aria-label={`${token.name}${isBoarded ? ' already boarded' : ''}`}
              >
                <span className="animal-token__emoji" aria-hidden="true">
                  {token.emoji}
                </span>
                <span className="animal-token__name">{token.name}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="passport-footer">
        <span className="passport-cheer">
          <Sparkles size={14} /> Pair all 6 animals to earn the Ark Captain star!
        </span>
        {!allBoarded && (
          <button className="passport-reset-btn" onClick={reset}>
            <RotateCcw size={13} /> Shuffle
          </button>
        )}
      </div>
    </div>
  );
}
