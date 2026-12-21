# Decisions

Status: every item is a **DEFAULT** chosen so work is never blocked. Change one by editing it here and adding a line to the change log. Agents follow this file, never change it, and ask the human if something is missing.

## Environment
- CVAT server version: 2.84.1 (from the saved schema). Re-capture samples if CVAT is upgraded.
- CVAT stays unmodified. The frontend talks to it only through `AnnotationApi`.
- Pilot host: the project owner's PC, plain HTTP on the local network. Not exposed to the internet.
- Browsers: current Chrome and Edge only. Language: English. Screens: desktop 1366x768 and up.
- Images: JPEG and PNG up to 8000x8000 px.

## CVAT data notes (verified from samples)
- Rectangle points: `[x1, y1, x2, y2]`. Polygon points: flat `[x, y, x, y, ...]`. Image pixels. `frame` is 0-based.
- Shape attributes are `{spec_id, value}`; `spec_id` is the label attribute `id` from `/api/labels`.
- On save, preserve fields the app does not edit: `source`, `score`, `group`, `z_order`, `rotation`, `occluded`, `outside`, `elements`, unknown shape types.
- Annotations path ends with a slash: `/api/jobs/{id}/annotations/`.

## Roles (default)
- **Coordinator:** a CVAT staff or superuser account. Creates projects, folders and tasks, assigns work, sees analytics, can approve, return and reassign.
- **Reviewer:** a member of a CVAT group named `reviewer`. Can approve and return, but not on their own work.
- **Annotator:** every other user. Sees only assigned tasks.
- Permissions are enforced by the workflow service as well as hidden in the UI.

## Workflow (default)
- Folders are app-only metadata in the workflow service. CVAT has no folders.
- Task states map to CVAT job stage and state: annotation > validation > acceptance; rejected tasks return to annotation.
- Annotator submits, reviewer approves or returns. **A return requires a comment.**
- One reviewer decision per submission. There is no limit on rounds.

## 12-hour timer (default)
- Starts when the annotator first opens the task. It is wall-clock time and keeps running when closed.
- At 11 h: warning on screen. At 12 h: task is flagged overdue and a Slack/Discord alert is sent.
- Expiry never locks, unassigns or deletes anything. The coordinator decides what happens next.

## Alerts (default)
- Events: task submitted, task returned, task overdue.
- Channel: Discord or Slack, set by webhook URL in `.env`. If the URL is empty, alerts are off.
- Messages contain task name and ids only. No images and no annotation content.

## Exports (default)
- Exact CVAT export format names on this server (use these strings exactly, from /api/server/annotation/formats):
  - COCO: `COCO 1.0`
  - YOLO boxes: `Ultralytics YOLO Detection 1.0`
  - YOLO polygons: `Ultralytics YOLO Segmentation 1.0`
  - Video (phase 12): `Ultralytics YOLO Detection Track 1.0` for tracks, and `CVAT for video 1.1`
  - Reference JSON: `Datumaro 1.0` (keeps all data; our own simple JSON is derived from it or from the annotations API)
- Not used: `YOLO 1.1` (older format, boxes only).

## Annotation behaviour (default)
- Autosave every 30 s while there are unsaved changes, and when changing frame. A manual save key exists.
- Unsaved-changes warning on leaving the page.
- Minimum box size 2 px. Polygon needs at least 3 points. Self-intersecting polygons are blocked from saving until fixed.
- Snap radius 10 screen pixels, toggleable.
- Zoom range 5% to 3200%. Brightness and contrast sliders affect display only.
- Undo history: 200 steps per job in the browser session.
- Two people editing the same job: the second gets a warning if the server copy changed since load. Last save wins after confirmation.
- Hotkeys come from `docs/hotkeys.md`.

## Analytics (default)
- Per day and per annotator: tasks completed, objects drawn, QA returns, average time per task, tasks overdue.
- Read only. Visible to coordinators and reviewers.

## Video (phases 9-12)
- Not started until the image pilot passes its exit gate.
- CVAT's interpolation is the reference. Our results must match it within 1 px.

## Backups
- Daily backup of CVAT database and media to a second drive. A restore is tested before the pilot starts.

## Change log
| Date | Change | By |
|---|---|---|
| 2026-12-21 | First version with defaults | project owner |