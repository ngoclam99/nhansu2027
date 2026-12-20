---
name: hr-interface
description: Create and refine Vietnamese human-resources management interfaces, including login and post-login dashboard pages. Use when building a reusable HR web UI sample or a visual prototype for the nhansu2027 project.
---

# HR interface skill

## Purpose
Build a clear Vietnamese interface for a human-resources management system. For a new sample, provide sign-in and a useful authenticated home dashboard, keeping implementation easy to integrate into the project's eventual framework.

## Workflow
1. Inspect project files and any existing database/schema before choosing labels or sample data. Preserve established naming and conventions.
2. If the project has no frontend stack, make a dependency-free HTML, CSS, and JavaScript prototype that runs by opening `index.html`.
3. Use Vietnamese labels and realistic, consistent demo data. Clearly treat authentication and data as frontend-only when there is no backend.
4. Build responsive desktop and mobile layouts. Provide keyboard focus, semantic controls, sufficient contrast, and accessible names.
5. Implement the requested screens and small useful interactions such as sign-in, sign-out, navigation state, and search/filter where shown.
6. Keep styles scoped to the prototype, use CSS variables for theme values, and avoid external assets/dependencies unless the project already uses them.
7. Before delivery, inspect resulting files and summarize the entry point, interactions, and demo-only behavior.

## Visual direction
- Use a calm, professional HR product aesthetic with blue or teal accents, warm neutral surfaces, clear typography, and restrained shadows.
- Make the organization and sign-in action immediately clear on login.
- Prioritize greeting, date, workforce metrics, attendance/leave information, and recent activity on the home screen.
- Use consistent spacing, readable tables, and distinct status badges.
- On small screens, stack cards and allow wide tables to scroll without breaking the page.

## Boundaries
- Never imply that a static mockup verifies credentials, securely stores employee data, or connects to a live database.
- Use fictional sample names and data; do not invent real employee personal information.
- Preserve existing project files and database schemas unless the user specifically requests changes.
