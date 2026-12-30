import { X, Star, RotateCcw, Sparkles } from 'lucide-react';
import { STAR_BADGES } from '../data/bibleWorldData';

export default function StarPassportModal({
  open,
  isNight,
  earnedStars,
  onClose,
  onReset,
}) {
  if (!open) return null;

  const earnedSet = new Set(earnedStars);
  const count = earnedStars.length;
  const total = STAR_BADGES.length;
  const percent = Math.round((count / total) * 100);
  const allComplete = count >= total;

  return (
    <div className="passport-backdrop" onClick={onClose}>
      <div
        className={`passport-card ${isNight ? 'passport-card--night' : ''}`}
        role="dialog"
        aria-label="My Bible Star Passport"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="passport-card__head">
          <div className="passport-title-wrap">
            <span className="passport-star-icon" aria-hidden="true">
              <Star size={24} fill="#f59e0b" color="#f59e0b" />
            </span>
            <div>
              <h2 className="passport-title">My Star Passport</h2>
              <p className="passport-sub">
                {allComplete
                  ? 'Amazing! You collected every Bible Star!'
                  : `${count} of ${total} golden stars collected`}
              </p>
            </div>
          </div>
          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Close Star Passport"
          >
            <X size={19} />
          </button>
        </div>

        <div className="passport-progress">
          <div className="passport-progress__bar" style={{ width: `${percent}%` }} />
        </div>

        <div className="badge-grid">
          {STAR_BADGES.map((badge) => {
            const unlocked = earnedSet.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`badge-tile ${unlocked ? 'badge-tile--earned' : ''}`}
              >
                <span className="badge-tile__emoji" aria-hidden="true">
                  {badge.emoji}
                </span>
                <strong className="badge-tile__title">{badge.title}</strong>
                <span className="badge-tile__hint">
                  {unlocked ? 'Collected!' : badge.hint}
                </span>
              </div>
            );
          })}
        </div>

        <div className="passport-footer">
          <span className="passport-cheer">
            <Sparkles size={14} /> Saved automatically on this device
          </span>
          {count > 0 && (
            <button className="passport-reset-btn" onClick={onReset}>
              <RotateCcw size={13} /> Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
