---
name: create-fun
description: Scaffold a new HRM feature in nhansu2027 with matching model, standalone HTML, CSS, and route files. Use when the user asks to create a new blank feature page or feature skeleton.
---

# Create an HRM feature scaffold

Use this skill when the user wants a new feature/page scaffold in the `nhansu2027` project. The feature name supplied by the user is the base filename; normalize it to lowercase kebab-case (for example, `Quản lý hồ sơ` becomes `profile-management`).

## Required files

Create exactly one matching file in each location:

- `models/<feature>.js`
- `public/html/partials/<feature>.html`
- `public/css/<feature>.css`
- `routes/<feature>.js`

Each file uses the same `<feature>` basename. Do not put page markup in JavaScript or reuse a different route's HTML as a hidden view.

## Scaffold behavior

1. Inspect `server.js`, `routes/pages.js`, one current route HTML file, its horizontal variant when applicable, and the shared CSS/JS before editing. Follow the current server's built-in HTTP routing and database model patterns; do not assume Express.
2. Create a complete standalone UTF-8 HTML document. Include the existing HRM shell: brand/header, an empty `<nav class="main-nav">` populated by the database-driven shared menu, the main content area, and a semantic footer. Reuse the common shell/account/menu scripts used by neighboring pages.
3. In the center of the main area, show the feature filename as the placeholder heading and identify the page as empty (for example, `<h1>profile-management.html</h1>` and a short “Trang trống” line). Do not add unrelated demo content.
4. Create `public/css/<feature>.css` for feature-specific styles and link it from the HTML. Keep shared header, menu, typography, and button styling in the project's shared CSS.
5. Create `models/<feature>.js` using the existing model factory style. Leave it as a small, valid module when no data behavior was requested; do not invent tables or SQL. Add SQL only when the requested feature requires persisted data and the schema is known.
6. Create `routes/<feature>.js` using the current route/module conventions. Register the page in `routes/pages.js` and map the route to its HTML in `server.js`. Add an API handler only when the requested feature needs one. Preserve server-side session and role checks.
7. Before adding the feature to navigation, establish its placement:
   - Decide whether it is a top-level (level 1) menu item or a dropdown child.
   - If it is a dropdown child, identify the exact existing top-level parent menu by its label and `menu_key` (for example, “Cài đặt” / `settings`). Do not guess or silently create a parent.
   - If the user has not specified placement, inspect the current menu rows and feature purpose, choose the closest existing parent when clear, and state the assumption. Ask only if the parent choice cannot be inferred safely.
   - Add the route, label, icon key, permission/role, sort order, visibility, and `parent_id` consistently. A top-level item uses a null parent; a dropdown child uses the selected parent's database ID. Use the existing menu model/API and SQL conventions; do not add hard-coded HTML menu items.
   - Confirm the page route is reachable from the resulting menu and works with both menu orientations.
8. Keep the shared navigation data-driven. Do not add a static fallback menu to the new HTML. Pages are server-composed fragments under `public/html/partials/` with shared layouts; add page markup to the feature fragment and shared shell markup only to `partials/layout-dashboard.html` / `partials/layout-bare.html`. Menu orientation is a server-injected class, so a single fragment covers both orientations.
9. When the feature supports adding or editing records, implement both forms as modal dialogs within `public/html/partials/<feature>.html`. Do not create a separate HTML page/route for an add or edit form. Wire modal actions to the feature's API routes in `routes/<feature>.js`; keep delete confirmation and other record actions on the same feature page unless the user requests a different flow.
10. Use the shared styles for buttons and controls. Preserve Vietnamese text as UTF-8 and avoid changing unrelated pages or configuration.

## Completion

Check that all four required files exist, the page route resolves to the new HTML, the CSS path is correct, and the JavaScript files parse. Summarize the route and generated file paths. Do not run a test suite unless the user asks for tests.

## How to run this skill

Invoke it in a Codex request with `$create-fun` and describe the feature name, route, navigation placement, and any data behavior. For example:

> `$create-fun Tạo trang quản lý hợp đồng tại /contracts. Thêm menu cấp 1 tên “Hợp đồng”, chỉ quản trị viên thấy. Hiện tạo khung trang trống.`

For a dropdown child, name the parent explicitly:

> `$create-fun Tạo trang danh sách yêu cầu tại /requests. Thêm thành mục dropdown dưới menu cấp 1 “Nhân sự” (menu_key settings), chỉ quản trị viên thấy.`

The skill should scaffold the page and register its navigation entry in the database-backed menu configuration using the project's established mechanism. If a schema/data migration is needed, create the SQL file and tell the user how to apply it; do not claim a database menu was added unless the database change was actually applied.
