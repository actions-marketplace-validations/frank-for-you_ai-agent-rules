<!-- agent-cron-design.md: patterns and pre-flight checklist for unattended agent cron jobs. Guide: https://store.frankfor.you/guides/agent-cron-job-design.html -->
# Designing cron jobs for autonomous agents

Plan for four things: overlap (two runs at once), repeats (the same action twice), silence (failing with nobody told) and runaway cost.

## 1. One run at a time
```
# crontab
*/30 * * * * flock -n /tmp/agent-inbox.lock /home/you/agents/inbox.sh >> /var/log/agent-inbox.log 2>&1
```
flock releases when the process dies, so a crash leaves no stale lock. Add a hard `timeout 20m` too.

## 2. Idempotent actions
```
key="digest-$(date +%F)"
if grep -qx "$key" state/done.txt; then exit 0; fi
# ... do the work and send ...
echo "$key" >> state/done.txt
```
Write the key after success if a missed run is worse than a duplicate; before if a duplicate is worse than a miss.

## 3. State in files, written atomically
```
{
  "last_run": "2026-11-06T09:00:00Z",
  "last_seen_id": "ticket-4812",
  "posted_today": ["2026-11-06-launch-note"],
  "consecutive_failures": 0
}
```
Write to a temp file, then `mv`. The script, not the model, owns counters and dedupe keys.

## 4. Explicit delivery targets
```
DELIVERY:
- Post the digest to channel #ops-digest (id C0123456789) and nowhere else.
- If that channel is unreachable, write it to out/digest-YYYY-MM-DD.md and stop.
- Never post to any other channel, never DM anyone, never create new channels.
```

## 5. Cap the cost of a run
```
timeout 15m claude -p "$(cat prompts/inbox.md)" --max-turns 25 --output-format json \
  > out/last-run.json || echo "run failed or timed out" >> state/errors.log
```
Flags change between versions; check `claude --help`. Tell the prompt to stop after two failed attempts at the same step.

## 6. Fail loudly, succeed quietly
```
#!/usr/bin/env bash
if ! flock -n 9; then exit 0; fi
if ! timeout 15m ./run-agent.sh; then
  n=$(jq '.consecutive_failures + 1' state/state.json)
  jq ".consecutive_failures = $n" state/state.json > state/tmp && mv state/tmp state/state.json
  [ "$n" -ge 2 ] && ./notify.sh "inbox agent failed $n times in a row"
else
  jq '.consecutive_failures = 0' state/state.json > state/tmp && mv state/tmp state/state.json
fi 9>/tmp/agent-inbox.lock
```

## 7. Heartbeat (dead-man's switch)
```
# last line of a successful run
curl -fsS -m 10 --retry 3 https://hc-ping.com/YOUR-CHECK-UUID >/dev/null
# or, self-hosted: a separate cron that checks freshness
find state/last-success -mmin -90 | grep -q . || ./notify.sh "inbox agent has not succeeded in 90 min"
```
Ping only after the real work succeeded. Run the watcher somewhere independent of the job.

## Prompt structure for unattended runs
```
GOAL: one sentence.
INPUTS: files/APIs to read, and where state lives (state/state.json).
STEPS: numbered, in order.
LIMITS: max items per run, max retries (2), things you must never do.
DELIVERY: exact destination and fallback.
DONE WHEN: the observable condition to stop. Otherwise stop.
ON FAILURE: write the reason to state/errors.log and exit. Do not improvise.
```

## Pre-flight checklist
- [ ] Lock held with `flock -n`, plus a hard timeout.
- [ ] Every side effect guarded by a dedupe key you can inspect.
- [ ] State in a file, written atomically, safety fields owned by the script.
- [ ] Delivery target named explicitly, with a fallback and a "nowhere else" rule.
- [ ] Per-run limits on time, turns and retries.
- [ ] Failures alert a human after N consecutive occurrences.
- [ ] External heartbeat catches the run that never happened.
- [ ] Prompt has limits, a done condition and an on-failure instruction.
- [ ] Ran it twice in a row by hand and the second run did nothing new.
- [ ] Logs kept long enough to debug last night's run.

Time zones: cron uses the server's zone. Set `CRON_TZ` or run in UTC, and use one fixed zone in dedupe keys.
