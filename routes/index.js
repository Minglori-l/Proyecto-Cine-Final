var express = require('express');
var router = express.Router();

// 📦 Importación de controladores
const peliculaController = require('../controllers/peliculaController');
const funcionController = require('../controllers/funcionController');
const salaController = require('../controllers/salaController');
const ticketController = require('../controllers/ticketController');

// 🏠 RUTA INICIAL
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Mi Proyecto de Cine' });
});

// ==========================================
// 🎬 RUTAS DE PELÍCULAS
// ==========================================

// 1. Rutas fijas / Formularios
router.get('/cartelera', (req, res, next) => peliculaController.vistaPeliculas(req, res, next));
router.get('/nueva-pelicula', (req, res, next) => peliculaController.vistaNuevaPelicula(req, res, next));
router.post('/agregar-pelicula', (req, res, next) => peliculaController.agregarDesdeWeb(req, res, next));

// 2. Rutas de Edición (¡Deben ir ANTES de /pelicula/:id!)
router.get('/pelicula/editar/:id', (req, res, next) => peliculaController.vistaEditarPelicula(req, res, next));
router.post('/pelicula/editar/:id', (req, res, next) => peliculaController.editar(req, res, next)); // Para formularios HTML
router.put('/pelicula/editar/:id', (req, res, next) => peliculaController.editar(req, res, next));  // Para peticiones AJAX/Fetch/PUT

// 3. Rutas de Eliminación
router.delete('/pelicula/eliminar/:id', (req, res, next) => peliculaController.eliminar(req, res, next));

// 4. Ruta Dinámica Genérica (¡Al final de la sección de películas!)
router.get('/pelicula/:id', (req, res, next) => peliculaController.vistaDetalle(req, res, next));


// ==========================================
// 🎟️ RUTAS DE FUNCIONES
// ==========================================
router.get('/ver-funciones', (req, res, next) => funcionController.vistaFunciones(req, res, next));
router.delete('/funciones/eliminar/:id', (req, res, next) => funcionController.eliminarFuncion(req, res, next));


// ==========================================
// 🏛️ RUTAS DE SALAS
// ==========================================
router.get('/salas', (req, res, next) => salaController.vistaSalas(req, res, next));
router.get('/salas/nueva', (req, res, next) => salaController.vistaNuevaSala(req, res, next));
router.post('/salas/nueva', (req, res, next) => salaController.procesarNuevaSala(req, res, next));
router.get('/salas/editar/:id', (req, res, next) => salaController.vistaEditarSala(req, res, next));
router.post('/salas/editar/:id', (req, res, next) => salaController.procesarEditarSala(req, res, next));
router.delete('/salas/eliminar/:id', (req, res, next) => salaController.procesarEliminarSala(req, res, next));


// ==========================================
// 🎫 RUTAS DE TICKETS
// ==========================================
router.get('/tickets', (req, res, next) => ticketController.vistaTickets(req, res, next));
router.get('/tickets/nuevo', (req, res, next) => ticketController.vistaNuevoTicket(req, res, next));
router.post('/tickets/nuevo', (req, res, next) => ticketController.procesarNuevoTicket(req, res, next));
router.get('/tickets/editar/:id', (req, res, next) => ticketController.vistaEditarTicket(req, res, next));
router.post('/tickets/editar/:id', (req, res, next) => ticketController.procesarEditarTicket(req, res, next));
router.delete('/tickets/eliminar/:id', (req, res, next) => ticketController.procesarEliminarTicket(req, res, next));

module.exports = router;