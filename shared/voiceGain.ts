const TARGET_LOUDNESS = 0.17;
const MAX_GAIN = 12;
const FRAME_SECONDS = 0.02;
/** Quieter parts are pauses, so they don't count toward a recording's loudness. */
const PAUSE_RATIO = 0.1;

/** How much to turn a recording up or down so every line is equally loud, without distorting it. */
export default function voiceGain(samples: Float32Array, sampleRate: number): number {
  const frameLength = Math.round(sampleRate * FRAME_SECONDS);
  const powers: number[] = [];
  let peak = 0;
  for (let start = 0; start + frameLength <= samples.length; start += frameLength) {
    let sum = 0;
    for (let index = start; index < start + frameLength; index += 1) {
      sum += samples[index] ** 2;
      peak = Math.max(peak, Math.abs(samples[index]));
    }
    powers.push(sum / frameLength);
  }
  if (peak === 0) return 1;
  const threshold = powers.reduce((most, power) => Math.max(most, power), 0) * PAUSE_RATIO ** 2;
  const spoken = powers.filter((power) => power > threshold);
  const loudness = Math.sqrt(spoken.reduce((total, power) => total + power, 0) / spoken.length);
  return Math.min(TARGET_LOUDNESS / loudness, 1 / peak, MAX_GAIN);
}
