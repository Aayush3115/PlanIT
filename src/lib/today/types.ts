export type DashboardData = {
  day: string;
  priorities: { id: string; title: string }[];
  todos: { id: string; title: string; day: string }[];
  habits: { id: string; title: string; done: boolean }[];
  yearWord: string;
  sky: string;
  points: number;
  level: number;
  streak: number;
  complete: number;
};
