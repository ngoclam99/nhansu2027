'use strict';

module.exports = function createSiteBrandingModel(dbPool) {
  return {
    async get() {
      const [rows] = await dbPool.execute('SELECT site_name, logo_mime, updated_at FROM hrm_site_branding WHERE id = 1');
      return rows[0] || null;
    },
    async getLogo() {
      const [rows] = await dbPool.execute('SELECT logo, logo_mime FROM hrm_site_branding WHERE id = 1');
      return rows[0] || null;
    },
    async save(name, image) {
      if (image) {
        await dbPool.execute('INSERT INTO hrm_site_branding (id, site_name, logo, logo_mime) VALUES (1, ?, ?, ?) ON DUPLICATE KEY UPDATE site_name = VALUES(site_name), logo = VALUES(logo), logo_mime = VALUES(logo_mime)', [name, image.bytes, image.mime]);
      } else {
        await dbPool.execute("INSERT INTO hrm_site_branding (id, site_name) VALUES (1, ?) ON DUPLICATE KEY UPDATE site_name = VALUES(site_name)", [name]);
      }
    }
  };
};
