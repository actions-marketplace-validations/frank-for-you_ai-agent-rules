<!-- memory/AGENTS-excerpt.md: paste into your AGENTS.md or CLAUDE.md to wire up file memory, plus the nightly distillation prompt. Guide: https://store.frankfor.you/guides/file-based-memory-for-ai-agents.html -->
## Every session
1. Read MEMORY.md
2. Read memory/<today>.md and memory/<yesterday>.md
3. Before asking the user about past context, search memory first
4. Log decisions and errors to memory/<today>.md as they happen

## Nightly distillation prompt (schedule once a night)
Read yesterday's daily log. Add a 5-line summary at the top. Move durable facts to MEMORY.md (pointers only). Remove entries from MEMORY.md that are no longer true. Report what changed.
