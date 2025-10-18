export type PeriodType = 'day' | 'week' | 'month' | 'quarter';

export interface Top3ItemRecord {
  id: string;
  periodType: PeriodType;
  periodKey: string;
  order: number;
  title: string;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ReflectionRecord {
  id: string;
  periodType: PeriodType;
  periodKey: string;
  note: string;
  updatedAt: number;
}
