export default function Confetti({ pieces }) {
  return (
    <>
      {pieces.map(p => (
        <div
          key={p.id}
          className="val-confetti"
          style={{
            left:  p.x + "px",
            top:   p.y + "px",
            width: p.size + "px",
            height: p.size + "px",
            background: p.color,
            borderRadius: p.round ? "50%" : "3px",
            "--dx": p.dx + "px",
            "--dy": p.dy + "px",
            "--dur": p.dur + "s",
          }}
        />
      ))}
    </>
  );
}
