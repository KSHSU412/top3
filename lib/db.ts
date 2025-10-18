import Dexie, { type Table } from 'dexie';
import type { ReflectionRecord, Top3ItemRecord } from './types';

class Top3Database extends Dexie {
  items!: Table<Top3ItemRecord, string>;
  reflections!: Table<ReflectionRecord, string>;

  constructor() {
    super('top3-db');
    this.version(1).stores({
      items: 'id, periodType, periodKey, order, [periodType+periodKey]',
      reflections: 'id, periodType, periodKey, [periodType+periodKey]'
    });
  }
}

let dbInstance: Top3Database | null = null;

export const getDb = () => {
  if (typeof window === 'undefined') {
    throw new Error('Dexie can only be used in the browser');
  }
  if (!dbInstance) {
    dbInstance = new Top3Database();
  }
  return dbInstance;
};
