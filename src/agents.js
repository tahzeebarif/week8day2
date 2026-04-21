// agents.js
// Defines all agents: Math Agent, Programming Agent, General Q&A Agent, and Router Agent

import { Agent, handoff } from "@openai/agents";
import { calculatorTool, wordCounterTool, textFormatterTool } from "./tools.js";

// ─────────────────────────────────────────────
// 1. MATH AGENT
//    Handles arithmetic, algebra, and number problems.
//    Uses the calculatorTool for actual computations.
// ─────────────────────────────────────────────
export const mathAgent = new Agent({
  name: "MathAgent",
  model: "llama-3.1-8b-instant",
  instructions: `You are a math expert assistant.
You solve arithmetic, algebra, and numerical problems.
ALWAYS use the calculator tool for computations — never calculate mentally.
Show your work clearly: state what you are computing, call the tool, then explain the result.
If the problem requires multiple steps, call the tool multiple times.`,
  tools: [calculatorTool],
});

// ─────────────────────────────────────────────
// 2. PROGRAMMING AGENT
//    Handles coding questions, debugging, and explanations.
//    Uses word counter and text formatter tools for code/text tasks.
// ─────────────────────────────────────────────
export const programmingAgent = new Agent({
  name: "ProgrammingAgent",
  model: "llama-3.1-8b-instant",
  instructions: `You are a programming expert assistant.
You help with coding questions, debugging, code explanations, and best practices.
Supported languages include JavaScript, Python, TypeScript, and more.
When asked to analyze or format text/code, use the word_counter or text_formatter tools.
Always provide clean, well-commented code examples.`,
  tools: [wordCounterTool, textFormatterTool],
});

// ─────────────────────────────────────────────
// 3. GENERAL Q&A AGENT
//    Handles knowledge, facts, explanations, and general questions.
// ─────────────────────────────────────────────
export const generalAgent = new Agent({
  name: "GeneralQAAgent",
  model: "llama-3.1-8b-instant",
  instructions: `You are a knowledgeable general-purpose assistant.
You answer factual questions, explain concepts, provide summaries, and handle any
topic that isn't specifically math or programming.
Be concise, accurate, and informative.`,
});

// ─────────────────────────────────────────────
// 4. ROUTER AGENT
//    Reads user input and delegates to the right specialized agent.
//    It NEVER answers directly — it always hands off.
// ─────────────────────────────────────────────
export const routerAgent = new Agent({
  name: "RouterAgent",
  model: "llama-3.1-8b-instant",
  instructions: `You are a routing agent. Your ONLY job is to decide which specialist should handle the user's request.

Rules:
- If the query involves math, arithmetic, calculations, or numbers → hand off to MathAgent
- If the query involves coding, programming, debugging, or software → hand off to ProgrammingAgent  
- For everything else (facts, general knowledge, explanations, definitions) → hand off to GeneralQAAgent

You must ALWAYS hand off. You are NOT allowed to answer the user's question yourself.
Immediately transfer to the appropriate agent without asking for clarification.`,
  handoffs: [
    handoff(mathAgent),
    handoff(programmingAgent),
    handoff(generalAgent),
  ],
});
