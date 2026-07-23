const db = require('../config/db');

const Promocion = {
    async obtenerTodas() {
        const [rows] = await db.query('SELECT * FROM promociones ORDER BY id DESC');
        return rows;
    },

    async crear(codigo, descripcion, descuento_porcentaje) {
        const [result] = await db.query(
            'INSERT INTO promociones (codigo, descripcion, descuento_porcentaje) VALUES (?, ?, ?)',
            [codigo, descripcion, descuento_porcentaje]
        );
        return result;
    },

    async eliminar(id) {
        const [result] = await db.query('DELETE FROM promociones WHERE id = ?', [id]);
        return result;
    }
};

module.exports = Promocion;