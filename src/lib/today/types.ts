export type DashboardData = {
  day: string;
  priority: string;
  todos: { id: string; title: string; day: string }[];
  habits: { id: string; title: string; done: boolean }[];
  yearWord: string;
  sky: string;
  points: number;
  level: number;
  streak: number;
  complete: number;
};
