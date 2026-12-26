import { createContext, useContext } from 'react';
import { StyleSheet, Text as NativeText, type TextProps as NativeTextProps } from 'react-native';
import { colors, type ColorName } from '../theme';
import { fontFamily, fontSize } from '../tokens';

export enum TextVariant {
  Display = 'display',
  Script = 'script',
  Body = 'body',
  /** Body text for pages that people read, with more room between lines. */
  Reading = 'reading',
  Caption = 'caption',
  Number = 'number',
  Mono = 'mono',
}

/** Makes all the text inside it one color, whatever color each piece asks for. */
export const TextColorContext = createContext<ColorName | null>(null);

interface TextProps extends NativeTextProps {
  variant?: TextVariant;
  color?: ColorName;
}

export function Text({
  variant = TextVariant.Body, color = 'foreground', style, ...props
}: TextProps) {
  const sharedColor = useContext(TextColorContext);
  return <NativeText {...props} style={[styles[variant], { color: colors[sharedColor ?? color] }, style]} />;
}

const styles = StyleSheet.create({
  [TextVariant.Display]: {
    fontFamily: fontFamily.ui, fontSize: fontSize.display, lineHeight: 28, fontWeight: '600',
  },
  [TextVariant.Script]: { fontFamily: fontFamily.ui, fontSize: fontSize.heading, lineHeight: 24 },
  [TextVariant.Body]: { fontFamily: fontFamily.ui, fontSize: fontSize.body, lineHeight: 16 },
  [TextVariant.Reading]: { fontFamily: fontFamily.ui, fontSize: fontSize.reading, lineHeight: 20 },
  [TextVariant.Caption]: { fontFamily: fontFamily.ui, fontSize: fontSize.caption, lineHeight: 16 },
  [TextVariant.Number]: {
    fontFamily: fontFamily.ui, fontSize: fontSize.caption, lineHeight: 16, fontVariant: ['tabular-nums'],
  },
  [TextVariant.Mono]: { fontFamily: fontFamily.mono, fontSize: fontSize.caption, lineHeight: 16 },
});
