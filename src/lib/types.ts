export type IKUData = {
  id: string;
  strategicGoal: string;
  indicator: string;
  unit: string;
  targets: { year: number; value: number | null }[];
  achievements: { year: number; value: number | null }[];
};
