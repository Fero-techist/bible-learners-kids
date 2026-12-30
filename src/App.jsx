import { useEffect, useRef, useState, useCallback } from "react";
import {
  Volume2,
  VolumeX,
  Compass,
  Tag,
  Sun,
  Sunset,
  Moon,
  Sparkles,
  ExternalLink,
  Star,
  Share2,
  Check,
} from "lucide-react";
import {
  LANDMARKS,
  SKY_MODES,
  YOUTUBE_CHANNEL_URL,
  VIRTUE_LANTERNS,
  STAR_BADGES,
} from "./data/bibleWorldData";
import { createBibleIslandScene } from "./scene/createBibleIslandScene";
import { playSoftPop, playSparkleChime } from "./utils/soundEffects";
import LandmarkModal from "./components/LandmarkModal";
import StarPassportModal from "./components/StarPassportModal";
import BibleArcadeModal from "./components/BibleArcadeModal";
import ExploreMapModal from "./components/ExploreMapModal";

const STARS_STORAGE_KEY = "bible_learners_stars_v1";

function loadSavedStars() {
  try {
    const raw = window.localStorage.getItem(STARS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const SKY_ICONS = {
  day: Sun,
  sunset: Sunset,
  night: Moon,
};

export default function App() {
  const mountRef = useRef(null);
  const sceneApiRef = useRef(null);
  const labelRefs = useRef({});

  const [activeLandmarkId, setActiveLandmarkId] = useState(null);
  const [hoveredLandmarkId, setHoveredLandmarkId] = useState(null);
  const [skyMode, setSkyMode] = useState("day");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [litLanterns, setLitLanterns] = useState(["kindness"]);
  const [showWelcomeHint, setShowWelcomeHint] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);
  const [earnedStars, setEarnedStars] = useState(loadSavedStars);
  const [passportOpen, setPassportOpen] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [gameTab, setGameTab] = useState("memory");
  const [mapOpen, setMapOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const toastTimerRef = useRef(null);

  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STARS_STORAGE_KEY, JSON.stringify(earnedStars));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [earnedStars]);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2900);
  }, []);

  const earnStar = useCallback(
    (badgeId) => {
      setEarnedStars((prev) => {
        if (prev.includes(badgeId)) return prev;
        const badge = STAR_BADGES.find((b) => b.id === badgeId);
        if (badge) {
          showToast(`${badge.emoji} New Star: ${badge.title}!`);
          playSparkleChime(soundEnabledRef.current);
        }
        return [...prev, badgeId];
      });
    },
    [showToast]
  );

  const handleUpdateLabels = useCallback((projected) => {
    for (const lm of LANDMARKS) {
      const el = labelRefs.current[lm.id];
      const info = projected[lm.id];
      if (!el || !info) continue;
      if (info.visible) {
        el.style.opacity = "1";
        el.style.transform = `translate3d(${info.x}px, ${info.y}px, 0) translate(-50%, -100%)`;
        el.style.pointerEvents = "auto";
      } else {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
      }
    }
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const api = createBibleIslandScene(container, {
      onSelectLandmark: (id) => {
        playSoftPop(soundEnabledRef.current);
        setActiveLandmarkId(id);
        setShowWelcomeHint(false);
        if (["ark", "bible", "tree", "harp"].includes(id)) {
          earnStar(`visit_${id}`);
        }
      },
      onHoverLandmark: (id) => {
        setHoveredLandmarkId(id);
      },
      onUpdateLabels: handleUpdateLabels,
    });

    sceneApiRef.current = api;
    api.setLitLanterns(["kindness"]);
    setSceneReady(true);

    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      api.dispose();
      sceneApiRef.current = null;
    };
  }, [handleUpdateLabels, earnStar]);

  useEffect(() => {
    sceneApiRef.current?.setSkyMode(skyMode);
  }, [skyMode]);

  useEffect(() => {
    sceneApiRef.current?.setLitLanterns(litLanterns);
    if (litLanterns.length >= VIRTUE_LANTERNS.length) {
      earnStar("all_lanterns");
    }
  }, [litLanterns, earnStar]);

  useEffect(() => {
    sceneApiRef.current?.setSelectedLandmark(activeLandmarkId);
  }, [activeLandmarkId]);

  const handleSelectLandmark = (id) => {
    playSoftPop(soundEnabled);
    setShowWelcomeHint(false);
    setPassportOpen(false);
    setGameOpen(false);
    setMapOpen(false);
    if (id === "overview") {
      setActiveLandmarkId(null);
      sceneApiRef.current?.focusLandmark("overview");
      return;
    }
    setActiveLandmarkId(id);
    sceneApiRef.current?.focusLandmark(id);
    if (["ark", "bible", "tree", "harp"].includes(id)) {
      earnStar(`visit_${id}`);
    }
  };

  const handleToggleLantern = (lanternId) => {
    setLitLanterns((prev) =>
      prev.includes(lanternId) ? prev : [...prev, lanternId],
    );
  };

  const handlePlayHarpNote = (idx) => {
    sceneApiRef.current?.pulseHarp(idx);
  };

  const handleCelebrate = (landmarkId) => {
    sceneApiRef.current?.triggerCelebration(landmarkId);
  };

  const handleSkyChange = (mode) => {
    setSkyMode(mode);
    playSoftPop(soundEnabled);
    if (mode === "night") {
      earnStar("bedtime_sky");
    }
  };

  const handleShare = async () => {
    playSoftPop(soundEnabled);
    const shareData = {
      title: "Bible Learners Kids — Interactive 3D Bible World",
      text: "Explore Noah's Ark, light virtue lanterns, play the golden harp, and watch Bible Learners Kids TV!",
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // User cancelled or share unsupported — fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      showToast("🔗 Link copied! Share it with friends & families!");
      window.setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      showToast("Copy the link from your browser bar to share!");
    }
  };

  const handleResetStars = () => {
    setEarnedStars([]);
    setLitLanterns(["kindness"]);
    playSoftPop(soundEnabled);
  };

  const handleOpenArcade = (tab = "memory") => {
    playSoftPop(soundEnabled);
    setShowWelcomeHint(false);
    setPassportOpen(false);
    setMapOpen(false);
    setGameTab(tab);
    setGameOpen(true);
  };

  // Close open overlays with Escape key for effortless desktop navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== "Escape") return;
      if (mapOpen) {
        setMapOpen(false);
      } else if (passportOpen) {
        setPassportOpen(false);
      } else if (gameOpen) {
        setGameOpen(false);
      } else if (activeLandmarkId) {
        setActiveLandmarkId(null);
        sceneApiRef.current?.focusLandmark("overview");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mapOpen, passportOpen, gameOpen, activeLandmarkId]);

  const handleCloseArcade = () => setGameOpen(false);
  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) playSparkleChime(true);
  };

  const activeLandmark =
    LANDMARKS.find((l) => l.id === activeLandmarkId) || null;
  const isNight = skyMode === "night";

  return (
    <div className={`world-shell ${isNight ? "world-shell--night" : ""}`}>
      {/* Full-screen Interactive 3D Canvas */}
      <div
        ref={mountRef}
        className="canvas-mount"
        aria-label="Interactive 3D Bible Learners Island"
      />

      {/* Floating 3D-Projected Landmark Signposts */}
      {showLabels && sceneReady && (
        <div
          className="labels-layer"
          aria-hidden={false}
        >
          {LANDMARKS.map((lm) => {
            const isSelected = activeLandmarkId === lm.id;
            const isHovered = hoveredLandmarkId === lm.id;
            return (
              <button
                key={lm.id}
                ref={(el) => {
                  labelRefs.current[lm.id] = el;
                }}
                className={`landmark-pin ${isSelected ? "landmark-pin--active" : ""} ${
                  isHovered ? "landmark-pin--hover" : ""
                } ${isNight ? "landmark-pin--night" : ""}`}
                style={{ "--pin-color": lm.color }}
                onClick={() => handleSelectLandmark(lm.id)}
              >
                <span
                  className="landmark-pin__emoji"
                  aria-hidden="true"
                >
                  {lm.emoji}
                </span>
                <span className="landmark-pin__text">{lm.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Top Header Overlay */}
      <header className="top-hud">
        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`brand-pill ${isNight ? "glass--night" : ""}`}
          title="Visit Bible Learners Kids TV on YouTube"
        >
          <span className="brand-logo">
            <img
              className="brand-logo__img"
              src="/logo.png"
              alt="Bible Learners Kids TV"
            />
          </span>
          <div className="brand-text">
            <strong>Bible Learners</strong>
            <span>
              KIDS TV{" "}
              <ExternalLink
                size={10}
                className="inline-ext"
              />
            </span>
          </div>
        </a>

        <div className={`controls-pill ${isNight ? "glass--night" : ""}`}>
          <div
            className="sky-switch"
            role="group"
            aria-label="Sky lighting mode"
          >
            {SKY_MODES.map((m) => {
              const Icon = SKY_ICONS[m.id];
              const active = skyMode === m.id;
              return (
                <button
                  key={m.id}
                  className={`sky-btn ${active ? "sky-btn--active" : ""}`}
                  onClick={() => handleSkyChange(m.id)}
                  title={`${m.label} sky`}
                  aria-pressed={active}
                >
                  <Icon size={15} />
                  <span className="sky-btn__label">{m.label}</span>
                </button>
              );
            })}
          </div>

          <span className="hud-divider" />

          <button
            className={`hud-icon-btn ${showLabels ? "hud-icon-btn--on" : ""}`}
            onClick={() => {
              setShowLabels((v) => !v);
              playSoftPop(soundEnabled);
            }}
            title={showLabels ? "Hide 3D labels" : "Show 3D labels"}
            aria-label={showLabels ? "Hide 3D labels" : "Show 3D labels"}
          >
            <Tag size={16} />
          </button>

          <button
            className="star-hud-btn"
            onClick={() => {
              playSoftPop(soundEnabled);
              setPassportOpen(true);
            }}
            title="Open My Star Passport"
            aria-label={`Open Star Passport: ${earnedStars.length} of ${STAR_BADGES.length} stars`}
          >
            <Star size={15} fill="#f59e0b" color="#d97706" />
            <span>
              {earnedStars.length}/{STAR_BADGES.length}
            </span>
          </button>

          <button
            className="hud-icon-btn"
            onClick={handleShare}
            title="Share Bible Learners Kids"
            aria-label="Share Bible Learners Kids"
          >
            {copiedShare ? <Check size={15} color="#16a34a" /> : <Share2 size={15} />}
          </button>

          <button
            className={`hud-icon-btn ${soundEnabled ? "hud-icon-btn--on" : ""}`}
            onClick={handleToggleSound}
            title={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
            aria-label={
              soundEnabled ? "Mute sound effects" : "Enable sound effects"
            }
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
      </header>

      {/* Polite Welcoming Hint Pill (fades after first interaction) */}
      {showWelcomeHint && !activeLandmark && (
        <div className={`welcome-pill ${isNight ? "glass--night" : ""}`}>
          <Sparkles
            size={15}
            className="welcome-pill__icon"
          />
          <span>Spin the islands or tap a stop!</span>
          <button
            type="button"
            className="welcome-tour-btn"
            onClick={() => handleSelectLandmark("ark")}
          >
            Start Tour →
          </button>
        </div>
      )}

      {/* Active Landmark Interactive Story Drawer */}
      <LandmarkModal
        key={activeLandmark?.id || "none"}
        landmark={activeLandmark}
        isNight={isNight}
        soundEnabled={soundEnabled}
        litLanterns={litLanterns}
        onToggleLantern={handleToggleLantern}
        onPlayHarpNote={handlePlayHarpNote}
        onCelebrate={handleCelebrate}
        onEarnStar={earnStar}
        onOpenArcade={handleOpenArcade}
        onNavigateLandmark={handleSelectLandmark}
        onClose={() => handleSelectLandmark("overview")}
      />

      {/* Star Earned / Share Toast */}
      {toastMsg && (
        <div
          className={`star-toast ${isNight ? "star-toast--night" : ""}`}
          role="status"
          aria-live="polite"
        >
          {toastMsg}
        </div>
      )}

      {/* Star Rewards Passport Modal */}
      <StarPassportModal
        open={passportOpen}
        isNight={isNight}
        earnedStars={earnedStars}
        onClose={() => setPassportOpen(false)}
        onReset={handleResetStars}
      />

      {/* 3-Game Bible Kids Arcade Modal */}
      <BibleArcadeModal
        open={gameOpen}
        initialTab={gameTab}
        isNight={isNight}
        soundEnabled={soundEnabled}
        onWinGame={(badgeId, landmarkId) => {
          earnStar(badgeId);
          sceneApiRef.current?.triggerCelebration(landmarkId);
        }}
        onClose={handleCloseArcade}
      />

      {/* Full Island Map / Quick Jump Sheet */}
      <ExploreMapModal
        open={mapOpen}
        isNight={isNight}
        activeLandmarkId={activeLandmarkId}
        earnedCount={earnedStars.length}
        onSelectLandmark={handleSelectLandmark}
        onOpenArcade={handleOpenArcade}
        onOpenPassport={() => setPassportOpen(true)}
        onClose={() => setMapOpen(false)}
      />

      {/* Bottom Quick-Jump Dock */}
      <nav
        className="bottom-dock-wrap"
        aria-label="Explore island landmarks"
      >
        <div className={`bottom-dock ${isNight ? "glass--night" : ""}`}>
          <button
            className="dock-btn dock-btn--map"
            onClick={() => {
              playSoftPop(soundEnabled);
              setShowWelcomeHint(false);
              setMapOpen(true);
            }}
            style={{ "--dock-color": "#0ea5e9" }}
            aria-label="Open Island Map"
          >
            <span className="dock-emoji" aria-hidden="true">
              🗺️
            </span>
            <span>Map</span>
          </button>

          <button
            className={`dock-btn ${!activeLandmarkId ? "dock-btn--active" : ""}`}
            onClick={() => handleSelectLandmark("overview")}
            style={{ "--dock-color": "#2596be" }}
          >
            <Compass size={17} />
            <span>Island</span>
          </button>

          {LANDMARKS.map((lm) => {
            const active = activeLandmarkId === lm.id && !gameOpen;
            return (
              <button
                key={lm.id}
                className={`dock-btn ${active ? "dock-btn--active" : ""}`}
                onClick={() => handleSelectLandmark(lm.id)}
                style={{ "--dock-color": lm.color }}
              >
                <span
                  className="dock-emoji"
                  aria-hidden="true"
                >
                  {lm.emoji}
                </span>
                <span>{lm.shortLabel}</span>
                {lm.id === "tree" && (
                  <span
                    className="dock-mini-badge"
                    title="Virtue lanterns lit"
                  >
                    {litLanterns.length}/{VIRTUE_LANTERNS.length}
                  </span>
                )}
              </button>
            );
          })}

          <button
            className={`dock-btn ${gameOpen ? "dock-btn--active" : ""}`}
            onClick={() => handleOpenArcade("memory")}
            style={{ "--dock-color": "#f59e0b" }}
          >
            <span className="dock-emoji" aria-hidden="true">
              🎮
            </span>
            <span>Arcade</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
