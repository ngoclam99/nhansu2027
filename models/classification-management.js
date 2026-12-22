'use strict';

module.exports = function createClassificationManagementModel(dbPool) {
    return {
        async list() {
            const [rows] = await dbPool.execute(
                `SELECT c.id, c.title, c.note_c, c.id_symbol, c.id_department,
                        d.title AS department_title
                 FROM hrm_classification AS c
                 LEFT JOIN hrm_department AS d ON d.id = c.id_department
                 ORDER BY c.id DESC`
            );

            return rows;
        },

        async listDepartments() {
            const [rows] = await dbPool.execute(
                'SELECT id, title FROM hrm_department ORDER BY weight, title'
            );

            return rows;
        },

        async find(classificationId) {
            const [rows] = await dbPool.execute(
                `SELECT id, title, note_c, id_symbol, id_department
                 FROM hrm_classification
                 WHERE id = ?
                 LIMIT 1`,
                [classificationId]
            );

            return rows[0] || null;
        },

        async departmentExists(departmentId) {
            const [rows] = await dbPool.execute(
                'SELECT id FROM hrm_department WHERE id = ? LIMIT 1',
                [departmentId]
            );

            return rows.length > 0;
        },

        async duplicateExists(classification) {
            const [rows] = await dbPool.execute(
                `SELECT id
                 FROM hrm_classification
                 WHERE id_department = ? AND title = ? AND id_symbol = ? AND id != ?
                 LIMIT 1`,
                [
                    classification.idDepartment,
                    classification.title,
                    classification.symbol,
                    classification.id || 0
                ]
            );

            return rows.length > 0;
        },

        async create(classification) {
            const [result] = await dbPool.execute(
                `INSERT INTO hrm_classification (title, note_c, id_symbol, id_department)
                 VALUES (?, ?, ?, ?)`,
                [
                    classification.title,
                    classification.note,
                    classification.symbol,
                    classification.idDepartment
                ]
            );

            return result;
        },

        async update(classification) {
            const [result] = await dbPool.execute(
                `UPDATE hrm_classification
                 SET title = ?, note_c = ?, id_symbol = ?, id_department = ?
                 WHERE id = ?`,
                [
                    classification.title,
                    classification.note,
                    classification.symbol,
                    classification.idDepartment,
                    classification.id
                ]
            );

            return result;
        },

        async countUsage(classificationId) {
            const [[faceUsage]] = await dbPool.execute(
                `SELECT COUNT(*) AS total
                 FROM hrm_face
                 WHERE id_classification_checkin = ? OR id_classification_checkout = ?`,
                [classificationId, classificationId]
            );
            const [[mccUsage]] = await dbPool.execute(
                `SELECT COUNT(*) AS total
                 FROM hrm_classification_mcc
                 WHERE tag_checkin = ? OR tag_checkout = ?`,
                [classificationId, classificationId]
            );

            return Number(faceUsage.total || 0) + Number(mccUsage.total || 0);
        },

        async delete(classificationId) {
            const [result] = await dbPool.execute(
                'DELETE FROM hrm_classification WHERE id = ?',
                [classificationId]
            );

            return result;
        }
    };
};
