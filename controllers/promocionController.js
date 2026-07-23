const Promocion = require('../models/Promocion');

const promocionController = {
    async obtenerTodas(req, res) {
        try {
            const promociones = await Promocion.obtenerTodas();
            res.render('promociones', { 
                titulo: '🎟️ Promociones Especiales - Cine', 
                promociones, 
                user: req.user, 
                usuario: req.user,
                error: null 
            });
        } catch (error) {
            console.error(error);
            res.render('promociones', { 
                titulo: '🎟️ Promociones Especiales - Cine', 
                promociones: [], 
                user: req.user, 
                usuario: req.user,
                error: 'Error al cargar las promociones.' 
            });
        }
    },

    async crear(req, res) {
        const { codigo, descripcion, descuento_porcentaje } = req.body;
        try {
            await Promocion.crear(codigo, descripcion, descuento_porcentaje);
            res.redirect('/promociones');
        } catch (error) {
            console.error(error);
            res.redirect('/promociones?mensaje=Error+al+crear+promocion');
        }
    },

    async eliminar(req, res) {
        try {
            await Promocion.eliminar(req.params.id);

            // 🔹 Si la vista usa un fetch() dinámico para eliminar
            if (req.method === 'DELETE' || req.headers.accept?.includes('application/json')) {
                return res.json({ success: true, message: 'Promoción eliminada con éxito' });
            }

            // 🔹 Si la vista usa un formulario tradicional
            res.redirect('/promociones');
        } catch (error) {
            console.error(error);

            if (req.method === 'DELETE' || req.headers.accept?.includes('application/json')) {
                return res.status(500).json({ error: 'Error al eliminar la promoción' });
            }

            res.redirect('/promociones?mensaje=Error+al+eliminar');
        }
    }
};

module.exports = promocionController;