(function initializeMenuModule(window, document) {
    'use strict';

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
        'checkin-admin': '/checkin-admin',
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
        'account-management': '/accounts'
    };

    const peopleKeys = new Set(['employees', 'employee-management', 'employee-records', 'tag-mcc', 'device-management', 'department-management', 'group-management', 'classification-management', 'attendance', 'checkin-admin', 'timesheet', 'employee-payroll', 'leave-request', 'employee-leave', 'leave']);

    function createNavIcon(iconKey, className = 'nav-icon') {
        const paths = {
            grid: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
            users: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>'
                + '<circle cx="10" cy="7" r="4"/>'
                + '<path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
            clock: '<circle cx="12" cy="12" r="9"/>'
                + '<path d="M12 7v5l3 2"/>',
            calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/>'
                + '<path d="M16 3v4M8 3v4M3 10h18"/>',
            wallet: '<rect x="3" y="5" width="18" height="15" rx="2"/>'
                + '<path d="M3 9h18M16 14h2"/>',
            chart: '<path d="M3 3v18h18M7 14l4-4 4 3 6-7"/>',
            settings: '<circle cx="12" cy="12" r="3"/>'
                + '<path d="m19 13 2 1-2 4-2-1-2 1v2h-5v-2l-2-1-2 1-2-4 2-1v-2l-2-1 2-4 2 1 2-1V4h5v2l2 1 2-1 2 4-2 1z"/>'
        };
        const icon = document.createElement('span');
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');

        icon.className = className;
        icon.setAttribute('aria-hidden', 'true');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'currentColor');
        svg.setAttribute('stroke-width', '1.7');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.innerHTML = paths[iconKey] || paths.grid;
        icon.append(svg);

        return icon;
    }

    function getRoute(menu) {
        return routeByKey[menu.menu_key]
            || (String(menu.route || '').startsWith('/') ? menu.route : '#');
    }

    function appendLink(menu, parent, isChild = false) {
        const item = document.createElement('a');
        const route = getRoute(menu);
        const active = window.location.pathname === route;

        item.className = [
            'nav-item',
            active ? 'active' : '',
            isChild ? 'nav-subitem' : ''
        ].filter(Boolean).join(' ');
        item.href = route;
        item.dataset.page = menu.label;
        item.dataset.menuKey = menu.menu_key;
        item.append(
            createNavIcon(menu.icon_key),
            document.createTextNode(menu.label)
        );

        if (menu.menu_key === 'employees') {
            const count = document.createElement('span');
            count.className = 'nav-count';
            count.textContent = '128';
            item.append(count);
        }

        parent.append(item);
    }

    function appendDropdown(menu, children, parent) {
        if (children.length === 0) {
            return;
        }

        const dropdown = document.createElement('div');
        const trigger = document.createElement('button');
        const label = document.createElement('span');
        const arrow = createNavIcon('grid', 'nav-chevron');
        const submenu = document.createElement('div');
        const active = children.some((item) => getRoute(item) === window.location.pathname);

        dropdown.className = 'nav-dropdown';
        dropdown.dataset.menuKey = menu.menu_key;
        trigger.type = 'button';
        trigger.className = `nav-item nav-dropdown-trigger${active ? ' active' : ''}`;
        trigger.dataset.menuKey = menu.menu_key;
        trigger.dataset.page = menu.label;
        trigger.setAttribute('aria-expanded', 'false');
        label.className = 'nav-dropdown-label';
        label.textContent = menu.label;
        arrow.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            + 'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" '
            + 'aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
        submenu.className = 'nav-submenu';

        trigger.append(
            createNavIcon(menu.icon_key),
            label,
            arrow
        );
        children.forEach((child) => appendLink(child, submenu, true));
        dropdown.append(trigger, submenu);
        parent.append(dropdown);
    }

    function prepareSettingsChildren(menu, children, accountMenu) {
        if (menu.menu_key !== 'settings') {
            return children;
        }

        const visibleChildren = children.filter((child) => {
            return !['settings-menu', 'menu-management'].includes(child.menu_key);
        });

        if (accountMenu
            && !visibleChildren.some((child) => child.menu_key === 'settings-account')) {
            visibleChildren.push({
                ...accountMenu,
                parent_id: menu.id,
                route: '/settings/accounts'
            });
        }

        return visibleChildren.map((child) => {
            return child.menu_key === 'settings-general'
                ? { ...child, route: '/settings' }
                : child;
        });
    }

    function renderNavigation(menus, role, nav) {
        const permissions = window.HRMPermissions;
        const allowedMenus = menus.filter((menu) => {
            return menu.menu_key !== 'zkteco-control' && permissions.canAccessPermission(menu.permission, role);
        });
        const roots = allowedMenus.filter((menu) => {
            return !menu.parent_id && menu.menu_key !== 'settings-account';
        });
        const accountMenu = allowedMenus.find((menu) => {
            return menu.menu_key === 'settings-account';
        });
        const peopleMenus = roots.filter((menu) => peopleKeys.has(menu.menu_key));
        let peopleRendered = false;

        nav.replaceChildren();

        roots.forEach((menu) => {
            if (peopleKeys.has(menu.menu_key)) {
                if (!peopleRendered) {
                    appendDropdown({
                        menu_key: 'people-group',
                        label: 'Nhân sự',
                        icon_key: 'users'
                    }, peopleMenus, nav);
                    peopleRendered = true;
                }

                return;
            }

            const children = prepareSettingsChildren(
                menu,
                allowedMenus.filter((child) => {
                    return Number(child.parent_id) === Number(menu.id);
                }),
                accountMenu
            );

            if (children.length > 0) {
                appendDropdown(menu, children, nav);
            } else {
                appendLink(menu, nav);
            }
        });
    }

    async function loadMenus(role) {
        const nav = document.querySelector('.main-nav');

        if (!nav || !window.HRMPermissions) {
            return;
        }

        try {
            const response = await fetch('/api/menus');

            if (!response.ok) {
                return;
            }

            const result = await response.json();

            if (!Array.isArray(result.menus)) {
                return;
            }

            renderNavigation(result.menus, role, nav);
        } catch (error) {
            // The server-rendered navigation remains available if the endpoint fails.
        }
    }

    window.HRMMenu = Object.freeze({
        createNavIcon,
        loadMenus
    });
})(window, document);
