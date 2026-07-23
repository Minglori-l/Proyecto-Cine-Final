const express = require('express');
const router = express.Router();
const peliculaController = require('../controllers/peliculaController');

// 1. IMPORTACIÓN DEL MIDDLEWARE DE AUTENTICACIÓN
const { verificarAcceso } = require('../middlewares/auth'); 

// ==========================================
// 2. RUTAS DE API REST (General / Listado Base)
// ==========================================

// 🎯 SOLUCIÓN AL ERROR 404: Responde cuando llaman a /api/peliculas o /peliculas
router.get('/', (req, res, next) => peliculaController.listarTodo(req, res, next));

// ==========================================
// 3. RUTAS DE VISTAS (Navegador Web / EJS)
// ==========================================

// 🎬 Cartelera de Películas (Acceso general para todos los roles autenticados)
router.get('/cartelera', 
    verificarAcceso(['Administrador', 'admin', 'Empleado', 'empleado', 'Cliente', 'cliente']), 
    (req, res, next) => peliculaController.vistaPeliculas(req, res, next)
);

// ➕ Formulario para Crear Película
router.get('/nueva', 
    verificarAcceso(['Administrador', 'admin', 'Empleado', 'empleado']), 
    (req, res, next) => peliculaController.vistaNuevaPelicula(req, res, next)
);

// ✏️ Formulario para Editar Película
router.get('/editar/:id', 
    verificarAcceso(['Administrador', 'admin']), 
    (req, res, next) => peliculaController.vistaEditarPelicula(req, res, next)
);

// 🔍 Vista de Detalle de una Película
router.get('/detalle/:id', 
    (req, res, next) => peliculaController.vistaDetalle(req, res, next)
);

// ==========================================
// 4. RUTAS DE PROCESAMIENTO WEB (Formularios HTML / EJS)
// ==========================================

// Guardar película desde formulario EJS (POST)
router.post('/guardar', 
    verificarAcceso(['Administrador', 'admin', 'Empleado', 'empleado']), 
    (req, res, next) => peliculaController.agregarDesdeWeb(req, res, next)
);

// Actualizar película desde formulario EJS (POST)
router.post('/editar/:id', 
    verificarAcceso(['Administrador', 'admin']), 
    (req, res, next) => peliculaController.editar(req, res, next)
);

// ==========================================
// 5. RUTAS API REST (Acciones POST, PUT, DELETE, GET por ID)
// ==========================================

// Crear película desde API/Postman (POST)
router.post('/', 
    verificarAcceso(['Administrador', 'admin']), 
    (req, res, next) => peliculaController.agregar(req, res, next)
);

// Actualizar película vía PUT desde API
router.put('/:id', 
    verificarAcceso(['Administrador', 'admin']), 
    (req, res, next) => peliculaController.editar(req, res, next)
);

// Eliminar película vía DELETE
router.delete('/:id', 
    verificarAcceso(['Administrador', 'admin']), 
    (req, res, next) => peliculaController.eliminar(req, res, next)
);

// ⚠️ DEBE IR AL FINAL: Obtener una película por ID en JSON
// Se coloca al último para que no interfiera con /cartelera o /nueva
router.get('/:id', (req, res, next) => peliculaController.buscarPorId(req, res, next));

module.exports = router;