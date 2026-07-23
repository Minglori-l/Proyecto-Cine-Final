const jwt = require('jsonwebtoken');

const verificarAcceso = (rolesPermitidos = []) => {
    return (req, res, next) => {
        // 🛡️ 1. NORMALIZACIÓN: Garantiza que rolesPermitidos siempre sea un Arreglo (evita crash por TypeError)
        const rolesArray = Array.isArray(rolesPermitidos) 
            ? rolesPermitidos 
            : (rolesPermitidos ? [rolesPermitidos] : []);

        // 2. OBTENCIÓN DEL TOKEN O SESIÓN
        const token = req.cookies ? req.cookies.token : null;
        const usuarioSesion = req.session ? (req.session.user || req.session.usuario) : null;

        // Detección si la petición viene del navegador Web
        const esNavegador = req.headers.accept && req.headers.accept.includes('text/html');

        let decodedUser = null;

        // Validar vía JWT Cookie
        if (token) {
            try {
                const secret = process.env.JWT_SECRET || 'secreto_por_defecto';
                decodedUser = jwt.verify(token, secret);
            } catch (err) {
                res.clearCookie('token');
                if (esNavegador) {
                    return res.redirect('/users/login?mensaje=expirado');
                }
                return res.status(401).json({ error: 'Sesión inválida o expirada.' });
            }
        } else if (usuarioSesion) {
            // Fallback por si la app usa sesiones de express-session
            decodedUser = usuarioSesion;
        }

        // 3. SI NO HAY USUARIO AUTENTICADO
        if (!decodedUser) {
            if (esNavegador) {
                return res.redirect('/users/login?mensaje=requerido'); 
            }
            return res.status(401).json({ error: 'No autenticado. Inicie sesión.' });
        }

        // Inyección global de usuario
        req.user = decodedUser;
        req.usuario = decodedUser;
        res.locals.user = decodedUser;
        res.locals.usuario = decodedUser;

        // 4. VALIDACIÓN DE ROLES DENEGADOS
        if (rolesArray.length > 0) {
            const rolUsuario = req.user && req.user.rol ? req.user.rol.toLowerCase().trim() : '';
            const tienePermiso = rolesArray.some(r => String(r).toLowerCase().trim() === rolUsuario);

            if (!tienePermiso) {
                if (esNavegador) {
                    // 🛡️ RENDERING SEGURO: Si error.ejs no existe, responde HTML directo sin tumbar Node.js
                    return res.status(403).render('error', {
                        titulo: '🚫 Acceso Denegado - Studio Ghibli',
                        message: '🚫 No tienes los permisos necesarios para acceder a esta sección.',
                        error: { status: 403, stack: 'Tu rol actual es: ' + (req.user.rol || 'Sin Rol') },
                        user: req.user
                    }, (err, html) => {
                        if (err) {
                            // Fallback seguro si no existe la vista error.ejs
                            return res.status(403).send(`
                                <div style="text-align:center; padding: 50px; font-family: system-ui, sans-serif;">
                                    <h1 style="color: #dc3545;">🚫 Acceso Denegado</h1>
                                    <p style="font-size: 1.2rem;">Tu rol actual (<strong>${req.user.rol || 'Sin Rol'}</strong>) no tiene permiso para entrar aquí.</p>
                                    <a href="/" style="display: inline-block; margin-top: 15px; padding: 10px 20px; background: #0d6efd; color: white; text-decoration: none; border-radius: 5px;">← Volver al Inicio</a>
                                </div>
                            `);
                        }
                        res.send(html);
                    });
                }
                return res.status(403).json({ error: 'No autorizado para este rol.' });
            }
        }

        next();
    };
};

module.exports = { verificarAcceso };