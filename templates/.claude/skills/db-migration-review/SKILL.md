---
name: db-migration-review
description: Review database migration files for safety before merge. Use when the user asks to review, check or write a migration, or when changes touch the migrations/ directory.
---
<!-- Example Claude Code skill. Guide: https://store.frankfor.you/guides/claude-code-skills-examples.html -->
# Migration review

Read the migration and the schema it changes. Report findings under Blocking / Should fix / Note.

## Blocking
- Dropping or renaming a column or table that the current deployed code still reads.
- Adding a NOT NULL column without a default to a non-empty table.
- Any change with no way to roll back, and no stated reason.
- Editing a migration that has already been applied or merged. Add a new one.

## Should fix
- Index creation on a large table without the engine's non-blocking option (for Postgres, CONCURRENTLY; confirm for your database and version).
- Data backfill mixed into a schema migration; split them.
- Missing index for a new foreign key that will be queried.

## Output
List each finding with file:line and a one-sentence fix. If nothing is blocking, say so explicitly. Do not apply fixes unless asked.
