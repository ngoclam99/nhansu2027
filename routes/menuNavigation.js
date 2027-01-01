function escapeHtml(value) {
    const replacements = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    };

    return String(value ?? '').replace(/[&<>"']/g, (character) => {
        return replacements[character];
    });
}

const routeByKey = {
    overview: '/home',
    employees: '/employees',
    'employee-management': '/employees',
    'employee-records': '/employee-records',
    'tag-mcc': '/tag-mcc',
    'device-management': '/devices',
    'zkteco-control': '/devices/zk-control',
    'group-management': '/groups/manage',
    'department-management': '/departments',
    'classification-management': '/classifications/manage',
    attendance: '/attendance',
    timesheet: '/timesheet',
    'employee-payroll': '/employee-payroll',
    'leave-request': '/my-leave',
    'employee-leave': '/my-leave',
    leave: '/leave',
    payroll: '/payroll',
    reports: '/reports',
    settings: '/settings',
    'settings-general': '/settings',
    'settings-menu': '/settings/menu',
    'menu-management': '/settings/menus',
    'settings-account': '/settings/accounts',
    'account-management': '/accounts',
    'work-schedule': '/work-schedule'
};

const employeeIconPaths = {
    grid: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    wallet: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18M16 14h2"/>',
    chart: '<path d="M3 3v18h18M7 14l4-4 4 3 6-7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19 13 2 1-2 4-2-1-2 1v2h-5v-2l-2-1-2 1-2-4 2-1v-2l-2-1 2-4 2 1 2-1V4h5v2l2 1 2-1 2 4-2 1z"/>'
};

function renderNavIcon(iconKey) {
    const path = employeeIconPaths[iconKey] || employeeIconPaths.grid;
    return '<span class="nav-icon" aria-hidden="true">'
        + '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        + 'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
        + `${path}</svg></span>`;
}

const chevron = [
    '<span class="nav-chevron" aria-hidden="true">',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"',
    ' stroke-width="2" stroke-linecap="round" stroke-linejoin="round">',
    '<path d="m6 9 6 6 6-6"/></svg></span>'
].join('');

function renderMenuNavigation(menus, pathname) {
    function renderLink(menu, child = false) {
        const route = routeByKey[menu.menu_key]
            || (String(menu.route || '').startsWith('/') ? menu.route : '#');
        const active = pathname === route ? ' active' : '';
        const subitem = child ? ' nav-subitem' : '';
        let count = '';

        if (menu.menu_key === 'employees') {
            count = '<span class="nav-count">128</span>';
        }

        return `<a class="nav-item${active}${subitem}" href="${escapeHtml(route)}" `
            + `data-page="${escapeHtml(menu.label)}" `
            + `data-menu-key="${escapeHtml(menu.menu_key)}">`
            + renderNavIcon(menu.icon_key)
            + `${escapeHtml(menu.label)}${count}</a>`;
    }

    const roots = menus.filter((menu) => {
        return !menu.parent_id && !['settings-account', 'zkteco-control'].includes(menu.menu_key);
    });
    const accountMenu = menus.find((menu) => {
        return menu.menu_key === 'settings-account';
    });
    const peopleKeys = new Set(['employees', 'employee-management', 'employee-records', 'tag-mcc', 'device-management', 'department-management', 'group-management', 'classification-management', 'attendance', 'checkin-admin', 'timesheet', 'employee-payroll', 'leave-request', 'employee-leave', 'leave', 'work-schedule']);
    const peopleMenus = roots.filter((menu) => peopleKeys.has(menu.menu_key));
    const rendered = new Set();
    const parts = [];

    roots.forEach((menu) => {
        if (peopleKeys.has(menu.menu_key)) {
            if (!rendered.has('people')) {
                const active = peopleMenus.some((item) => {
                    return pathname === (routeByKey[item.menu_key] || item.route);
                }) ? ' active' : '';

                parts.push(
                    `<div class="nav-dropdown" data-menu-key="people-group">`
                    + `<button class="nav-item nav-dropdown-trigger${active}" `
                    + 'type="button" data-menu-key="people-group" '
                    + 'data-page="Nhân sự" aria-expanded="false">'
                    + renderNavIcon('users')
                    + '<span class="nav-dropdown-label">Nhân sự</span>'
                    + `${chevron}</button><div class="nav-submenu">`
                    + `${peopleMenus.map((item) => renderLink(item, true)).join('')}`
                    + '</div></div>'
                );

                rendered.add('people');
            }

            return;
        }

        let children = menus.filter((child) => {
            return Number(child.parent_id) === Number(menu.id);
        });

        if (menu.menu_key === 'settings') {
            children = children.filter((item) => {
                return !['settings-menu', 'menu-management']
                    .includes(item.menu_key);
            });

            if (accountMenu
                && !children.some((item) => item.menu_key === 'settings-account')) {
                children.push({
                    ...accountMenu,
                    parent_id: menu.id,
                    route: '/settings/accounts'
                });
            }

            children = children.map((item) => {
                return item.menu_key === 'settings-general'
                    ? { ...item, route: '/settings' }
                    : item;
            });
        }

        if (children.length) {
            const active = children.some((item) => {
                return pathname === (routeByKey[item.menu_key] || item.route);
            }) ? ' active' : '';

            parts.push(
                `<div class="nav-dropdown" data-menu-key="${escapeHtml(menu.menu_key)}">`
                + `<button class="nav-item nav-dropdown-trigger${active}" `
                + `type="button" data-menu-key="${escapeHtml(menu.menu_key)}" `
                + `data-page="${escapeHtml(menu.label)}" aria-expanded="false">`
                + renderNavIcon(menu.icon_key)
                + `<span class="nav-dropdown-label">`
                + `${escapeHtml(menu.label)}</span>${chevron}</button>`
                + `<div class="nav-submenu">`
                + `${children.map((item) => renderLink(item, true)).join('')}`
                + '</div></div>'
            );
        } else {
            parts.push(renderLink(menu));
        }
    });

    return parts.join('');
}

function renderEmployeeNavigation(menus, pathname) {
    return menus.map((menu) => {
        const route = routeByKey[menu.menu_key]
            || (String(menu.route || '').startsWith('/') ? menu.route : '/home');
        const active = pathname === route ? ' active' : '';
        const icon = employeeIconPaths[menu.icon_key] || employeeIconPaths.grid;

        return `<a class="employee-nav-link${active}" href="${escapeHtml(route)}" `
            + `data-menu-key="${escapeHtml(menu.menu_key)}">`
            + '<span class="employee-nav-icon" aria-hidden="true">'
            + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            + 'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
            + `${icon}</svg></span>`
            + `<span class="employee-nav-label">${escapeHtml(menu.label)}</span></a>`;
    }).join('');
}

module.exports = { renderMenuNavigation, renderEmployeeNavigation };
