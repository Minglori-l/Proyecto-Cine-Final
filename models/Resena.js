const db = require('../config/db');

const Resena = {
    async obtenerTodas() {
        // Intento 1: Convención Estándar (pelicula_id, usuario_id)
        try {
            const [rows] = await db.query(`
                SELECT 
                    r.*, 
                    COALESCE(p.titulo, p.nombre, 'Película') AS pelicula_titulo, 
                    COALESCE(u.nombre, u.usuario, u.username, u.nombre_usuario, u.email, 'Cliente') AS usuario_nombre
                FROM resenas r
                LEFT JOIN peliculas p ON r.pelicula_id = p.id
                LEFT JOIN usuarios u ON r.usuario_id = u.id
                ORDER BY r.id DESC
            `);
            return rows;
        } catch (err1) {
            // Intento 2: Convención con prefijos (id_pelicula, id_usuario)
            try {
                const [rows] = await db.query(`
                    SELECT 
                        r.*, 
                        COALESCE(p.titulo, p.nombre, 'Película') AS pelicula_titulo, 
                        COALESCE(u.nombre, u.usuario, u.username, u.nombre_usuario, u.email, 'Cliente') AS usuario_nombre
                    FROM resenas r
                    LEFT JOIN peliculas p ON r.id_pelicula = p.id_pelicula
                    LEFT JOIN usuarios u ON r.id_usuario = u.id_usuario
                    ORDER BY r.id_resena DESC
                `);
                return rows;
            } catch (err2) {
                // Intento 3: Relación mixta (resenas.usuario_id -> usuarios.id_usuario)
                try {
                    const [rows] = await db.query(`
                        SELECT 
                            r.*, 
                            COALESCE(p.titulo, p.nombre, 'Película') AS pelicula_titulo, 
                            COALESCE(u.nombre, u.usuario, u.username, u.nombre_usuario, u.email, 'Cliente') AS usuario_nombre
                        FROM resenas r
                        LEFT JOIN peliculas p ON r.pelicula_id = p.id
                        LEFT JOIN usuarios u ON r.usuario_id = u.id_usuario
                        ORDER BY r.id DESC
                    `);
                    return rows;
                } catch (err3) {
                    console.error('❌ Error en consultas SQL:', err3.message);
                    const [rows] = await db.query('SELECT * FROM resenas');
                    return rows;
                }
            }
        }
    },

    async crear(pelicula_id, usuario_id, puntuacion, comentario) {
        try {
            const [result] = await db.query(
                `INSERT INTO resenas (pelicula_id, usuario_id, puntuacion, comentario) VALUES (?, ?, ?, ?)`,
                [pelicula_id, usuario_id, puntuacion, comentario]
            );
            return result;
        } catch (err) {
            const [result] = await db.query(
                `INSERT INTO resenas (id_pelicula, id_usuario, puntuacion, comentario) VALUES (?, ?, ?, ?)`,
                [pelicula_id, usuario_id, puntuacion, comentario]
            );
            return result;
        }
    },

    async eliminar(id) {
        try {
            const [result] = await db.query('DELETE FROM resenas WHERE id = ?', [id]);
            return result;
        } catch (err) {
            const [result] = await db.query('DELETE FROM resenas WHERE id_resena = ?', [id]);
            return result;
        }
    }
};

module.exports = Resena;