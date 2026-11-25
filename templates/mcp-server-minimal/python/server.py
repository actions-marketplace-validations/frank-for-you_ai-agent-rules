# server.py: minimal MCP server (Python, FastMCP, stdio) with one tool. Guide: https://store.frankfor.you/guides/mcp-server-authoring.html
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("demo-server")


@mcp.tool()
def add(a: float, b: float) -> float:
    """Add two numbers and return the sum."""
    return a + b


if __name__ == "__main__":
    mcp.run()  # stdio by default; never print() to stdout here
