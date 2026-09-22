export function arrayChunk<T>(arr: ArrayLike<T>, size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(Array.prototype.slice.call(arr, i, i + size));
  }
  return out;
} 