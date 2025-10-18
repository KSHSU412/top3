import { getDb } from './db';
import type { ReflectionRecord, Top3ItemRecord } from './types';

interface BackupPayload {
  v: number;
  exportedAt: number;
  items: Top3ItemRecord[];
  reflections: ReflectionRecord[];
}

const BACKUP_VERSION = 1;

export async function exportTop3(): Promise<Blob> {
  const db = getDb();
  const [items, reflections] = await Promise.all([
    db.items.orderBy('createdAt').toArray(),
    db.reflections.orderBy('updatedAt').toArray()
  ]);

  const payload: BackupPayload = {
    v: BACKUP_VERSION,
    exportedAt: Date.now(),
    items,
    reflections
  };

  const json = JSON.stringify(payload, null, 2);
  return new Blob([json], { type: 'application/json' });
}

export async function importTop3(file: File): Promise<void> {
  const text = await file.text();
  let data: BackupPayload;

  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error('Invalid JSON file.');
  }

  if (!data || typeof data !== 'object' || data.v !== BACKUP_VERSION) {
    throw new Error('Unsupported backup version.');
  }

  const db = getDb();

  await db.transaction('rw', db.items, db.reflections, async () => {
    await db.items.clear();
    await db.reflections.clear();

    if (Array.isArray(data.items) && data.items.length > 0) {
      await db.items.bulkAdd(data.items);
    }

    if (Array.isArray(data.reflections) && data.reflections.length > 0) {
      await db.reflections.bulkAdd(data.reflections);
    }
  });
}
