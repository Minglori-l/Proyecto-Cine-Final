// 📌 controllers/carritoController.js

// 1. VISTA PRINCIPAL DEL CARRITO
const vistaCarrito = async (req, res, next) => {
    try {
        const usuario = req.user || res.locals.user || null;

        // Estructura por defecto
        let carrito = { items: [], total: 0 };

        if (req.session && req.session.carrito) {
            carrito = req.session.carrito;
        }

        return res.render('carrito', {
            titulo: 'Mi Carrito de Compras - Studio Ghibli',
            carrito: carrito,
            items: carrito.items || [],
            total: carrito.total || 0,
            user: usuario
        }, (renderErr, html) => {
            if (renderErr) {
                console.error("❌ Error renderizando la vista views/carrito.ejs:", renderErr.message);
                
                return res.status(200).send(`
                    <div style="font-family: system-ui, sans-serif; text-align: center; padding: 50px;">
                        <h2>🛒 Mi Carrito</h2>
                        <p>Tu carrito actualmente está vacío o la vista aún no está terminada.</p>
                        <p style="color: #6c757d; font-size: 0.9rem;">Detalle técnico: ${renderErr.message}</p>
                        <a href="/" style="display: inline-block; margin-top: 15px; padding: 10px 20px; background: #0d6efd; color: white; text-decoration: none; border-radius: 5px;">← Volver al Inicio</a>
                    </div>
                `);
            }
            res.send(html);
        });

    } catch (error) {
        console.error("❌ Error interno en carritoController.vistaCarrito:", error);
        next(error);
    }
};

// 2. AGREGAR ELEMENTO AL CARRITO
const agregar = async (req, res, next) => {
    try {
        console.log("📥 Datos recibidos en el carrito:", req.body);

        // Detección flexible de los campos del formulario
        const id = req.body.peliculaId || req.body.id || req.body.id_pelicula || Date.now();
        const titulo = req.body.titulo || req.body.nombre || req.body.producto || 'Película Studio Ghibli';
        const precio = parseFloat(req.body.precio || req.body.costo || 10.00);
        const cantidad = parseInt(req.body.cantidad || 1);
        const tipo = req.body.tipo || 'Película';

        // Inicializar carrito en la sesión si no existe
        if (!req.session.carrito) {
            req.session.carrito = { items: [], total: 0 };
        }

        const carrito = req.session.carrito;
        if (!Array.isArray(carrito.items)) {
            carrito.items = [];
        }

        // Buscar si el ítem ya está en la lista
        const indiceExistente = carrito.items.findIndex(item => String(item.id) === String(id));

        if (indiceExistente !== -1) {
            carrito.items[indiceExistente].cantidad += cantidad;
            carrito.items[indiceExistente].subtotal = carrito.items[indiceExistente].cantidad * carrito.items[indiceExistente].precio;
        } else {
            carrito.items.push({
                id: id,
                titulo: titulo,
                tipo: tipo,
                precio: precio,
                cantidad: cantidad,
                subtotal: precio * cantidad
            });
        }

        // Recalcular el total general
        carrito.total = carrito.items.reduce((sum, item) => sum + item.subtotal, 0);

        // 🔑 Guardado síncrono de la sesión para asegurar la persistencia
        req.session.save((err) => {
            if (err) {
                console.error("❌ Error al guardar sesión del carrito:", err);
            }
            return res.redirect('/carrito');
        });

    } catch (error) {
        console.error("❌ Error interno al agregar producto al carrito:", error);
        res.redirect('/carrito');
    }
};

// 3. ELIMINAR O VACIAR UN ELEMENTO
const eliminar = async (req, res, next) => {
    try {
        const idEliminar = req.params.id || req.body.id;

        if (req.session && req.session.carrito && req.session.carrito.items) {
            req.session.carrito.items = req.session.carrito.items.filter(
                item => String(item.id) !== String(idEliminar)
            );

            req.session.carrito.total = req.session.carrito.items.reduce(
                (sum, item) => sum + item.subtotal, 0
            );
        }

        req.session.save(() => {
            res.redirect('/carrito');
        });

    } catch (error) {
        console.error("❌ Error al eliminar elemento del carrito:", error);
        res.redirect('/carrito');
    }
};

// EXPORTACIÓN LIMPIA Y COMPLETA
module.exports = {
    vistaCarrito,
    agregar,
    eliminar
};