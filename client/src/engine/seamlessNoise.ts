import seededRandom from './seededRandom';

/** Smooth noise from 0 to 1 that repeats at its edges, `size` by `size`. */
export default function seamlessNoise(size: number, seed: string, cells: number, octaves = 4): Float32Array {
  const values = new Float32Array(size * size);
  let strength = 1;
  let total = 0;
  for (let octave = 0; octave < octaves; octave += 1) {
    const count = cells * 2 ** octave;
    const random = seededRandom(`${seed}/${octave}`);
    const grid = Float32Array.from({ length: count * count }, random);
    for (let y = 0; y < size; y += 1) {
      const gridY = (y / size) * count;
      const top = Math.floor(gridY);
      const down = gridY - top;
      const smoothDown = down * down * (3 - 2 * down);
      for (let x = 0; x < size; x += 1) {
        const gridX = (x / size) * count;
        const left = Math.floor(gridX);
        const across = gridX - left;
        const smoothAcross = across * across * (3 - 2 * across);
        const right = (left + 1) % count;
        const bottom = (top + 1) % count;
        const upper = grid[top * count + left] * (1 - smoothAcross) + grid[top * count + right] * smoothAcross;
        const lower = grid[bottom * count + left] * (1 - smoothAcross) + grid[bottom * count + right] * smoothAcross;
        values[y * size + x] += strength * (upper * (1 - smoothDown) + lower * smoothDown);
      }
    }
    total += strength;
    strength *= 0.5;
  }
  return values.map((value) => value / total);
}
