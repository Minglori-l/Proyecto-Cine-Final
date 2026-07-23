const express = require('express');
const router = express.Router();
const carritoController = require('../controllers/carritoController');
const { verificarAcceso } = require('../middlewares/auth');

// 🛒 Vista Principal del Carrito (Protegida)
router.get('/', 
    verificarAcceso(['Administrador', 'admin', 'Empleado', 'empleado', 'Cliente', 'cliente']), 
    async (req, res, next) => {
        try {
            await carritoController.vistaCarrito(req, res, next);
        } catch (error) {
            console.error("❌ Error capturado en ruta /carrito:", error);
            next(error); // Envía el error a app.js sin tumbar Nodemon
        }
    }
);

// Agregar elemento al carrito
router.post('/agregar', 
    verificarAcceso(['Administrador', 'admin', 'Empleado', 'empleado', 'Cliente', 'cliente']), 
    async (req, res, next) => {
        try {
            if (carritoController.agregar) {
                await carritoController.agregar(req, res, next);
            } else {
                res.redirect('/carrito');
            }
        } catch (error) {
            next(error);
        }
    }
);

// Vaciar o eliminar elemento
router.post('/eliminar/:id', 
    verificarAcceso(['Administrador', 'admin', 'Empleado', 'empleado', 'Cliente', 'cliente']), 
    async (req, res, next) => {
        try {
            if (carritoController.eliminar) {
                await carritoController.eliminar(req, res, next);
            } else {
                res.redirect('/carrito');
            }
        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;