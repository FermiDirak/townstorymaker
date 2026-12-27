import type { ReactNode } from 'react';

const RAIL_X = 332;
const FONT = 'Nunito, sans-serif';

interface RailButtonProps {
  y: number;
  /** Drawn in a 32 by 32 box. */
  path: string;
  count: string;
  children?: ReactNode;
}

function RailButton({
  y, path, count, children,
}: RailButtonProps) {
  return (
    <g transform={`translate(${RAIL_X - 16} ${y})`}>
      <path d={path} />
      {children}
      <text x={16} y={43} fontSize={10.5} fontWeight={700} textAnchor="middle">{count}</text>
    </g>
  );
}

/** Roughly what TikTok draws on top of a video, so you can see what it would cover. */
export function TikTokOverlay() {
  return (
    <svg
      aria-label="TikTok UI"
      viewBox="0 0 360 640"
      fill="#ffffff"
      fontFamily={FONT}
      style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none',
      }}
    >
      <defs>
        <linearGradient id="tiktok-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <rect y={480} width={360} height={160} fill="url(#tiktok-shade)" />
      <g style={{ filter: 'drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.45))' }}>
        <g fontSize={15} fontWeight={800} textAnchor="middle">
          <text x={133} y={34} opacity={0.7}>Following</text>
          <text x={214} y={34}>For You</text>
          <rect x={201} y={41} width={26} height={2.5} rx={1.25} />
          <path d="M340 35l-5.4-5.4M337 25a7 7 0 1 1-14 0 7 7 0 0 1 14 0z" fill="none" stroke="#ffffff" strokeWidth={2.4} strokeLinecap="round" />
        </g>

        <circle cx={RAIL_X} cy={294} r={20} fill="#8d95a3" stroke="#ffffff" strokeWidth={1.5} />
        <circle cx={RAIL_X} cy={289} r={6.5} />
        <path d={`M${RAIL_X - 12} 308a12 10 0 0 1 24 0a19 19 0 0 1-24 0z`} />
        <circle cx={RAIL_X} cy={314} r={8.5} fill="#fe2c55" />
        <path d={`M${RAIL_X - 4} 314h8M${RAIL_X} 310v8`} stroke="#ffffff" strokeWidth={2} strokeLinecap="round" />

        <RailButton y={336} count="1.2M" path="M16 29C6 21.5 1.5 16.5 1.5 10.8 1.5 6.3 4.9 3 9 3c2.9 0 5.4 1.5 7 4 1.6-2.5 4.1-4 7-4 4.1 0 7.5 3.3 7.5 7.8C30.5 16.5 26 21.5 16 29z" />
        <RailButton y={391} count="8,431" path="M16 3C7.7 3 1.5 8.2 1.5 15c0 6.6 5.9 11.5 13.5 11.8V31c8.5-3.5 15.5-9 15.5-16C30.5 8.2 24.3 3 16 3z">
          <g fill="#4a4f58">
            <circle cx={9} cy={15} r={2.2} />
            <circle cx={16} cy={15} r={2.2} />
            <circle cx={23} cy={15} r={2.2} />
          </g>
        </RailButton>
        <RailButton y={446} count="96.5K" path="M7 3h18a2 2 0 0 1 2 2v23.5c0 1-1.1 1.5-1.9.9L16 22.5l-9.1 6.9c-.8.6-1.9.1-1.9-.9V5a2 2 0 0 1 2-2z" />
        <RailButton y={501} count="54.1K" path="M18.5 4.5c0-1 1.1-1.5 1.9-.9l10.2 9.3c.6.6.6 1.5 0 2.1l-10.2 9.3c-.8.6-1.9.1-1.9-.9v-4.7C11.5 18.5 6 20.5 1.8 26c-.4.5-1.2.2-1.1-.4C2 16.5 8 9.7 18.5 9.1z" />
        <circle cx={RAIL_X} cy={584} r={18} fill="#23262d" />
        <circle cx={RAIL_X} cy={584} r={8} fill="#8d95a3" />

        <text x={14} y={556} fontSize={15} fontWeight={800}>yourname</text>
        <text x={14} y={577} fontSize={13.5} fontWeight={600}>Your caption goes here #inthistown</text>
        <path d="M18.5 599.5v-9l6-1.3v8.5M18.5 599.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM24.5 597.7a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" stroke="#ffffff" strokeWidth={1.2} />
        <text x={31} y={600} fontSize={12.5} fontWeight={600}>original sound - yourname</text>
      </g>
    </svg>
  );
}
