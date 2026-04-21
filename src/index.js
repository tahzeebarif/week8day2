// index.js
// CLI Entry Point — Multi-Agent Assistant
// Usage: node src/index.js

import "dotenv/config";
import * as readline from "readline";
import { run } from "@openai/agents";
import { routerAgent } from "./agents.js";
import { runGuardrail } from "./guardrails.js";

// ─────────────────────────────────────────────
// TRACING CONFIGURATION
// ─────────────────────────────────────────────
// The OpenAI Agents SDK emits trace events that show:
//   - Which agent handled each step
//   - What tools were called and their results
//   - Handoff decisions between agents
//   - Token usage per step
//
// By default, traces are sent to OpenAI's platform (platform.openai.com/traces).
// To disable tracing, set: OPENAI_AGENTS_DISABLE_TRACING=1 in your .env
//
// In this project, tracing is ENABLED by default so you can observe agent decisions.
// ─────────────────────────────────────────────

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function prompt(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

function printBanner() {
  console.log("\n" + "═".repeat(55));
  console.log("   🤖  MULTI-AGENT CLI ASSISTANT");
  console.log("   OpenAI Agents SDK — Agentic AI Demo");
  console.log("═".repeat(55));
  console.log("   Agents: Router → Math | Programming | General");
  console.log('   Type "exit" or "quit" to stop');
  console.log("═".repeat(55) + "\n");
}

async function processQuery(userInput) {
  console.log("\n⏳ Processing...\n");

  // ── Step 1: Guardrail Check ──────────────────
  console.log("🛡️  Running guardrail check...");
  const guardrailResult = await runGuardrail(userInput);

  if (!guardrailResult.passed) {
    console.log(`\n🚫 [GUARDRAIL BLOCKED]`);
    console.log(`   Reason: ${guardrailResult.reason}`);
    console.log(
      "   Please ask a work-related or educational question.\n"
    );
    return;
  }

  console.log(`✅ Guardrail passed: ${guardrailResult.reason}\n`);

  // ── Step 2: Run Through Router Agent ────────
  console.log("🔀 Router Agent deciding handoff...");

  try {
    const result = await run(routerAgent, userInput, {
      // Run-level config: max 10 turns to prevent infinite loops
      maxTurns: 10,
    });

    // ── Step 3: Display Result ────────────────
    console.log("─".repeat(55));
    console.log("💬 FINAL ANSWER:\n");
    console.log(result.finalOutput);
    console.log("─".repeat(55));

    // Optional: Show which agent gave the final answer
    const lastAgent = result.lastAgent;
    if (lastAgent) {
      console.log(`\n[Handled by: ${lastAgent.name}]`);
    }
  } catch (err) {
    if (err.message?.includes("Max turns")) {
      console.error("⚠️  Agent loop exceeded max turns. Please rephrase.");
    } else {
      console.error("❌ Error during agent run:", err.message);
    }
  }

  console.log();
}

async function main() {
  printBanner();

  while (true) {
    const userInput = await prompt("You: ");
    const trimmed = userInput.trim();

    if (!trimmed) continue;
    if (trimmed.toLowerCase() === "exit" || trimmed.toLowerCase() === "quit") {
      console.log("\n👋 Goodbye!\n");
      rl.close();
      break;
    }

    await processQuery(trimmed);
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
