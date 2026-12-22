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
    'employee-management': '/employees/manage',
    'group-management': '/groups/manage',
    'department-management': '/departments/manage',
    'classification-management': '/classifications/manage',
    attendance: '/attendance',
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

const glyphs = {
    grid: '⌂',
    users: '♙',
    clock: '◷',
    calendar: '▣',
    wallet: '$',
    chart: '▤',
    settings: '⚙'
};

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
        } else if (menu.menu_key === 'leave') {
            count = '<span class="nav-badge">4</span>';
        }

        return `<a class="nav-item${active}${subitem}" href="${escapeHtml(route)}" `
            + `data-page="${escapeHtml(menu.label)}" `
            + `data-menu-key="${escapeHtml(menu.menu_key)}">`
            + `<span class="nav-icon" aria-hidden="true">`
            + `${glyphs[menu.icon_key] || '•'}</span>`
            + `${escapeHtml(menu.label)}${count}</a>`;
    }

    const roots = menus.filter((menu) => {
        return !menu.parent_id && menu.menu_key !== 'settings-account';
    });
    const accountMenu = menus.find((menu) => {
        return menu.menu_key === 'settings-account';
    });
    const peopleKeys = new Set(['employees', 'employee-management', 'department-management', 'group-management', 'classification-management', 'attendance', 'leave', 'work-schedule']);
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
                    + '<span class="nav-icon" aria-hidden="true">♙</span>'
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
            const icon = glyphs[menu.icon_key] || '•';

            parts.push(
                `<div class="nav-dropdown" data-menu-key="${escapeHtml(menu.menu_key)}">`
                + `<button class="nav-item nav-dropdown-trigger${active}" `
                + `type="button" data-menu-key="${escapeHtml(menu.menu_key)}" `
                + `data-page="${escapeHtml(menu.label)}" aria-expanded="false">`
                + `<span class="nav-icon" aria-hidden="true">${icon}</span>`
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

module.exports = { renderMenuNavigation };
