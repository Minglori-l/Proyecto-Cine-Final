const express = require('express');
const router = express.Router();
const promocionController = require('../controllers/promocionController');

// IMPORTANTE: Importamos el middleware de autenticación
const { verificarAcceso } = require('../middlewares/auth');

// Vista y lectura (Todos los usuarios autenticados)
router.get('/', verificarAcceso(['Cliente', 'Empleado', 'Administrador']), (req, res) => promocionController.obtenerTodas(req, res));

// Creación y Eliminación (Solo Administrador)
router.post('/', verificarAcceso(['Administrador']), (req, res) => promocionController.crear(req, res));
router.post('/eliminar/:id', verificarAcceso(['Administrador']), (req, res) => promocionController.eliminar(req, res));
router.delete('/:id', verificarAcceso(['Administrador']), (req, res) => promocionController.eliminar(req, res));

module.exports = router;