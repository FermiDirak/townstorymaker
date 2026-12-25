import { StyleSheet, Text as NativeText, type TextProps as NativeTextProps } from 'react-native';
import { colors, type ColorName } from '../theme';
import { fontFamily, fontSize } from '../tokens';

export enum TextVariant {
  Display = 'display',
  Script = 'script',
  Body = 'body',
  Caption = 'caption',
  Mono = 'mono',
}

interface TextProps extends NativeTextProps {
  variant?: TextVariant;
  color?: ColorName;
}

export function Text({
  variant = TextVariant.Body, color = 'foreground', style, ...props
}: TextProps) {
  return <NativeText {...props} style={[styles[variant], { color: colors[color] }, style]} />;
}

const styles = StyleSheet.create({
  [TextVariant.Display]: {
    fontFamily: fontFamily.ui, fontSize: fontSize.display, lineHeight: 28, fontWeight: '600',
  },
  [TextVariant.Script]: { fontFamily: fontFamily.ui, fontSize: fontSize.heading, lineHeight: 24 },
  [TextVariant.Body]: { fontFamily: fontFamily.ui, fontSize: fontSize.body, lineHeight: 16 },
  [TextVariant.Caption]: { fontFamily: fontFamily.ui, fontSize: fontSize.caption, lineHeight: 16 },
  [TextVariant.Mono]: { fontFamily: fontFamily.mono, fontSize: fontSize.caption, lineHeight: 16 },
});
