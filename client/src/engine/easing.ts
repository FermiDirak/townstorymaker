export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function mix(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

export function smooth(amount: number): number {
  const x = clamp(amount);
  return x * x * (3 - 2 * x);
}

const OVERSHOOT = 1.4;

export function snap(amount: number): number {
  const x = clamp(amount) - 1;
  return 1 + (OVERSHOOT + 1) * x ** 3 + OVERSHOOT * x ** 2;
}

export function progress(time: number, start: number, seconds: number): number {
  if (seconds <= 0) return time >= start ? 1 : 0;
  return clamp((time - start) / seconds);
}
