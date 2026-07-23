const Funcion = require('../models/Funcion');
const Pelicula = require('../models/Pelicula');
const Sala = require('../models/Sala');

class FuncionController {

    // Helper interno para obtener el usuario de sesión/JWT de manera segura
    _obtenerUsuario(req, res) {
        return req.user || res.locals.user || (req.session ? req.session.user || req.session.usuario : null) || null;
    }

    // ==========================================
    // RUTAS DE VISTAS (Para el navegador)
    // ==========================================

    async vistaFunciones(req, res) {
        try {
            const funciones = await Funcion.obtenerConNombres();
            const user = this._obtenerUsuario(req, res);

            res.render('funciones', { funciones: funciones || [], user });
        } catch (error) {
            console.error("❌ Error en vistaFunciones:", error);
            res.status(500).send("Error al cargar funciones: " + error.message);
        }
    }

    async vistaNuevaFuncion(req, res) {
        try {
            const peliculas = await Pelicula.obtenerTodas();
            const salas = await Sala.obtenerTodas();
            const user = this._obtenerUsuario(req, res);

            res.render('nueva-funcion', { peliculas: peliculas || [], salas: salas || [], user });
        } catch (error) {
            console.error("❌ Error en vistaNuevaFuncion:", error);
            res.status(500).send("Error al cargar formulario de nueva función");
        }
    }

    async procesarNuevaFuncion(req, res) {
        try {
            const { pelicula_id, sala_id, fecha } = req.body;

            // 🚨 VALIDACIÓN: Datos obligatorios
            if (!pelicula_id || !sala_id || !fecha || fecha.trim() === '') {
                return res.send("Error: Todos los campos (Película, Sala y Fecha/Hora) son obligatorios.");
            }

            if (isNaN(pelicula_id) || isNaN(sala_id)) {
                return res.send("Error: Los identificadores de Película y Sala deben ser numéricos.");
            }

            await Funcion.crear(pelicula_id, sala_id, fecha);
            // 🔄 Redirige a la ruta exacta definida en router (/ver-funciones)
            res.redirect('/ver-funciones');
        } catch (error) {
            console.error("❌ Error en procesarNuevaFuncion:", error);
            res.status(500).send("Error al crear función: " + error.message);
        }
    }

    async vistaEditarFuncion(req, res) {
        try {
            const funcionRows = await Funcion.obtenerPorId(req.params.id);

            // 🛡️ Control defensivo si la función no existe en la BD
            if (!funcionRows || funcionRows.length === 0) {
                return res.status(404).send("Función no encontrada");
            }

            const peliculas = await Pelicula.obtenerTodas();
            const salas = await Sala.obtenerTodas();
            const user = this._obtenerUsuario(req, res);

            res.render('editar-funcion', { 
                funcion: funcionRows[0], 
                peliculas: peliculas || [], 
                salas: salas || [], 
                user 
            });
        } catch (error) {
            console.error("❌ Error en vistaEditarFuncion:", error);
            res.status(500).send("Error al cargar edición de función");
        }
    }

    async procesarEditarFuncion(req, res) {
        try {
            const { pelicula_id, sala_id, fecha } = req.body;

            if (!pelicula_id || !sala_id || !fecha || fecha.trim() === '') {
                return res.send("Error: No se puede actualizar. Todos los campos son obligatorios.");
            }

            if (isNaN(pelicula_id) || isNaN(sala_id)) {
                return res.send("Error: Los IDs de película y sala deben ser numéricos.");
            }

            await Funcion.actualizar(req.params.id, pelicula_id, sala_id, fecha);
            res.redirect('/ver-funciones');
        } catch (error) {
            console.error("❌ Error en procesarEditarFuncion:", error);
            res.status(500).send("Error al actualizar función: " + error.message);
        }
    }

    // ==========================================
    // RUTAS API (Devuelven JSON)
    // ==========================================

    async ultimasCinco(req, res) {
        try {
            const funciones = await Funcion.obtenerUltimasCinco();
            res.json(funciones || []);
        } catch (error) {
            console.error("❌ Error en ultimasCinco:", error);
            res.status(500).json({ error: error.message });
        }
    }

    async filtrarPorFecha(req, res) {
        try {
            const { inicio, fin } = req.query;

            if (!inicio || !fin || inicio.trim() === '' || fin.trim() === '') {
                return res.status(400).json({ error: "Faltan parámetros obligatorios. Especifique 'inicio' y 'fin' en la URL." });
            }

            const funciones = await Funcion.filtrarPorFecha(inicio, fin);
            res.json(funciones || []);
        } catch (error) {
            console.error("❌ Error en filtrarPorFecha:", error);
            res.status(500).json({ error: error.message });
        }
    }
    
    async desvincularPelicula(req, res) {
        try {
            const result = await Funcion.desvincularPelicula(req.params.id);
            if (!result || result.affectedRows === 0) return res.status(404).json({ mensaje: "Función no encontrada" });
            res.json({ mensaje: "Relación eliminada exitosamente." });
        } catch (error) {
            console.error("❌ Error en desvincularPelicula:", error);
            res.status(500).json({ error: error.message });
        }
    }

    async eliminarFuncion(req, res) {
        try {
            const result = await Funcion.eliminar(req.params.id);
            return res.status(200).json({ 
                success: true, 
                message: 'Función eliminada correctamente' 
            });
        } catch (error) {
            console.error('❌ Error al eliminar la función:', error);
            return res.status(500).json({ 
                success: false, 
                message: 'Error interno del servidor al eliminar la función: ' + error.message 
            });
        }
    }
}

module.exports = new FuncionController();