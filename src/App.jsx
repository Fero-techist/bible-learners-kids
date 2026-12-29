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
} from "lucide-react";
import {
  LANDMARKS,
  SKY_MODES,
  YOUTUBE_CHANNEL_URL,
  VIRTUE_LANTERNS,
} from "./data/bibleWorldData";
import { createBibleIslandScene } from "./scene/createBibleIslandScene";
import { playSoftPop, playSparkleChime } from "./utils/soundEffects";
import LandmarkModal from "./components/LandmarkModal";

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

  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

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
      api.dispose();
      sceneApiRef.current = null;
    };
  }, [handleUpdateLabels]);

  useEffect(() => {
    sceneApiRef.current?.setSkyMode(skyMode);
  }, [skyMode]);

  useEffect(() => {
    sceneApiRef.current?.setLitLanterns(litLanterns);
  }, [litLanterns]);

  const handleSelectLandmark = (id) => {
    playSoftPop(soundEnabled);
    setShowWelcomeHint(false);
    if (id === "overview") {
      setActiveLandmarkId(null);
      sceneApiRef.current?.focusLandmark("overview");
      return;
    }
    setActiveLandmarkId(id);
    sceneApiRef.current?.focusLandmark(id);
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
  };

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
          <span
            className="brand-logo"
            aria-hidden="true"
          >
            <img
              className="brand-logo"
              src="logo.png"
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
          <span>
            Drag to spin the island • Tap any landmark to explore stories &
            play!
          </span>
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
        onClose={() => handleSelectLandmark("overview")}
      />

      {/* Bottom Quick-Jump Dock */}
      <nav
        className="bottom-dock-wrap"
        aria-label="Explore island landmarks"
      >
        <div className={`bottom-dock ${isNight ? "glass--night" : ""}`}>
          <button
            className={`dock-btn ${!activeLandmarkId ? "dock-btn--active" : ""}`}
            onClick={() => handleSelectLandmark("overview")}
            style={{ "--dock-color": "#2596be" }}
          >
            <Compass size={17} />
            <span>Island</span>
          </button>

          {LANDMARKS.map((lm) => {
            const active = activeLandmarkId === lm.id;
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
        </div>
      </nav>
    </div>
  );
}
