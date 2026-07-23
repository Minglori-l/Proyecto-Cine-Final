const db = require('../config/db');

const Carrito = {
    async obtenerPorUsuario(usuario_id) {
        const [rows] = await db.query(
            'SELECT *, (cantidad * precio) AS subtotal FROM carrito WHERE usuario_id = ?',
            [usuario_id]
        );
        return rows;
    },

    async agregar(usuario_id, item_nombre, tipo, cantidad, precio) {
        const [result] = await db.query(
            'INSERT INTO carrito (usuario_id, item_nombre, tipo, cantidad, precio) VALUES (?, ?, ?, ?, ?)',
            [usuario_id, item_nombre, tipo, cantidad, precio]
        );
        return result;
    },

    async eliminarItem(id) {
        const [result] = await db.query('DELETE FROM carrito WHERE id = ?', [id]);
        return result;
    },

    async vaciarCarrito(usuario_id) {
        const [result] = await db.query('DELETE FROM carrito WHERE usuario_id = ?', [usuario_id]);
        return result;
    }
};

module.exports = Carrito;