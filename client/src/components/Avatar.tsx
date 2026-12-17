type Props = {
  name: string;
  size?: number;
};

function colorFromString(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  const hue = h % 360;
  return `hsl(${hue} 70% 55%)`;
}

export default function Avatar({ name, size = 36 }: Props) {
  const letter = (name?.trim()?.[0] ?? "?").toUpperCase();
  const bg = colorFromString(name || "user");
  return (
    <div
      className="flex items-center justify-center rounded-full font-bold text-black/80 select-none"
      style={{ width: size, height: size, background: bg }}
      aria-label="avatar"
    >
      {letter}
    </div>
  );
}

