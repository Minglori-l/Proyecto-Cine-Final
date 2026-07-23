const Resena = require('../models/Resena');
const db = require('../config/db');

const resenaController = {
    async obtenerTodas(req, res) {
        let peliculas = [];
        let resenas = [];

        // Obtener datos del usuario desde req.user o req.session
        const usuarioSesion = req.user || (req.session && req.session.usuario) || (req.session && req.session.user) || null;

        try {
            const [rowsPeliculas] = await db.query('SELECT * FROM peliculas');
            peliculas = rowsPeliculas;
        } catch (errPeliculas) {
            console.error('❌ Error al consultar películas:', errPeliculas.message);
        }

        try {
            resenas = await Resena.obtenerTodas();
        } catch (errResenas) {
            console.error('❌ Error al consultar reseñas:', errResenas.message);
        }

        res.render('resenas', { 
            titulo: '⭐ Reseñas de la Comunidad - Cine', 
            resenas: resenas || [], 
            peliculas: peliculas || [], 
            user: usuarioSesion, 
            usuario: usuarioSesion,
            error: req.query.error || null,
            exito: req.query.exito || null
        });
    },

    async crear(req, res) {
        const { pelicula_id, puntuacion, comentario } = req.body;
        
        // Extraer el ID del usuario de cualquier objeto de sesión disponible
        const usuarioSesion = req.user || (req.session && req.session.usuario) || (req.session && req.session.user);
        const usuario_id = usuarioSesion ? (usuarioSesion.id || usuarioSesion.id_usuario || usuarioSesion.usuario_id) : null;

        console.log('📌 Publicando reseña con Usuario ID:', usuario_id);

        if (!pelicula_id) {
            return res.redirect('/resenas?error=Debes+seleccionar+una+película');
        }

        if (!usuario_id) {
            return res.redirect('/resenas?error=Debes+iniciar+sesión+para+publicar+una+reseña');
        }

        try {
            await Resena.crear(pelicula_id, usuario_id, puntuacion, comentario);
            console.log('✅ Reseña vinculada al usuario correctamente.');
            res.redirect('/resenas?exito=¡Reseña+publicada+con+éxito!');
        } catch (error) {
            console.error('❌ Error al crear reseña:', error.message);
            res.redirect('/resenas?error=Error+en+base+de+datos:+' + encodeURIComponent(error.message));
        }
    },

    async eliminar(req, res) {
        try {
            await Resena.eliminar(req.params.id);

            if (req.method === 'DELETE' || req.headers.accept?.includes('application/json')) {
                return res.json({ success: true, message: 'Reseña eliminada con éxito' });
            }

            res.redirect('/resenas?exito=Reseña+eliminada');
        } catch (error) {
            console.error('❌ Error al eliminar reseña:', error);
            if (req.method === 'DELETE' || req.headers.accept?.includes('application/json')) {
                return res.status(500).json({ error: 'Error al eliminar la reseña' });
            }
            res.redirect('/resenas?error=Error+al+eliminar+reseña');
        }
    }
};

module.exports = resenaController;