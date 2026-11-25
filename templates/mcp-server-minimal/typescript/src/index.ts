// src/index.ts: minimal MCP server (TypeScript, stdio) with one tool. Guide: https://store.frankfor.you/guides/mcp-server-authoring.html
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "demo-server", version: "0.1.0" });

server.tool(
  "add",
  "Add two numbers and return the sum",
  { a: z.number(), b: z.number() },
  async ({ a, b }) => ({
    content: [{ type: "text", text: String(a + b) }],
  })
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("demo-server running on stdio"); // stderr, never stdout
