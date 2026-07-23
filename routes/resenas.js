const express = require('express');
const router = express.Router();
const resenaController = require('../controllers/resenaController');

// IMPORTANTE: Importamos el middleware de autenticación
const { verificarAcceso } = require('../middlewares/auth');

// Vista y publicación (Todos los usuarios autenticados)
router.get('/', verificarAcceso(['Cliente', 'Empleado', 'Administrador']), (req, res) => resenaController.obtenerTodas(req, res));
router.post('/', verificarAcceso(['Cliente', 'Empleado', 'Administrador']), (req, res) => resenaController.crear(req, res));

// Eliminación/Moderación (Solo Administrador)
router.post('/eliminar/:id', verificarAcceso(['Administrador']), (req, res) => resenaController.eliminar(req, res));
router.delete('/:id', verificarAcceso(['Administrador']), (req, res) => resenaController.eliminar(req, res));

module.exports = router;