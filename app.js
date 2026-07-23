// Carga segura de dotenv (si no está instalado, no rompe la app)
try {
  require('dotenv').config();
} catch (e) {
  console.log('⚠️ dotenv no está instalado o no se encontró archivo .env');
}

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var jwt = require('jsonwebtoken');

// 🛒 IMPORTAMOS EXPRESS-SESSION
const session = require('express-session');

// Importamos tus rutas existentes
var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var peliculasRouter = require('./routes/peliculas');
const funcionesRouter = require('./routes/funciones');
const salasRouter = require('./routes/salas');
const ticketsRouter = require('./routes/tickets');
const dulcesRouter = require('./routes/dulces');

// 🚀 RUTAS DE MÓDULOS ADICIONALES
const promocionesRouter = require('./routes/promociones');
const resenasRouter = require('./routes/resenas');
const carritoRouter = require('./routes/carrito');

// 🔐 IMPORTAMOS EL MIDDLEWARE DE PROTECCIÓN
const { verificarAcceso } = require('./middlewares/auth');

var app = express();

// Configuración del motor de plantillas
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// 🛒 CONFIGURACIÓN Y ACTIVACIÓN DE EXPRESS-SESSION
app.use(session({
  secret: process.env.SESSION_SECRET || 'secreto_ghibli_session',
  resave: false,
  saveUninitialized: true,
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // Mantiene la sesión activa por 24 horas
}));

app.use(express.static(path.join(__dirname, 'public')));

// 🔐 Middleware global para pasar el usuario y la sesión a todas las vistas EJS
app.use((req, res, next) => {
  res.locals.titulo = 'Studio Ghibli Cinema';
  
  // Compartir datos del carrito con las plantillas si existe en la sesión
  res.locals.carrito = req.session ? (req.session.carrito || { items: [], total: 0 }) : { items: [], total: 0 };

  const token = req.cookies ? req.cookies.token : null;

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secreto_por_defecto');
      // 🔹 Asignamos alias para compatibilidad con las plantillas
      res.locals.user = decoded;
      res.locals.usuario = decoded; 
      req.user = decoded;
      req.usuario = decoded;
    } catch (error) {
      console.error('❌ Error al verificar token JWT:', error.message);
      res.clearCookie('token');
      res.locals.user = null;
      res.locals.usuario = null;
      req.user = null;
      req.usuario = null;
    }
  } else {
    res.locals.user = null;
    res.locals.usuario = null;
    req.user = null;
    req.usuario = null;
  }
  next();
});

// ----------------------------------------------------
// 🔓 RUTAS PÚBLICAS Y AUTENTICACIÓN
// ----------------------------------------------------
app.use('/', indexRouter);
app.use('/users', usersRouter);

// ----------------------------------------------------
// 🎬 MÓDULOS DEL CINE
// (La seguridad específica de cada acción se maneja DENTRO de cada router)
// ----------------------------------------------------
app.use('/api/peliculas', peliculasRouter);
app.use('/peliculas', peliculasRouter); // Soporte directo para URLs /peliculas/cartelera
app.use('/funciones', funcionesRouter);
app.use('/ver-funciones', funcionesRouter);
app.use('/api/salas', salasRouter);
app.use('/salas', salasRouter);

// ----------------------------------------------------
// 🛒 TIENDA Y COMPRAS
// ----------------------------------------------------
app.use('/api/tickets', ticketsRouter);
app.use('/tickets', ticketsRouter);

app.use('/api/dulces', dulcesRouter);
app.use('/dulcería', dulcesRouter);
app.use('/dulceria', dulcesRouter);

app.use('/promociones', promocionesRouter);
app.use('/resenas', resenasRouter);
app.use('/carrito', carritoRouter);

// ----------------------------------------------------
// 🚨 MANEJO DE ERRORES BLINDADO (EVITA CRASHES)
// ----------------------------------------------------

// Manejo de error 404 (Ruta no encontrada)
app.use(function(req, res, next) {
  next(createError(404, 'La página o sección solicitada no existe.'));
});

// Manejo de errores generales del servidor
app.use(function(err, req, res, next) {
  console.error("❌ Error capturado en app.js:", err.message);
  
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.locals.user = req.user || res.locals.user || null;
  res.locals.titulo = 'Error - Studio Ghibli Cinema';

  res.status(err.status || 500);

  // Renderizado a prueba de fallos (Si no existe views/error.ejs no tumba nodemon)
  res.render('error', (renderErr, html) => {
    if (renderErr) {
      return res.send(`
        <div style="font-family: system-ui, sans-serif; text-align: center; padding: 50px;">
          <h1 style="color: #dc3545;">Error ${err.status || 500}</h1>
          <p style="font-size: 1.2rem;">${err.message}</p>
          <a href="/" style="display: inline-block; margin-top: 15px; padding: 10px 20px; background: #0d6efd; color: white; text-decoration: none; border-radius: 5px;">← Volver al Inicio</a>
        </div>
      `);
    }
    res.send(html);
  });
});

module.exports = app;