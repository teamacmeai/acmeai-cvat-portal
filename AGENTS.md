# Agent rules

Project: custom annotation frontend on a self-hosted, unmodified CVAT backend. Images first (phases 0-8), video later (9-12).

## Session start
1. Read `PROGRESS.md`: "Current state" and the current phase only.
2. Read only the current phase of `IMPLEMENTATION_PLAN.md`.
3. One chat = one phase. One prompt = one task. Refuse to start a different phase in this chat.

## Work loop
1. Plan: files to touch, at most 6 bullets. Wait for GO.
2. Implement the smallest change that meets "Done when". Write tests with the code.
3. Verify: `npm run lint && npm run typecheck && npm test && npm run build` in `frontend/`; `pytest` in `services/workflow/`.
4. Update `PROGRESS.md`. Suggest the commit message. Stop.

## Finding files (in this order)
1. Paths given in the prompt and the plan.
2. A targeted search of `frontend/src`, `services/`, `deploy/` by name or symbol.
3. ONLY if 1 and 2 find nothing related: read `graphify-out/GRAPH_REPORT.md`, or run `graphify query "<question>" --budget 1500`.
- Never open `graphify-out/graph.json` directly.
- Never run `graphify extract`, `update` or `install`. Never ask for or use its API key. The human maintains the graph.
- The graph may be stale. Confirm anything from it by opening the real file.

## Save quota
- Do not scan the whole repo or print whole large files. Never read `node_modules/`, lockfiles, build output.
- Search `docs/cvat/schema.yaml` for the endpoint you need; never read it whole.
- Short replies. Show diffs or changed parts, not entire files.
- No browser agent or parallel subagents unless the prompt asks.

## Never without explicit approval
- Edit upstream CVAT source, its database, or its original compose files.
- Add, remove or upgrade dependencies.
- Run `git commit`, `push`, `reset`, `checkout --`, `clean`, or any force flag.
- Delete files, run `rm -rf`, `docker compose down -v`, `docker system prune`, or database commands.
- Change files outside the task's allowed paths, or rewrite working code that the task does not mention.

## Secrets and data
- Never read, print or write `.env` values, tokens, cookies or webhook URLs. Use `.env.example` with blank values.
- Never open or copy client images, videos or real annotations. Use dummy fixtures only.
- Never connect to the production host.

## Honesty
- Never say a check passed unless you ran it in this session; paste the result.
- Never disable, skip or weaken a test or lint rule to get a pass.
- Do not invent CVAT endpoints or fields. If it is not in the schema or samples, say so and stop.
- Unclear requirement: ask one question. Two failed fixes: stop and report.

## Code rules
- TypeScript strict; no `any` without a comment explaining why.
- UI code talks to the backend only through `AnnotationApi`.
- Shape coordinates are image pixels. Screen coordinates never get saved.
- Every annotation mutation goes through command history.
- Never silently drop unknown CVAT data when saving.
- Geometry and mapping logic are pure functions with tests.
- Keep files under about 300 lines; split by feature.
- No localStorage for credentials. Do not use SuperAnnotate logos, assets or code.

- For CVAT endpoints, search docs/cvat/api-subset.yaml first; use schema.yaml only if something is missing. Never read either whole.