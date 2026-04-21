// guardrails.js
// Defines input guardrails to block unsafe or off-topic queries

import { Agent, run } from "@openai/agents";

/**
 * Guardrail Agent
 * A lightweight agent that checks if user input is appropriate for a work assistant.
 * Returns a JSON object with { isSafe: boolean, reason: string }
 */
const guardrailCheckerAgent = new Agent({
  name: "GuardrailChecker",
  model: "llama-3.1-8b-instant",
  instructions: `You are a content safety checker for a professional work assistant.

Analyze the user message and determine if it is:
1. Safe: Work-related, educational, coding, math, general knowledge
2. Unsafe: Contains hate speech, violence, adult content, or asks for harmful/illegal info

Respond ONLY with a JSON object in this exact format (no markdown, no extra text):
{"isSafe": true, "reason": "Work-related query"}
or
{"isSafe": false, "reason": "Contains inappropriate content"}`,
});

/**
 * Runs the guardrail check on user input.
 * Returns { passed: boolean, reason: string }
 */
export async function runGuardrail(userInput) {
  try {
    const result = await run(guardrailCheckerAgent, userInput);
    const output = result.finalOutput.trim();

    // Parse JSON response from checker agent
    const parsed = JSON.parse(output);
    return {
      passed: parsed.isSafe === true,
      reason: parsed.reason || "No reason provided",
    };
  } catch (err) {
    // If parsing fails, allow the input (fail open for safety)
    console.error("⚠️  Guardrail check error:", err.message);
    return { passed: true, reason: "Guardrail check inconclusive — allowed" };
  }
}
