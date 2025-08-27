"use server";

import { suggestOrderAmounts, type SuggestOrderAmountsInput, type SuggestOrderAmountsOutput } from "@/ai/flows/suggest-order-amounts";

export async function runSuggestOrderAmounts(input: SuggestOrderAmountsInput): Promise<SuggestOrderAmountsOutput> {
  try {
    const output = await suggestOrderAmounts(input);
    return output;
  } catch (error) {
    console.error("Error running suggestOrderAmounts flow:", error);
    throw new Error("Failed to get suggestions from the AI model.");
  }
}