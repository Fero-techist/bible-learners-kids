import { X, Compass, Star } from 'lucide-react';
import { LANDMARKS, STAR_BADGES } from '../data/bibleWorldData';

export default function ExploreMapModal({
  open,
  isNight,
  activeLandmarkId,
  earnedCount,
  onSelectLandmark,
  onOpenArcade,
  onOpenPassport,
  onClose,
}) {
  if (!open) return null;

  return (
    <div className="passport-backdrop" onClick={onClose}>
      <div
        className={`explore-card ${isNight ? 'explore-card--night' : ''}`}
        role="dialog"
        aria-label="Explore All Islands and Games"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="passport-card__head">
          <div className="passport-title-wrap">
            <span className="explore-icon-badge" aria-hidden="true">
              🗺️
            </span>
            <div>
              <h2 className="passport-title">Island Map</h2>
              <p className="passport-sub">Tap any stop to fly right there!</p>
            </div>
          </div>
          <button
            className="icon-btn"
            onClick={onClose}
            aria-label="Close Island Map"
          >
            <X size={19} />
          </button>
        </div>

        <div className="explore-grid">
          <button
            type="button"
            className={`explore-tile ${!activeLandmarkId ? 'explore-tile--active' : ''}`}
            style={{ '--tile-accent': '#2596be' }}
            onClick={() => {
              onSelectLandmark('overview');
              onClose();
            }}
          >
            <span className="explore-tile__icon">
              <Compass size={22} color="#2596be" />
            </span>
            <strong className="explore-tile__label">Full 3D View</strong>
            <span className="explore-tile__sub">See all 3 islands</span>
          </button>

          {LANDMARKS.map((lm) => {
            const active = activeLandmarkId === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                className={`explore-tile ${active ? 'explore-tile--active' : ''}`}
                style={{ '--tile-accent': lm.color }}
                onClick={() => {
                  onSelectLandmark(lm.id);
                  onClose();
                }}
              >
                <span className="explore-tile__emoji" aria-hidden="true">
                  {lm.emoji}
                </span>
                <strong className="explore-tile__label">{lm.label}</strong>
                <span className="explore-tile__sub">{lm.badge}</span>
              </button>
            );
          })}
        </div>

        <div className="explore-shortcuts">
          <button
            type="button"
            className="explore-action explore-action--arcade"
            onClick={() => {
              onClose();
              onOpenArcade('memory');
            }}
          >
            🎮 Play 3-Game Arcade
          </button>
          <button
            type="button"
            className="explore-action explore-action--stars"
            onClick={() => {
              onClose();
              onOpenPassport();
            }}
          >
            <Star size={16} fill="#f59e0b" color="#d97706" />
            <span>
              Stars ({earnedCount}/{STAR_BADGES.length})
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
