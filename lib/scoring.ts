import type { Top3ItemRecord } from './types';

export const calculateMomentum = (items: Top3ItemRecord[]) => {
  if (items.length === 0) {
    return 0;
  }
  const completed = items.filter((item) => item.completed).length;
  return Math.round((completed / 3) * 100);
};
