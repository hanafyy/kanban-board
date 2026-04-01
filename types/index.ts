export type Column = 'backlog' | 'in_progress' | 'review' | 'done';
export type Priority = 'high' | 'medium' | 'low';

export interface Task {
  id: string; // json-server v1 uses string IDs
  title: string;
  description: string;
  column: Column;
  priority: Priority;
}

export type CreateTaskInput = Omit<Task, 'id'>;
export type UpdateTaskInput = Partial<Omit<Task, 'id'>>;

export const COLUMNS: { id: Column; label: string; color: string }[] = [
  { id: 'backlog', label: 'TO DO', color: '#1976d2' },
  { id: 'in_progress', label: 'IN PROGRESS', color: '#ed6c02' },
  { id: 'review', label: 'IN REVIEW', color: '#7b1fa2' },
  { id: 'done', label: 'DONE', color: '#2e7d32' },
];

export const PRIORITY_CONFIG: Record<Priority, { label: string; bg: string; color: string }> = {
  high: { label: 'HIGH', bg: '#ffebee', color: '#c62828' },
  medium: { label: 'MEDIUM', bg: '#fff3e0', color: '#e65100' },
  low: { label: 'LOW', bg: '#e0f7fa', color: '#00838f' },
};
