import { useState } from 'react';
import {
  X,
  ExternalLink,
  Sparkles,
  Volume2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Music,
  Heart,
  Play,
} from 'lucide-react';
import {
  MEMORY_VERSES,
  VIRTUE_LANTERNS,
  HARP_NOTES,
  TV_EPISODES,
  NATIVITY_GIFTS,
  JONAH_STEPS,
  LANDMARKS,
  YOUTUBE_CHANNEL_URL,
  YOUTUBE_VIDEOS_URL,
  YOUTUBE_SHORTS_URL,
  YOUTUBE_SUBSCRIBE_URL,
} from '../data/bibleWorldData';
import {
  playHarpNote,
  playSparkleChime,
  playPraiseMelody,
  playSoftPop,
} from '../utils/soundEffects';

export default function LandmarkModal({
  landmark,
  isNight,
  soundEnabled,
  litLanterns,
  onToggleLantern,
  onPlayHarpNote,
  onCelebrate,
  onEarnStar,
  onOpenArcade,
  onNavigateLandmark,
  onClose,
}) {
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [verseIdx, setVerseIdx] = useState(0);
  const [activeLanternId, setActiveLanternId] = useState(VIRTUE_LANTERNS[0].id);
  const [lastHarpWord, setLastHarpWord] = useState('Tap the strings to play!');
  const [versesRead, setVersesRead] = useState({});
  const [playingVideo, setPlayingVideo] = useState(null);
  const [placedGifts, setPlacedGifts] = useState([]);
  const [activeGift, setActiveGift] = useState(null);
  const [jonahStage, setJonahStage] = useState(0);
  const [jonahNote, setJonahNote] = useState(null);
  const [jonahWrong, setJonahWrong] = useState(false);

  if (!landmark) return null;

  const currentVerse = MEMORY_VERSES[verseIdx];
  const currentLantern =
    VIRTUE_LANTERNS.find((v) => v.id === activeLanternId) || VIRTUE_LANTERNS[0];
  const featuredEpisode = landmark.featuredVideoId
    ? TV_EPISODES.find((ep) => ep.videoId === landmark.featuredVideoId) || null
    : null;
  const fullEpisodes = TV_EPISODES.filter((ep) => !ep.isShort);
  const shortEpisodes = TV_EPISODES.filter((ep) => ep.isShort);

  const handleQuizAnswer = (idx) => {
    setSelectedAnswer(idx);
    if (idx === landmark.quiz.correctIndex) {
      playSparkleChime(soundEnabled);
      onCelebrate('ark');
      onEarnStar?.('quiz_ark');
    } else {
      playSoftPop(soundEnabled);
    }
  };

  const handleVerseChange = (delta) => {
    playSoftPop(soundEnabled);
    setVerseIdx((prev) => (prev + delta + MEMORY_VERSES.length) % MEMORY_VERSES.length);
  };

  const handleMarkVerseRead = () => {
    playSparkleChime(soundEnabled);
    setVersesRead((prev) => ({ ...prev, [verseIdx]: true }));
    onCelebrate('bible');
    onEarnStar?.('read_verse');
  };

  const handleLanternClick = (lantern) => {
    setActiveLanternId(lantern.id);
    if (!litLanterns.includes(lantern.id)) {
      onToggleLantern(lantern.id);
      playSparkleChime(soundEnabled);
      onCelebrate('tree');
    } else {
      playSoftPop(soundEnabled);
    }
  };

  const handleHarpPress = (note, idx) => {
    playHarpNote(note.freq, soundEnabled, 1.3);
    setLastHarpWord(`${note.label} — "${note.verseWord}"`);
    onPlayHarpNote(idx);
    onEarnStar?.('play_harp');
  };

  const handlePlaySong = () => {
    playPraiseMelody(soundEnabled);
    onCelebrate('harp');
    onEarnStar?.('play_harp');
    setLastHarpWord('♪ Praise the Lord with joyful songs! ♪');
    [0, 2, 3, 5, 4, 3, 2, 3].forEach((strIdx, i) => {
      window.setTimeout(() => onPlayHarpNote(strIdx), i * 170);
    });
  };

  const handlePlaceGift = (gift) => {
    setActiveGift(gift);
    if (!placedGifts.includes(gift.id)) {
      const next = [...placedGifts, gift.id];
      setPlacedGifts(next);
      if (next.length >= NATIVITY_GIFTS.length) {
        playPraiseMelody(soundEnabled);
        onCelebrate('nativity');
        onEarnStar?.('star_follower');
      } else {
        playSparkleChime(soundEnabled);
        onCelebrate('nativity');
      }
    } else {
      playSoftPop(soundEnabled);
    }
  };

  const handleJonahChoice = (choice) => {
    setJonahNote(choice.note);
    if (choice.right) {
      setJonahWrong(false);
      const nextStage = jonahStage + 1;
      if (nextStage >= JONAH_STEPS.length) {
        setJonahStage(nextStage);
        playPraiseMelody(soundEnabled);
        onCelebrate('jonah');
        onEarnStar?.('brave_helper');
      } else {
        setJonahStage(nextStage);
        playSparkleChime(soundEnabled);
        onCelebrate('jonah');
      }
    } else {
      setJonahWrong(true);
      playSoftPop(soundEnabled);
    }
  };

  const currentIdx = LANDMARKS.findIndex((l) => l.id === landmark.id);
  const prevLandmark = LANDMARKS[(currentIdx - 1 + LANDMARKS.length) % LANDMARKS.length];
  const nextLandmark = LANDMARKS[(currentIdx + 1) % LANDMARKS.length];

  return (
    <aside
      className={`story-card ${isNight ? 'story-card--night' : ''}`}
      role="dialog"
      aria-label={landmark.label}
      style={{ '--accent': landmark.color, '--accent-soft': landmark.accent }}
    >
      <div className="story-card__header">
        <div className="story-card__title-wrap">
          <span className="story-card__emoji" aria-hidden="true">
            {landmark.emoji}
          </span>
          <div>
            <span className="story-card__badge">{landmark.badge}</span>
            <h2 className="story-card__title">{landmark.label}</h2>
          </div>
        </div>
        <button
          className="icon-btn"
          onClick={onClose}
          aria-label="Close story card"
          title="Back to full island"
        >
          <X size={20} />
        </button>
      </div>

      <div className="story-card__body">
        <p className="story-card__desc">{landmark.description}</p>

        {/* Highlight Verse Box */}
        <div className="verse-box">
          <div className="verse-box__quote">“{landmark.verse.text}”</div>
          <div className="verse-box__ref">— {landmark.verse.ref}</div>
        </div>

        {/* Paired Featured Video for Story Landmarks */}
        {landmark.id !== 'tv' && featuredEpisode && (
          <section className="activity-panel activity-panel--video">
            <div className="activity-header-row">
              <h3 className="activity-title">
                <Play size={15} fill="currentColor" /> Watch Story Video
              </h3>
              <span className="pill-counter">
                {featuredEpisode.isShort ? 'Short' : 'Episode'}
              </span>
            </div>

            {playingVideo?.id === featuredEpisode.id ? (
              <div className="video-embed-wrap">
                <div className="video-embed-head">
                  <span>{featuredEpisode.title}</span>
                  <button
                    className="video-close-mini"
                    onClick={() => setPlayingVideo(null)}
                    aria-label="Close player"
                  >
                    <X size={14} />
                  </button>
                </div>
                <div
                  className={`video-embed-frame ${
                    featuredEpisode.isShort ? 'video-embed-frame--short' : ''
                  }`}
                >
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${featuredEpisode.videoId}?autoplay=1&rel=0&modestbranding=1`}
                    title={featuredEpisode.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <a
                  href={featuredEpisode.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="video-embed-fallback"
                >
                  Open on YouTube <ExternalLink size={12} />
                </a>
              </div>
            ) : (
              <button
                type="button"
                className="episode-card episode-card--btn"
                style={{ '--ep-color': featuredEpisode.color }}
                onClick={() => {
                  playSoftPop(soundEnabled);
                  setPlayingVideo(featuredEpisode);
                  onEarnStar?.('watch_video');
                }}
              >
                <div className="episode-card__thumb">
                  <img
                    src={`https://img.youtube.com/vi/${featuredEpisode.videoId}/hqdefault.jpg`}
                    alt={featuredEpisode.title}
                  />
                  <span className="episode-card__play-badge">
                    <Play size={14} fill="currentColor" />
                  </span>
                </div>
                <div className="episode-card__info">
                  <span className="episode-card__tag">{featuredEpisode.tag}</span>
                  <div className="episode-card__title">{featuredEpisode.title}</div>
                </div>
              </button>
            )}
          </section>
        )}

        {/* === ARK QUIZ === */}
        {landmark.id === 'ark' && landmark.quiz && (
          <section className="activity-panel">
            <h3 className="activity-title">
              <Sparkles size={16} /> Mini Story Quiz
            </h3>
            <p className="quiz-question">{landmark.quiz.question}</p>
            <div className="quiz-options">
              {landmark.quiz.options.map((opt, idx) => {
                const isSelected = selectedAnswer === idx;
                const isCorrect = idx === landmark.quiz.correctIndex;
                let cls = 'quiz-btn';
                if (selectedAnswer !== null) {
                  if (isCorrect) cls += ' quiz-btn--correct';
                  else if (isSelected) cls += ' quiz-btn--wrong';
                }
                return (
                  <button
                    key={opt}
                    className={cls}
                    onClick={() => handleQuizAnswer(idx)}
                  >
                    <span>{opt}</span>
                    {selectedAnswer !== null && isCorrect && (
                      <CheckCircle2 size={18} />
                    )}
                  </button>
                );
              })}
            </div>
            {selectedAnswer !== null && (
              <p
                className={`quiz-feedback ${
                  selectedAnswer === landmark.quiz.correctIndex
                    ? 'quiz-feedback--good'
                    : 'quiz-feedback--try'
                }`}
              >
                {selectedAnswer === landmark.quiz.correctIndex
                  ? `🎉 ${landmark.quiz.encouragement}`
                  : 'Almost! Look up at the bright colors arching over the ark and try again!'}
              </p>
            )}
          </section>
        )}

        {/* === STORY BIBLE MEMORY VERSE CARDS === */}
        {landmark.id === 'bible' && (
          <section className="activity-panel">
            <div className="activity-header-row">
              <h3 className="activity-title">
                <Heart size={16} /> Memory Verse Cards
              </h3>
              <span className="pill-counter">
                {verseIdx + 1} / {MEMORY_VERSES.length}
              </span>
            </div>
            <div
              className="memory-card"
              style={{ '--card-color': currentVerse.color }}
            >
              <div className="memory-card__top">
                <span className="memory-card__topic">
                  {currentVerse.emoji} {currentVerse.topic}
                </span>
                <span className="memory-card__ref">{currentVerse.ref}</span>
              </div>
              <p className="memory-card__text">“{currentVerse.text}”</p>
              <p className="memory-card__tip">💡 {currentVerse.tip}</p>
            </div>
            <div className="memory-actions">
              <button
                className="round-nav-btn"
                onClick={() => handleVerseChange(-1)}
                aria-label="Previous verse"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className={`sparkle-btn ${versesRead[verseIdx] ? 'sparkle-btn--done' : ''}`}
                onClick={handleMarkVerseRead}
              >
                {versesRead[verseIdx] ? (
                  <>
                    <CheckCircle2 size={17} /> Memorized!
                  </>
                ) : (
                  <>
                    <Sparkles size={17} /> I Read It!
                  </>
                )}
              </button>
              <button
                className="round-nav-btn"
                onClick={() => handleVerseChange(1)}
                aria-label="Next verse"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </section>
        )}

        {/* === VIRTUE & PRAYER TREE LANTERNS === */}
        {landmark.id === 'tree' && (
          <section className="activity-panel">
            <div className="activity-header-row">
              <h3 className="activity-title">
                <Sparkles size={16} /> Light a Virtue Lantern
              </h3>
              <span className="pill-counter">
                {litLanterns.length} / {VIRTUE_LANTERNS.length} lit
              </span>
            </div>
            <div className="lantern-grid">
              {VIRTUE_LANTERNS.map((lantern) => {
                const isLit = litLanterns.includes(lantern.id);
                const isActive = activeLanternId === lantern.id;
                return (
                  <button
                    key={lantern.id}
                    className={`lantern-chip ${isLit ? 'lantern-chip--lit' : ''} ${
                      isActive ? 'lantern-chip--active' : ''
                    }`}
                    style={{ '--lantern-color': lantern.color }}
                    onClick={() => handleLanternClick(lantern)}
                  >
                    <span className="lantern-dot" />
                    <span>{lantern.name}</span>
                  </button>
                );
              })}
            </div>
            <div
              className="prayer-box"
              style={{ '--lantern-color': currentLantern.color }}
            >
              <div className="prayer-box__head">
                {currentLantern.emoji} {currentLantern.name} Prayer
              </div>
              <p className="prayer-box__text">{currentLantern.prayer}</p>
              <p className="prayer-box__challenge">
                <strong>Today’s Challenge:</strong> {currentLantern.challenge}
              </p>
            </div>
          </section>
        )}

        {/* === WORSHIP HILL GOLDEN HARP === */}
        {landmark.id === 'harp' && (
          <section className="activity-panel">
            <div className="activity-header-row">
              <h3 className="activity-title">
                <Music size={16} /> Play the Golden Harp
              </h3>
              <button className="mini-play-btn" onClick={handlePlaySong}>
                <Volume2 size={14} /> Melody
              </button>
            </div>
            <p className="harp-status">{lastHarpWord}</p>
            <div className="harp-keys">
              {HARP_NOTES.map((n, idx) => (
                <button
                  key={n.note}
                  className="harp-key"
                  style={{ '--note-color': n.color }}
                  onClick={() => handleHarpPress(n, idx)}
                >
                  <span className="harp-key__string" />
                  <span className="harp-key__label">{n.label}</span>
                </button>
              ))}
            </div>
            {!soundEnabled && (
              <p className="sound-hint">
                🔇 Sound is muted — tap the speaker icon in the top-right to hear harp notes!
              </p>
            )}
          </section>
        )}

        {/* === KIDS TV EPISODE HUB === */}
        {landmark.id === 'tv' && (
          <section className="activity-panel">
            <h3 className="activity-title">
              <Play size={16} /> Bible Learners Kids TV Theater
            </h3>

            {/* Embedded In-Page YouTube Player */}
            {playingVideo && (
              <div className="video-embed-wrap">
                <div className="video-embed-head">
                  <span>{playingVideo.title}</span>
                  <button
                    className="video-close-mini"
                    onClick={() => setPlayingVideo(null)}
                    aria-label="Close player"
                  >
                    <X size={14} />
                  </button>
                </div>
                <div
                  className={`video-embed-frame ${
                    playingVideo.isShort ? 'video-embed-frame--short' : ''
                  }`}
                >
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${playingVideo.videoId}?autoplay=1&rel=0&modestbranding=1`}
                    title={playingVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <a
                  href={playingVideo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="video-embed-fallback"
                >
                  Open in YouTube app <ExternalLink size={12} />
                </a>
              </div>
            )}

            {/* Quick Channel Links Row */}
            <div className="channel-pills">
              <a
                href={YOUTUBE_VIDEOS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="channel-pill"
              >
                📺 All Videos
              </a>
              <a
                href={YOUTUBE_SHORTS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="channel-pill"
              >
                ⚡ Shorts
              </a>
              <a
                href={YOUTUBE_SUBSCRIBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="channel-pill channel-pill--sub"
              >
                🔔 Subscribe
              </a>
            </div>

            {/* Full Featured Episode */}
            <div className="tv-section-label">Featured Episode</div>
            <div className="episode-list">
              {fullEpisodes.map((ep) => (
                <button
                  key={ep.id}
                  type="button"
                  className={`episode-card episode-card--btn ${
                    playingVideo?.id === ep.id ? 'episode-card--playing' : ''
                  }`}
                  style={{ '--ep-color': ep.color }}
                  onClick={() => {
                    playSoftPop(soundEnabled);
                    setPlayingVideo(ep);
                    onEarnStar?.('watch_video');
                  }}
                >
                  <div className="episode-card__thumb">
                    <img
                      src={`https://img.youtube.com/vi/${ep.videoId}/hqdefault.jpg`}
                      alt={ep.title}
                    />
                    <span className="episode-card__play-badge">
                      <Play size={14} fill="currentColor" />
                    </span>
                  </div>
                  <div className="episode-card__info">
                    <span className="episode-card__tag">{ep.tag}</span>
                    <div className="episode-card__title">{ep.title}</div>
                    <p className="episode-card__summary">{ep.summary}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Quick Bible Shorts Grid */}
            <div className="tv-section-label">Bible Shorts ⚡</div>
            <div className="shorts-grid">
              {shortEpisodes.map((ep) => (
                <button
                  key={ep.id}
                  type="button"
                  className={`short-card ${
                    playingVideo?.id === ep.id ? 'short-card--playing' : ''
                  }`}
                  style={{ '--ep-color': ep.color }}
                  onClick={() => {
                    playSoftPop(soundEnabled);
                    setPlayingVideo(ep);
                    onEarnStar?.('watch_video');
                  }}
                >
                  <div className="short-card__thumb">
                    <img
                      src={`https://img.youtube.com/vi/${ep.videoId}/hqdefault.jpg`}
                      alt={ep.title}
                    />
                    <span className="episode-card__play-badge">
                      <Play size={16} fill="currentColor" />
                    </span>
                  </div>
                  <div className="short-card__title">{ep.title}</div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* === NATIVITY HILL: FOLLOW-THE-STAR GIFT GAME === */}
        {landmark.id === 'nativity' && (
          <section className="activity-panel">
            <div className="activity-header-row">
              <h3 className="activity-title">
                <Sparkles size={16} /> Follow the Star Gift Game
              </h3>
              <span className="pill-counter">
                {placedGifts.length} / {NATIVITY_GIFTS.length} gifts
              </span>
            </div>
            <p className="quiz-question">
              Tap each gift the Wise Men brought to Baby Jesus!
            </p>
            <div className="gift-grid">
              {NATIVITY_GIFTS.map((gift) => {
                const placed = placedGifts.includes(gift.id);
                return (
                  <button
                    key={gift.id}
                    type="button"
                    className={`gift-tile ${placed ? 'gift-tile--placed' : ''}`}
                    style={{ '--gift-color': gift.color }}
                    onClick={() => handlePlaceGift(gift)}
                  >
                    <span className="gift-tile__emoji" aria-hidden="true">
                      {gift.emoji}
                    </span>
                    <strong className="gift-tile__name">{gift.name}</strong>
                    <span className="gift-tile__state">
                      {placed ? 'Given! ✓' : 'Tap to give'}
                    </span>
                  </button>
                );
              })}
            </div>
            {activeGift && (
              <div
                className="prayer-box"
                style={{ '--lantern-color': activeGift.color }}
              >
                <div className="prayer-box__head">
                  {activeGift.emoji} {activeGift.name}
                </div>
                <p className="prayer-box__text">{activeGift.meaning}</p>
              </div>
            )}
            {placedGifts.length >= NATIVITY_GIFTS.length && (
              <p className="quiz-feedback quiz-feedback--good">
                🌟 Hooray! You celebrated Baby Jesus and earned the Star Follower badge!
              </p>
            )}
          </section>
        )}

        {/* === JONAH'S COVE: GUIDE JONAH TO NINEVEH GAME === */}
        {landmark.id === 'jonah' && (
          <section className="activity-panel">
            <div className="activity-header-row">
              <h3 className="activity-title">
                <Sparkles size={16} /> Help Jonah Reach Nineveh!
              </h3>
              <span className="pill-counter">
                Step {Math.min(jonahStage + 1, JONAH_STEPS.length)} / {JONAH_STEPS.length}
              </span>
            </div>

            <div className="jonah-track" aria-label="Journey progress">
              <span className={`jonah-stop ${jonahStage >= 0 ? 'jonah-stop--on' : ''}`}>🚢</span>
              <span className="jonah-line" />
              <span className={`jonah-stop ${jonahStage >= 1 ? 'jonah-stop--on' : ''}`}>🐋</span>
              <span className="jonah-line" />
              <span className={`jonah-stop ${jonahStage >= 2 ? 'jonah-stop--on' : ''}`}>🙏</span>
              <span className="jonah-line" />
              <span className={`jonah-stop ${jonahStage >= 3 ? 'jonah-stop--on' : ''}`}>🏖️</span>
            </div>

            {jonahStage >= JONAH_STEPS.length ? (
              <div className="scenario-win">
                <p className="quiz-feedback quiz-feedback--good">
                  🎉 Splash! Jonah obeyed God and shared His love with Nineveh! You earned the Brave Helper star!
                </p>
                <button
                  className="sparkle-btn"
                  onClick={() => {
                    playSoftPop(soundEnabled);
                    setJonahStage(0);
                    setJonahNote(null);
                    setJonahWrong(false);
                  }}
                >
                  <Sparkles size={16} /> Play Again
                </button>
              </div>
            ) : (
              <>
                <p className="quiz-question">{JONAH_STEPS[jonahStage].prompt}</p>
                <div className="quiz-options">
                  {JONAH_STEPS[jonahStage].choices.map((ch) => (
                    <button
                      key={ch.label}
                      className="quiz-btn"
                      onClick={() => handleJonahChoice(ch)}
                    >
                      <span>{ch.label}</span>
                    </button>
                  ))}
                </div>
                {jonahNote && (
                  <p
                    className={`quiz-feedback ${
                      jonahWrong ? 'quiz-feedback--try' : 'quiz-feedback--good'
                    }`}
                  >
                    {jonahNote}
                  </p>
                )}
              </>
            )}
          </section>
        )}

        {/* Quick Jump to the 3-Game Bible Arcade */}
        {['ark', 'nativity', 'jonah'].includes(landmark.id) && (
          <button
            type="button"
            className="arcade-jump-btn"
            onClick={() =>
              onOpenArcade?.(landmark.id === 'ark' ? 'ark' : landmark.id === 'jonah' ? 'trivia' : 'memory')
            }
          >
            <span>
              🎮{' '}
              {landmark.id === 'ark'
                ? 'Play Ark Pair-Up Game!'
                : landmark.id === 'jonah'
                  ? 'Try Bible Trivia Challenge!'
                  : 'Play Memory Match in Arcade!'}
            </span>
            <ChevronRight size={17} />
          </button>
        )}

        {/* Lesson Takeaway */}
        <div className="lesson-note">
          <strong>💛 Heart Lesson:</strong> {landmark.lesson}
        </div>
      </div>

      <div className="story-card__footer">
        <div className="tour-row">
          <button
            type="button"
            className="tour-btn"
            onClick={() => onNavigateLandmark?.(prevLandmark.id)}
            title={`Go to ${prevLandmark.label}`}
          >
            <ChevronLeft size={15} />
            <span>{prevLandmark.shortLabel}</span>
          </button>
          <button
            type="button"
            className="tour-btn tour-btn--next"
            onClick={() => onNavigateLandmark?.(nextLandmark.id)}
            title={`Next stop: ${nextLandmark.label}`}
          >
            <span>
              Next: {nextLandmark.emoji} {nextLandmark.shortLabel}
            </span>
            <ChevronRight size={15} />
          </button>
        </div>

        <a
          href={landmark.youtubeQuery || YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="cta-youtube"
        >
          <Play size={17} fill="currentColor" />
          <span>Watch on @BibleLearnersKidstv</span>
          <ExternalLink size={15} />
        </a>
      </div>
    </aside>
  );
}
