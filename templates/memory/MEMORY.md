<!-- memory/MEMORY.md: long-term index for file-based agent memory. Keep it short: stable facts and pointers, not history. Guide: https://store.frankfor.you/guides/file-based-memory-for-ai-agents.html -->
# MEMORY

## Rules (written the moment they were learned)
- Search memory before asking the user about past context.
- Never store secrets here. Store the path to the credentials file, not the value.

## Durable facts
- <fact> (details: vault/<topic>.md)

## Pointers
- Daily logs: memory/YYYY-MM-DD.md
- Topic notes: vault/*.md
