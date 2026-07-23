const Pelicula = require('../models/Pelicula');

class PeliculaController {
    
    // ==========================================
    // RUTAS API (Devuelven JSON o Redirigen según origen)
    // ==========================================

    async listarTodo(req, res) {
        try {
            const peliculas = await Pelicula.obtenerTodas();
            res.json(peliculas);
        } catch (error) {
            console.error("❌ Error en listarTodo:", error);
            res.status(500).json({ error: error.message });
        }
    }

    async buscarPorId(req, res) {
        try {
            const rows = await Pelicula.obtenerPorId(req.params.id);
            if (!rows || rows.length === 0) return res.status(404).json({ mensaje: "Película no encontrada" });
            res.json(rows[0]);
        } catch (error) {
            console.error("❌ Error en buscarPorId:", error);
            res.status(500).json({ error: error.message });
        }
    }

    async agregar(req, res) {
        try {
            const { titulo, director, anio } = req.body;

            // VALIDACIÓN: Verificar campos obligatorios y formato básico
            if (!titulo || !director || !anio || titulo.trim() === '' || director.trim() === '') {
                return res.status(400).json({ error: "Todos los campos (titulo, director, anio) son obligatorios y no pueden estar vacíos." });
            }

            if (isNaN(anio)) {
                return res.status(400).json({ error: "El año debe ser un número válido." });
            }

            const result = await Pelicula.crear(titulo, director, anio);

            // Verificación segura del tipo de contenido (Formulario Web vs Postman/Fetch)
            if (req.is('urlencoded') || (req.headers['content-type'] && req.headers['content-type'].includes('urlencoded'))) {
                return res.redirect('/api/peliculas/cartelera');
            }

            res.status(201).json({ mensaje: "Película agregada", id: result.insertId });
        } catch (error) {
            console.error("❌ Error en agregar:", error);
            res.status(500).json({ error: error.message });
        }
    }

    async editar(req, res) {
        try {
            const { titulo, director, anio } = req.body;

            if (!titulo || !director || !anio || titulo.trim() === '' || director.trim() === '') {
                return res.status(400).json({ error: "No se puede actualizar: Todos los campos son obligatorios." });
            }

            if (isNaN(anio)) {
                return res.status(400).json({ error: "El año de edición debe ser un número válido." });
            }

            const result = await Pelicula.actualizar(req.params.id, titulo, director, anio);
            if (result.affectedRows === 0) return res.status(404).json({ mensaje: "No encontrada" });

            if (req.is('urlencoded') || (req.headers['content-type'] && req.headers['content-type'].includes('urlencoded'))) {
                return res.redirect('/api/peliculas/cartelera');
            }

            res.json({ mensaje: "Actualizada con éxito" });
        } catch (error) {
            console.error("❌ Error en editar:", error);
            res.status(500).json({ error: error.message });
        }
    }

    async eliminar(req, res) {
        try {
            const result = await Pelicula.eliminar(req.params.id);
            if (result.affectedRows === 0) return res.status(404).json({ mensaje: "No encontrada" });
            res.json({ mensaje: "Eliminada correctamente" });
        } catch (error) {
            console.error("❌ Error en eliminar:", error);
            res.status(500).json({ error: error.message });
        }
    }

    // ==========================================
    // RUTAS DE VISTAS (Para el navegador con EJS)
    // ==========================================

    async vistaPeliculas(req, res) {
        try {
            const peliculas = await Pelicula.obtenerTodas();
            
            // Soporta JWT, res.locals y req.session
            const user = req.user || res.locals.user || (req.session ? req.session.user || req.session.usuario : null) || null;

            // Renderiza views/peliculas.ejs (asegúrate que el archivo se llame peliculas.ejs)
            res.render('peliculas', { titulo: 'Cartelera de Cine', peliculas: peliculas || [], user });
        } catch (error) {
            console.error("❌ Error en vistaPeliculas:", error);
            res.status(500).send("Error al cargar la cartelera: " + error.message);
        }
    }

    async agregarDesdeWeb(req, res) {
        try {
            const { titulo, director, anio } = req.body;

            if (!titulo || !director || !anio || titulo.trim() === '' || director.trim() === '') {
                return res.send("Error: Todos los campos son obligatorios para registrar la película.");
            }

            if (isNaN(anio)) {
                return res.send("Error: El año debe ser un valor numérico.");
            }

            await Pelicula.crear(titulo, director, anio);
            res.redirect('/api/peliculas/cartelera');
        } catch (error) {
            console.error("❌ Error en agregarDesdeWeb:", error);
            res.status(500).send("Error al guardar la película: " + error.message);
        }
    }

    async vistaDetalle(req, res) {
        try {
            const rows = await Pelicula.obtenerPorId(req.params.id);
            if (!rows || rows.length === 0) return res.status(404).send("Película no encontrada");

            const user = req.user || res.locals.user || (req.session ? req.session.user || req.session.usuario : null) || null;

            res.render('detalle-pelicula', { pelicula: rows[0], user });
        } catch (error) {
            console.error("❌ Error en vistaDetalle:", error);
            res.status(500).send("Error al cargar detalle: " + error.message);
        }
    }

    vistaNuevaPelicula(req, res) {
        try {
            const user = req.user || res.locals.user || (req.session ? req.session.user || req.session.usuario : null) || null;
            res.render('nueva-pelicula', { user });
        } catch (error) {
            console.error("❌ Error en vistaNuevaPelicula:", error);
            res.status(500).send("Error al cargar el formulario de nueva película");
        }
    }

    async vistaEditarPelicula(req, res) {
        try {
            const rows = await Pelicula.obtenerPorId(req.params.id);
            if (!rows || rows.length === 0) return res.status(404).send("Película no encontrada");

            const user = req.user || res.locals.user || (req.session ? req.session.user || req.session.usuario : null) || null;

            res.render('editar-pelicula', { pelicula: rows[0], user });
        } catch (error) {
            console.error("❌ Error en vistaEditarPelicula:", error);
            res.status(500).send("Error al cargar formulario de edición: " + error.message);
        }
    }
}

module.exports = new PeliculaController();