<!-- mcp-server-minimal: smallest useful MCP server (one `add` tool, stdio) in TypeScript and Python. Guide: https://store.frankfor.you/guides/mcp-server-authoring.html -->
# Minimal MCP server

One tool, `add(a, b)`, over stdio. Use it as a skeleton or to check that your client config works.

Verified when this repo was built: both servers complete an MCP `initialize` and a `tools/call` for `add` over stdio
(TypeScript with `@modelcontextprotocol/sdk` 1.32.2, Python with `mcp` 1.30.0). SDKs move quickly, so re-check against
modelcontextprotocol.io if something has changed.

**Python note:** `mcp` 2.x renamed `FastMCP` to `MCPServer` and the import below fails there, so `requirements.txt` pins `mcp[cli]<2`.
To use 2.x, follow the SDK's migration guide.

## TypeScript

```
cd typescript
npm install
npm run build
npx @modelcontextprotocol/inspector node dist/index.js
```

## Python

```
cd python
pip install -r requirements.txt
npx @modelcontextprotocol/inspector python server.py
```

## Register in Claude Code

Use absolute paths; the client chooses the working directory.

```
claude mcp add demo-ts -- node /absolute/path/to/typescript/dist/index.js
claude mcp add demo-py -- python /absolute/path/to/python/server.py
```

or commit a project-level `.mcp.json` (see `.mcp.json.example`). Restart the client after editing config.

## Rules that save you

- Log to stderr only. On stdio, stdout is the protocol; a stray `console.log` or `print` breaks the connection.
- Absolute paths, and put secrets in the config `env` block (GUI apps may not inherit your shell PATH or variables).
- Do not expose a generic shell tool. Expose narrow, named operations and validate arguments.
- Not connecting? See https://store.frankfor.you/guides/mcp-server-not-connecting.html
