import { useEffect, useRef } from "react";
import { HEART_COLORS, rand } from "../constants";

class Heart {
  constructor(init = false) {
    this.reset(init);
  }
  reset(init = false) {
    this.x = rand(0, window.innerWidth);
    this.y = init ? rand(-window.innerHeight, window.innerHeight) : window.innerHeight + 30;
    this.size = rand(8, 26);
    this.speedY = rand(0.4, 1.5);
    this.speedX = rand(-0.45, 0.45);
    this.rot = rand(0, Math.PI * 2);
    this.rotSpeed = rand(-0.025, 0.025);
    this.alpha = rand(0.22, 0.72);
    this.color = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
    this.wobble = rand(0, Math.PI * 2);
    this.wobbleSpd = rand(0.02, 0.055);
  }
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    const s = this.size;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.5);
    ctx.bezierCurveTo(s * 0.9, -s * 1.2, s * 1.5, s * 0.3, 0, s);
    ctx.bezierCurveTo(-s * 1.5, s * 0.3, -s * 0.9, -s * 1.2, 0, -s * 0.5);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.restore();
  }
  update() {
    this.wobble += this.wobbleSpd;
    this.x += this.speedX + Math.sin(this.wobble) * 0.6;
    this.y -= this.speedY;
    this.rot += this.rotSpeed;
    if (this.y < -40) this.reset();
  }
}

export default function HeartCanvas() {
  const canvasRef = useRef(null);
  const heartsRef = useRef([]);
  const rafRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W, H;

    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    heartsRef.current = Array.from({ length: 70 }, (_, i) => new Heart(i < 70));

    function loop() {
      ctx.clearRect(0, 0, W, H);
      heartsRef.current.forEach((h) => {
        h.update();
        h.draw(ctx);
      });
      rafRef.current = requestAnimationFrame(loop);
    }
    loop();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}
    />
  );
}
