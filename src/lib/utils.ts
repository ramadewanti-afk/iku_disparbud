import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { IKUData } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateLinearProjection(data: { year: number; value: number | null }[]) {
  const validData = data.filter(d => d.value !== null && d.year !== null) as { year: number; value: number }[];
  if (validData.length < 2) return [];

  const n = validData.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;

  validData.forEach(p => {
    sumX += p.year;
    sumY += p.value;
    sumXY += p.year * p.value;
    sumX2 += p.year * p.year;
  });

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - (sumX) ** 2);
  const intercept = (sumY - slope * sumX) / n;
  
  if (isNaN(slope) || isNaN(intercept)) return [];

  const projections: { year: number; value: number }[] = [];
  const allYears = data.map(d => d.year);
  const maxYear = allYears.length > 0 ? Math.max(...allYears) : new Date().getFullYear();

  for (let year = Math.min(...allYears); year <= maxYear; year++) {
    projections.push({
      year,
      value: Math.max(0, slope * year + intercept),
    });
  }
  return projections;
}

export const getPerformanceColor = (percentage: number | null) => {
  if (percentage === null) return 'bg-muted text-muted-foreground';
  if (percentage >= 100) return 'bg-accent/20 text-accent';
  if (percentage >= 80) return 'bg-yellow-500/20 text-yellow-500';
  return 'bg-destructive/20 text-destructive';
};
