(function initializePermissionsModule(window) {
  'use strict';

  const ADMIN_ROLE = 'admin';
  const EMPLOYEE_ROLE = 'employee';

  function canAccessRole(requiredRole, userRole) {
    if (requiredRole === undefined || requiredRole === null || requiredRole === '') {
      return true;
    }

    if (requiredRole === 'all') {
      return userRole === ADMIN_ROLE || userRole === EMPLOYEE_ROLE;
    }

    return requiredRole === userRole;
  }

  function canAccessPermission(permission, userRole) {
    return canAccessRole(permission || 'all', userRole);
  }

  function canAccessRoute(pathname, userRole) {
    if (!userRole) {
      return false;
    }

    if (pathname === '/login' || pathname === '/') {
      return true;
    }

    if (pathname.startsWith('/settings')) {
      return canAccessRole(ADMIN_ROLE, userRole);
    }

    if (pathname === '/employees' || pathname.startsWith('/employees/') || pathname.startsWith('/employee-records') || pathname.startsWith('/tag-mcc') || pathname.startsWith('/devices')) {
      return canAccessRole(ADMIN_ROLE, userRole);
    }

    return userRole === ADMIN_ROLE || userRole === EMPLOYEE_ROLE;
  }

  window.HRMPermissions = Object.freeze({
    canAccessPermission,
    canAccessRole,
    canAccessRoute
  });
})(window);
