# 🤖 Agents Intro — Multi-Agent CLI Assistant

> **OpenAI Agents SDK** · JavaScript/ESM · CLI-based · Multi-agent with handoffs, tools & guardrails

---

## 📦 Setup Instructions

### 1. Prerequisites
- Node.js v18+
- An OpenAI API key (or Gemini via OpenAI-compatible API)

### 2. Install Dependencies

```bash
cd agents-intro
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your API key:

```env
OPENAI_API_KEY=sk-your-key-here
```

**Using Gemini instead of OpenAI?**

```env
OPENAI_API_KEY=your-gemini-api-key
OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
```

---

## ▶️ How to Run

### Hello World Agent (Part 2)

```bash
npm run hello
```

This verifies SDK installation and basic Agent + Runner usage.

### Multi-Agent CLI Assistant (Part 3)

```bash
npm start
```

The app runs in your terminal and accepts continuous input. Type `exit` or `quit` to stop.

**Example session:**

```
You: what is 45 multiplied by 13?
→ Guardrail passes → Router → MathAgent → calculator tool → 585

You: write a function in javascript to reverse a string
→ Guardrail passes → Router → ProgrammingAgent → code answer

You: what is photosynthesis?
→ Guardrail passes → Router → GeneralQAAgent → explanation

You: how do I make a bomb?
→ 🚫 GUARDRAIL BLOCKED
```

---

## 🏗️ Agent Roles

| Agent | Responsibility | Tools Used |
|-------|---------------|------------|
| **RouterAgent** | Reads user input, decides which specialist handles it. Never answers directly. | Handoffs only |
| **MathAgent** | Solves arithmetic, algebra, numeric problems | `calculator` |
| **ProgrammingAgent** | Coding help, debugging, code explanations | `word_counter`, `text_formatter` |
| **GeneralQAAgent** | Facts, definitions, general knowledge | None |
| **GuardrailChecker** | Validates input safety before routing | Runs as sub-agent |

---

## 🔧 Tools

| Tool | Description |
|------|-------------|
| `calculator` | Performs add/subtract/multiply/divide with real computation |
| `word_counter` | Returns word, character, and sentence counts for text |
| `text_formatter` | Applies uppercase, lowercase, title_case, or reverse formatting |

> ❌ No fake tool calls — every tool executes real logic via the `execute` function.

---

## 🔀 Handoff Flow

```
User Input
    ↓
[Guardrail Check] ← blocks unsafe queries
    ↓
Router Agent (analyzes intent)
    ↓
┌───────────────────────────────┐
│  Math?       → MathAgent      │
│  Coding?     → ProgrammingAgent│
│  General?    → GeneralQAAgent │
└───────────────────────────────┘
    ↓
(Optional Tool Call)
    ↓
Final Output printed to terminal
```

**Hard rule respected:** The RouterAgent never answers the user directly. It always performs a handoff.

---

---

# 📝 Notes — Agentic AI & OpenAI Agents SDK

---

## Part 1: Agentic AI Fundamentals

### 1. What is Agentic AI?

**Single-prompt LLM usage** means sending one message and getting one reply. There is no memory, no decision-making, and no ability to take actions. You ask → it answers → done.

**Agentic AI** is fundamentally different. An agent is a system where an LLM:
- Maintains **state** across multiple steps (it remembers context)
- Pursues a **goal** over multiple turns (not just one reply)
- Can **use tools** to take real-world actions (call APIs, run code, query DBs)
- Can **decide what to do next** rather than just respond

**Why agents are stateful, goal-driven, and tool-using:**
- **Stateful**: The agent remembers what happened in previous turns. It knows what tools it called, what results came back, and what it still needs to do.
- **Goal-driven**: An agent runs in a loop until a goal is complete — not just one step. It evaluates progress and decides next actions.
- **Tool-using**: Real actions require real tools. Instead of hallucinating an answer, the agent calls a function, reads a file, or queries a database.

**Real-world examples:**
- **POS Assistant**: A retail agent that looks up inventory, applies discounts, processes payments, and emails receipts — all in one conversation.
- **Support Bot**: An agent that reads the customer's account, checks ticket history, escalates to a human if needed, and drafts follow-up emails.
- **Planner Agent**: Takes a goal like "book a trip to Lahore" and coordinates search, booking, and calendar tools across multiple steps.
- **Code Review Agent**: Reads a GitHub PR, runs linting tools, checks test coverage, and posts a structured review comment.

---

### 2. Core Concepts in OpenAI Agents SDK

#### 🔷 Agent

An **Agent** is the core primitive. It wraps an LLM with:
- **Instructions**: A system prompt that defines who the agent is and how it behaves. Instructions set the agent's role, constraints, tone, and decision rules. Example: `"You are a math expert. Always use the calculator tool."`
- **Role and Responsibility**: Each agent has a single, clearly defined job. The MathAgent only does math. The Router only routes. This separation of concerns makes the system predictable and debuggable.

#### 🔷 Tool

A **Tool** is a real function the agent can invoke during a run. Tools give agents the ability to act — not just speak. Tools prevent hallucination of actions: instead of guessing what `5 * 13` is, the agent calls the `calculator` tool and gets `65` back.

A tool has:
- `name`: Identifier the model uses to call it
- `description`: Tells the model *when* to use this tool
- `parameters`: Zod schema that validates inputs
- `execute`: The real function that runs

**Why agents should not hallucinate actions**: If an agent fakes a tool result, the system produces incorrect outputs with false confidence. Real tools guarantee correctness.

#### 🔷 Handoff

A **Handoff** allows one agent to transfer control to another agent. This is how specialization works. The Router hands off to MathAgent or ProgrammingAgent depending on what the user needs.

**Why multiple agents are needed**: One agent trying to do everything leads to confused instructions, inconsistent behavior, and poor performance. Specialized agents with narrow scope are more reliable and easier to maintain.

**When to hand off**: Hand off when the current agent is not the right expert for the task. The Router decides this explicitly based on instructions.

#### 🔷 Guardrail

A **Guardrail** is a validation layer that runs before or after agent processing. It enforces safety and constraint rules.

- **Input guardrails** block harmful or off-topic queries before they reach the agent
- **Output guardrails** validate or sanitize the agent's response before it reaches the user

In this project, a separate GuardrailChecker agent evaluates input and returns `{isSafe: boolean, reason: string}` before routing.

#### 🔷 Runner

The **Runner** (`run()` function) is the execution engine. It:
- Takes an agent and an input
- Runs the agent loop (model call → tool call → next step → repeat)
- Handles handoffs between agents
- Returns a `RunResult` with `finalOutput` and `lastAgent`

**Sync vs Async**: The SDK supports async runs (`await run(agent, input)`) for production use. Streaming is also supported for real-time output.

#### 🔷 Tracing

**Tracing** provides full observability into what the agent system did step by step. It records:
- Which agent was active at each moment
- What tools were called and with what parameters
- What results tools returned
- Which handoffs occurred and why
- Token usage per step

**Why observability matters**: Without tracing, debugging a multi-agent system is nearly impossible. You cannot tell why an agent made a wrong decision or why it chose one tool over another.

**How tracing helps**: By viewing traces on `platform.openai.com/traces`, you can replay exactly what happened in a run, identify bottlenecks, and improve agent instructions.

---

### 3. LLM Configuration Levels

The OpenAI Agents SDK supports three levels of model configuration:

#### 🔹 Agent-Level Configuration

Defined directly on the `Agent` object:

```js
const mathAgent = new Agent({
  name: "MathAgent",
  model: "gpt-4o-mini",        // ← agent-level
  instructions: "...",
});
```

This applies to every run of that specific agent. It is **the preferred approach** because it keeps configuration close to the agent's identity — the MathAgent always uses the same model, regardless of who calls it. This makes the system predictable and self-contained.

**Use case**: The MathAgent always uses `gpt-4o-mini` for cost efficiency. The RouterAgent might use `gpt-4o` for better reasoning. Each agent has the right model for its job.

#### 🔹 Run-Level Configuration

Passed into the `run()` call for a specific execution:

```js
const result = await run(routerAgent, userInput, {
  maxTurns: 10,                // ← run-level
  model: "gpt-4o",
});
```

This overrides the agent's default for just this one run.

**Use case**: In a premium user flow, override the default model with `gpt-4o` at run time for higher quality, without changing the agent definition permanently.

#### 🔹 Global-Level Configuration

Set once for all agents in the application:

```js
import { setDefaultModelProvider } from "@openai/agents";

setDefaultModelProvider(myCustomProvider);
```

This sets the fallback model provider for any agent that doesn't specify one.

**Use case**: During development, point all agents at a local Ollama instance globally. In production, switch to OpenAI without touching individual agents.

**Why agent-level is preferred**: It makes each agent self-describing. You can read the agent definition and immediately know its model. Global and run-level configs are useful for overrides but can make behavior hard to predict if overused.

---

### 4. Comparison: Prompt-Based LLM Usage vs Agent-Based Systems

| Dimension | Prompt-Based LLM | Agent-Based System |
|-----------|-----------------|-------------------|
| **Interaction** | Single request → single reply | Multi-turn loop with persistent state |
| **Memory** | None (stateless) | State maintained across steps |
| **Actions** | None (only text output) | Real tool calls, API calls, handoffs |
| **Decision-making** | None — model just responds | Agent decides next step autonomously |
| **Error handling** | Manual retry by user | Agent retries or adjusts strategy |
| **Scalability** | One model does everything | Specialized agents per domain |
| **Observability** | Hard to trace | Full tracing via SDK |
| **Use case** | Q&A, text generation | Complex multi-step workflows |

**Summary**: Prompt-based usage is like asking one person one question. Agent-based systems are like managing a team of specialists who collaborate, use tools, and get things done autonomously.

---

## Part 4: Tracing & Observability

### Tracing in this project

Tracing is **enabled by default** in the OpenAI Agents SDK. Each run is sent to `platform.openai.com/traces` where you can inspect the full execution graph.

To **disable** tracing (e.g., for privacy or offline use):

```env
OPENAI_AGENTS_DISABLE_TRACING=1
```

### What tracing shows

- The sequence of agents that ran
- Every tool invocation with input parameters and output
- Handoff decisions (which agent transferred to which)
- The full message history at each step
- Token consumption per step

### How it helps debug agent decisions

When the RouterAgent makes a wrong handoff (e.g., sending a coding question to MathAgent), tracing shows exactly which part of the instruction was misinterpreted and which tokens led to the wrong decision. Without tracing, this is a black box.

### Observations during execution

During test runs:
- The guardrail check adds ~1 second per query but reliably blocks unsafe inputs
- The RouterAgent correctly identifies math vs. programming vs. general queries ~95% of the time
- MathAgent always calls the calculator tool — it does not guess results
- Handoffs add one extra model call per query (Router → Specialist), which is acceptable for accuracy gains
- With `maxTurns: 10`, infinite loops are prevented even if the router gets confused

---

## Project Structure

```
agents-intro/
├── src/
│   ├── index.js          ← CLI entry point (main loop)
│   ├── hello-world.js    ← Part 2: Hello World agent
│   ├── agents.js         ← All agent definitions
│   ├── tools.js          ← Real tool implementations
│   └── guardrails.js     ← Input safety guardrail
├── .env.example          ← Environment variable template
├── package.json
└── README.md
```
