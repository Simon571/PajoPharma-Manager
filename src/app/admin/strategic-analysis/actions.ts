"use server";

import { runStrategicAnalysis, type StrategicAnalysisInput, type StrategicAnalysisOutput } from "@/ai/flows/strategic-analysis";

export async function getStrategicAnalysis(input: StrategicAnalysisInput): Promise<StrategicAnalysisOutput> {
  try {
    const output = await runStrategicAnalysis(input);
    return output;
  } catch (error) {
    console.error("Error running strategic analysis flow:", error);
    throw new Error("Failed to get strategic analysis from the AI model.");
  }
}