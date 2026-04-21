// tools.js
// Defines real tool functions used by domain agents

import { tool } from "@openai/agents";
import { z } from "zod";

/**
 * Calculator Tool
 * Performs basic arithmetic operations: add, subtract, multiply, divide
 */
export const calculatorTool = tool({
  name: "calculator",
  description:
    "Performs basic arithmetic operations. Use this for any math calculation.",
  parameters: z.object({
    operation: z
      .enum(["add", "subtract", "multiply", "divide"])
      .describe("The arithmetic operation to perform"),
    a: z.number().describe("First number"),
    b: z.number().describe("Second number"),
  }),
  execute: async ({ operation, a, b }) => {
    let result;
    switch (operation) {
      case "add":
        result = a + b;
        break;
      case "subtract":
        result = a - b;
        break;
      case "multiply":
        result = a * b;
        break;
      case "divide":
        if (b === 0) return "Error: Division by zero is not allowed.";
        result = a / b;
        break;
    }
    return `Result of ${a} ${operation} ${b} = ${result}`;
  },
});

/**
 * Word Counter Tool
 * Counts words, characters, and sentences in text
 */
export const wordCounterTool = tool({
  name: "word_counter",
  description:
    "Counts words, characters, and sentences in a given text. Useful for text analysis.",
  parameters: z.object({
    text: z.string().describe("The text to analyze"),
  }),
  execute: async ({ text }) => {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const characters = text.length;
    const charactersNoSpaces = text.replace(/\s/g, "").length;
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;

    return JSON.stringify({
      words,
      characters,
      charactersNoSpaces,
      sentences,
      averageWordLength: charactersNoSpaces > 0 ? (charactersNoSpaces / words).toFixed(2) : 0,
    });
  },
});

/**
 * Text Formatter Tool
 * Formats text in various ways: uppercase, lowercase, title case, reverse
 */
export const textFormatterTool = tool({
  name: "text_formatter",
  description:
    "Formats text in different styles: uppercase, lowercase, title_case, or reverse.",
  parameters: z.object({
    text: z.string().describe("The text to format"),
    format: z
      .enum(["uppercase", "lowercase", "title_case", "reverse"])
      .describe("The format to apply"),
  }),
  execute: async ({ text, format }) => {
    switch (format) {
      case "uppercase":
        return text.toUpperCase();
      case "lowercase":
        return text.toLowerCase();
      case "title_case":
        return text
          .toLowerCase()
          .split(" ")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");
      case "reverse":
        return text.split("").reverse().join("");
    }
  },
});
