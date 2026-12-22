---
name: page-audit
description: Audit a supplied HRM page, route, or URL for CRUD modal behavior, button styling and contrast, responsive typography, and server-side security including SQL disclosure. Use when the user asks to review or verify a page.
---

# HRM page and URL audit

Audit the specific route, URL, or page the user names. Start read-only. Do not submit forms, delete records, change settings, or mutate external sites during an audit. If the user asks to fix findings, make the authorized code changes and log the completed batch in `logs/changes.log`.

## Review areas

### CRUD interactions and controls

- Confirm add and edit open accessible modal dialogs in the feature page. They must not navigate to separate form pages. Confirm save/cancel/close behavior and whether the table refreshes after a successful save.
- Confirm delete has a clear confirmation dialog before the destructive request, and that cancel leaves data unchanged.
- Every action button has a recognizable icon plus readable text or an accessible name. Do not use icon-only controls without `aria-label`/title and keyboard focus.
- Check semantic colors: add/create may use the shared info color; edit uses blue; delete uses red; cancel and restore use the shared default/neutral button style. Other actions should use a consistent semantic class from the project palette.
- Inspect normal, hover, focus-visible, disabled, and active states. Button text/icon must remain clearly distinguishable from the background in every state. Prefer at least 4.5:1 contrast for normal-sized text and 3:1 for large text or essential graphical controls.
- Check that buttons in the same action group align, have consistent heights, and do not wrap or shift unexpectedly at narrow widths.

### Typography and responsive layout

- Check that pages use the project's shared font and do not unexpectedly fall back to a different family or weight.
- Review body copy, labels, table text, buttons, headings, and helper text. As a practical baseline, body and control text should generally be at least 14px, dense table text at least 12px, and secondary text should remain readable rather than being shrunk to fit.
- Inspect the page at narrow phone, tablet, laptop, and wide desktop sizes (approximately 360, 768, 1024, and 1440 CSS pixels). Look for clipped content, horizontal overflow, overlapping controls, inaccessible modals, and inconsistent text scaling.
- Review the page in both menu orientations: the vertical default and the horizontal class toggled on `#dashboard-view`.

### Security and SQL exposure

- Check delivered HTML, browser JavaScript, source maps, API responses, and user-facing errors for raw SQL, schema credentials, secrets, stack traces, or database connection details. Never copy secret values into the audit report or change log.
- Trace relevant data operations into server routes and models. Look for parameterized SQL, server-side authentication and role authorization, input validation, and safe output/error handling. A hidden control or client-side permission check does not count as server authorization.
- Do not execute destructive SQL or inspect production data. If source or runtime evidence is unavailable, report that part as unverified instead of claiming it is safe.

## Audit method

1. Resolve the named URL to its route definition, HTML file, page-specific and shared CSS, browser JavaScript, server handler, and model where available.
2. Inspect the source first. When an authorized browser/session is available, inspect the actual rendered route and relevant responsive states without changing data. For a URL outside the project or without an authenticated session, report the access limitation and continue with any available source.
3. Record each finding as **Pass**, **Needs fix**, or **Unverified**, with concise evidence: URL/state, file and line, or observed viewport behavior.
4. If asked to fix findings, change only the requested page and shared files needed to correct it, preserve existing project conventions, and append a timestamped log entry after the batch.
5. Recheck the changed code and the specific reported issue. Do not claim a live browser or database check unless it was actually performed.

## Report format

Summarize the route reviewed, then provide sections for CRUD/buttons, typography/responsiveness, and security. Separate confirmed passes from fixes and unverified checks. Prioritize actionable issues and cite local files with line numbers when possible.

## How to run this skill

Invoke it with `$page-audit` and provide a URL or route. For example:

> `$page-audit Rà soát http://localhost:3000/accounts ở màn hình desktop và mobile; kiểm tra modal thêm/sửa, màu và icon nút, font responsive, cùng khả năng lộ SQL.`

For a code-only review, name the route and say that no live browser check is needed. If you also want findings fixed, say so in the request; otherwise keep the audit read-only.
