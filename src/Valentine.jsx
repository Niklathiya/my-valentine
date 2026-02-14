import { useState, useEffect, useRef, useCallback } from "react";
import "./Valentine.css";
import HeartCanvas from "./components/HeartCanvas";
import Confetti from "./components/Confetti";
import { NO_LABELS, CONF_COLORS, rand } from "./constants";

/* ─── MAIN APP ─── */
export default function Valentine() {
  const [screen,   setScreen]   = useState("popup");   // popup | question | yes
  const [name,     setName]     = useState("");
  const [userName, setUserName] = useState("Sweetheart");

  /* No-button state */
  const [noPos,    setNoPos]    = useState({ x: 0, y: 0 });
  const [noMisses, setNoMisses] = useState(0);
  const [noScale,  setNoScale]  = useState(1);
  const [noReady,  setNoReady]  = useState(false);
  const noBtnRef = useRef(null);
  const cardRef  = useRef(null);

  /* Confetti */
  const [confetti, setConfetti] = useState([]);

  /* Place No button after stage appears */
  useEffect(() => {
    if (screen !== "question") return;
    const timer = setTimeout(() => {
      const bw = noBtnRef.current?.offsetWidth  || 160;
      const bh = noBtnRef.current?.offsetHeight || 46;
      const cardRect = cardRef.current?.getBoundingClientRect() || { left: 0, top: 0, right: 0, bottom: 0 };
      const safeZone = 24;

      let px, py;
      for (let i = 0; i < 20; i++) {
        px = rand(24, window.innerWidth  - bw - 24);
        py = rand(24, window.innerHeight - bh - 24);

        const overlapsCard = (
          px < cardRect.right + safeZone &&
          px + bw > cardRect.left - safeZone &&
          py < cardRect.bottom + safeZone &&
          py + bh > cardRect.top - safeZone
        );
        if (!overlapsCard) break;
      }

      setNoPos({ x: px, y: py });
      setNoReady(true);
    }, 600);
    return () => clearTimeout(timer);
  }, [screen]);

  /* ── Popup submit ── */
  const handleStart = useCallback(() => {
    const trimmed = name.trim();
    setUserName(trimmed || "Sweetheart");
    setScreen("question");
  }, [name]);

  /* ── No button flee ── */
  const runAway = useCallback((clientX, clientY) => {
    setNoMisses(prev => {
      const next  = prev + 1;
      const scale = Math.max(0.5, 1 - next * 0.045);
      setNoScale(scale);
      return next;
    });

    const bw  = (noBtnRef.current?.offsetWidth  || 160) * noScale;
    const bh  = (noBtnRef.current?.offsetHeight || 46)  * noScale;
    const pad = 28;
    
    // Check if Yes card exists to avoid overlap
    const cardRect = cardRef.current?.getBoundingClientRect() || { left: 0, top: 0, right: 0, bottom: 0 };
    const safeZone = 30; // Extra padding around the card

    let px, py;

    for (let i = 0; i < 25; i++) {
      px = rand(pad, window.innerWidth  - bw - pad);
      py = rand(pad, window.innerHeight - bh - pad);
      
      const dx = px + bw / 2 - clientX;
      const dy = py + bh / 2 - clientY;
      
      // Check if it's far enough from cursor (at least 160px)
      const farFromCursor = Math.sqrt(dx * dx + dy * dy) > 160;

      // Check if it's NOT overlapping with the card
      const overlapsCard = (
        px < cardRect.right + safeZone &&
        px + bw > cardRect.left - safeZone &&
        py < cardRect.bottom + safeZone &&
        py + bh > cardRect.top - safeZone
      );

      if (farFromCursor && !overlapsCard) break;
    }
    setNoPos({ x: px, y: py });
  }, [noScale]);

  /* ── Yes button ── */
  const sayYes = useCallback(() => {
    setScreen("yes");
    // Spawn confetti
    const pieces = Array.from({ length: 90 }, (_, i) => ({
      id:    i,
      x:     rand(10, window.innerWidth  - 10),
      y:     rand(10, window.innerHeight * 0.55),
      size:  rand(6, 15),
      color: CONF_COLORS[Math.floor(Math.random() * CONF_COLORS.length)],
      dx:    rand(-220, 220),
      dy:    rand(180, 600),
      dur:   rand(1.2, 2.6),
      round: Math.random() > 0.45,
    }));
    setConfetti(pieces);
    setTimeout(() => setConfetti([]), 3000);
  }, []);

  const noLabel = NO_LABELS[Math.min(noMisses, NO_LABELS.length - 1)];

  return (
    <>
      <HeartCanvas />

      {/* ── NAME POPUP ── */}
      <div className={`val-overlay${screen !== "popup" ? " hidden" : ""}`}>
        <div className="val-popup">
          <div className="val-popup-hearts">💝 💖 💝</div>
          <h1>Hello, Sweetheart!</h1>
          <div className="val-input-wrap">
            <span className="val-input-icon">💌</span>
            <input
              type="text"
              placeholder="Your name…"
              maxLength={30}
              autoComplete="off"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleStart()}
              autoFocus
            />
          </div>
          <button className="val-btn-start" onClick={handleStart}>
            Open the Letter ✨
          </button>
        </div>
      </div>

      {/* ── QUESTION STAGE ── */}
      <div className={`val-stage${screen === "question" ? " visible" : ""}`}>
        <div className="val-card" ref={cardRef}>
          <span className="val-card-deco">💗</span>
          <div className="val-greeting">Hey, {userName}…</div>
          <div className="val-question">
            Will you be<br />my Valentine?
          </div>
          <div className="val-sub">Click carefully — one button means forever 🌹</div>
          <div className="val-btn-row">
            <button className="val-btn-yes" onClick={sayYes}>
              Yes, of course! 💖
            </button>
          </div>
        </div>
      </div>

      {/* ── NO BUTTON (floats freely) ── */}
      {screen === "question" && noReady && (
        <button
          ref={noBtnRef}
          className="val-btn-no"
          style={{
            left:      noPos.x + "px",
            top:       noPos.y + "px",
          }}
          onMouseEnter={e => runAway(e.clientX, e.clientY)}
          onTouchStart={e => {
            e.preventDefault();
            runAway(e.touches[0].clientX, e.touches[0].clientY);
          }}
          onClick={e => runAway(e.clientX, e.clientY)}
        >
          {noLabel}
        </button>
      )}

      {/* ── YES SCREEN ── */}
      <div className={`val-yes-screen${screen === "yes" ? " visible" : ""}`}>
        <div className="val-yes-card">
          <span className="val-yes-emoji">💍</span>
          <div className="val-yes-title">Yay, {userName}! 🎉</div>
          <div className="val-yes-msg">
            You just made my heart the happiest<br />
            heart in the entire universe. 🌸<br /><br />
            Happy Valentine's Day, my love! 💕
          </div>
          <span className="val-yes-hearts">💖 💘 💖 💘 💖</span>
        </div>
      </div>

      {/* ── CONFETTI ── */}
      <Confetti pieces={confetti} />
    </>
  );
}