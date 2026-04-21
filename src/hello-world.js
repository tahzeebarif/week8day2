// hello-world.js
// Part 2: Hello World Agent - verifies SDK installation and basic usage

import "dotenv/config";
import { Agent, run } from "@openai/agents";

// Create a basic agent with name and instructions
const assistant = new Agent({
  name: "Assistant",
  instructions: "You are a helpful assistant.",
  model: "llama-3.1-8b-instant",
});

async function main() {
  console.log("🤖 Hello World Agent\n");

  const result = await run(assistant, "Say hello and introduce yourself briefly.");

  console.log("Agent Output:");
  console.log(result.finalOutput);
}

main().catch(console.error);
