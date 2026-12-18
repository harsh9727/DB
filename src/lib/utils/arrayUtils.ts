/**
 * Reorders an item inside an array without mutating the source array.
 */
export function reorderArrayItem<T>(
  items: readonly T[],
  index: number,
  direction: -1 | 1
): T[] {
  const targetIndex = index + direction;
  if (
    index < 0 ||
    index >= items.length ||
    targetIndex < 0 ||
    targetIndex >= items.length
  ) {
    return [...items];
  }

  const copy = [...items];
  const [moved] = copy.splice(index, 1);
  copy.splice(targetIndex, 0, moved);
  return copy;
}
