// Avatars are bingo balls: a colored ball, a white face, the person's initial.
const BALL_COLORS = ["#2f9e57", "#2f7fd8", "#7a55df", "#ee7712", "#dc4683", "#d4a514", "#16a3a3"];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function ballColor(username: string) {
  return BALL_COLORS[hash(username) % BALL_COLORS.length];
}

export default function BingoBall({
  username,
  size = 40,
  className = "",
}: {
  username: string;
  size?: number;
  className?: string;
}) {
  const color = ballColor(username);
  const letter = (username[0] ?? "?").toUpperCase();
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 32% 28%, color-mix(in srgb, ${color} 55%, white) 0%, ${color} 45%, color-mix(in srgb, ${color} 75%, black) 100%)`,
      }}
      aria-hidden
    >
      <span
        className="font-display flex items-center justify-center rounded-full bg-white font-bold text-[#16233f]"
        style={{ width: size * 0.56, height: size * 0.56, fontSize: size * 0.3 }}
      >
        {letter}
      </span>
    </span>
  );
}
