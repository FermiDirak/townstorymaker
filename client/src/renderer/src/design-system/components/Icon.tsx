import { colors, type ColorName } from '../theme';

export enum IconName {
  Play = 'play',
  Pause = 'pause',
  Previous = 'previous',
  Next = 'next',
  SafeArea = 'safeArea',
  Export = 'export',
  Warning = 'warning',
  Copy = 'copy',
  Check = 'check',
  Sound = 'sound',
  Trash = 'trash',
  Expand = 'expand',
  Collapse = 'collapse',
  List = 'list',
  Film = 'film',
  Box = 'box',
  Music = 'music',
  Microphone = 'microphone',
  Info = 'info',
  Folder = 'folder',
  Help = 'help',
  Close = 'close',
}

const PATHS: Record<IconName, string> = {
  [IconName.Play]: 'M5 3.2v9.6L12.8 8z',
  [IconName.Pause]: 'M4.5 3.5h2v9h-2zM9.5 3.5h2v9h-2z',
  [IconName.Previous]: 'M11.5 3.5v9L5.5 8zM4 3.5v9',
  [IconName.Next]: 'M4.5 3.5v9l6-4.5zM12 3.5v9',
  [IconName.SafeArea]: 'M4.5 1.5h7a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1zM3.5 11h9M10 5v3.5',
  [IconName.Export]: 'M8 10V2.5M5 5.2l3-2.9 3 2.9M3 9.5v3a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3',
  [IconName.Copy]: 'M6 5.5h6.5a1 1 0 0 1 1 1V13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1zM10.5 3V2.5a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1V9a1 1 0 0 0 1 1',
  [IconName.Check]: 'M3 8.5 6.5 12 13 4.5',
  [IconName.Sound]: 'M2.5 6v4H5l3.5 3V3L5 6zM11 6a3 3 0 0 1 0 4M12.8 4.2a5.5 5.5 0 0 1 0 7.6',
  [IconName.Trash]: 'M2.5 4.5h11M6 4.5v-2h4v2M4 4.5l.6 9h6.8l.6-9M6.7 7v4M9.3 7v4',
  [IconName.Expand]: 'M3.5 6 8 10.5 12.5 6',
  [IconName.Collapse]: 'M3.5 10 8 5.5 12.5 10',
  [IconName.List]: 'M6 4h7.5M6 8h7.5M6 12h7.5M2.8 4h.1M2.8 8h.1M2.8 12h.1',
  [IconName.Film]: 'M3 2.5h10a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zM5 2.5v11M11 2.5v11M2 6.2h3M2 9.8h3M11 6.2h3M11 9.8h3',
  [IconName.Box]: 'M8 1.8 13.5 4.9v6.2L8 14.2 2.5 11.1V4.9zM2.5 4.9 8 8l5.5-3.1M8 8v6.2',
  [IconName.Music]: 'M6 12V3.5l7-1.5v8.5M6 12a1.8 1.8 0 1 1-3.6 0A1.8 1.8 0 0 1 6 12zM13 10.5a1.8 1.8 0 1 1-3.6 0 1.8 1.8 0 0 1 3.6 0z',
  [IconName.Microphone]: 'M8 1.8a2 2 0 0 1 2 2V8a2 2 0 0 1-4 0V3.8a2 2 0 0 1 2-2zM3.5 7.8a4.5 4.5 0 0 0 9 0M8 12.3v2',
  [IconName.Info]: 'M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0zM8 7.4v3.4M8 5v.1',
  [IconName.Folder]: 'M2 12V4a1 1 0 0 1 1-1h3.2l1.6 1.8H13a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z',
  [IconName.Help]: 'M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0zM6.2 6.4a1.8 1.8 0 1 1 2.7 1.6c-.6.3-.9.7-.9 1.3M8 11.2v.1',
  [IconName.Close]: 'M4 4l8 8M12 4l-8 8',
  [IconName.Warning]: 'M8 2.5 14 13H2zM8 6.5v3M8 11.2v.1',
};

const FILLED = new Set([IconName.Play, IconName.Pause, IconName.Previous, IconName.Next]);

interface IconProps {
  name: IconName;
  color?: ColorName;
  size?: number;
}

export function Icon({ name, color = 'foreground', size = 14 }: IconProps) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill={FILLED.has(name) ? colors[color] : 'none'}
      stroke={colors[color]}
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
