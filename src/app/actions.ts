"use server";

import { generateExecutiveSummary } from "@/ai/flows/generate-executive-summary";
import { generateRecommendations } from "@/ai/flows/generate-recommendations";
import type { IKUData } from "@/lib/types";

export async function getExecutiveSummaryAction(
  ikuData: IKUData
): Promise<string> {
  try {
    const { summary } = await generateExecutiveSummary({
      ikuData: JSON.stringify(ikuData, null, 2),
    });
    return summary;
  } catch (error) {
    console.error("Error generating executive summary:", error);
    throw new Error("Failed to generate executive summary.");
  }
}

export async function getRecommendationsAction(
  ikuData: IKUData
): Promise<string> {
  try {
    const { recommendations } = await generateRecommendations({
      ikuData: JSON.stringify(ikuData, null, 2),
    });
    return recommendations;
  } catch (error) {
    console.error("Error generating recommendations:", error);
    throw new Error("Failed to generate recommendations.");
  }
}
