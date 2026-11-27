const jwt = require('jsonwebtoken');
const { createHmac } = require('node:crypto');
const Usuario = require('../models/Usuario');

function versionSesion(usuario) {
  return createHmac('sha256', process.env.JWT_SECRET)
    .update(JSON.stringify(['sesion', usuario._id, usuario.passwordHash]))
    .digest('base64url');
}

function crearToken(usuario) {
  return jwt.sign({ matricula: usuario._id, version: versionSesion(usuario) },
    process.env.JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: usuario.debeCambiarPassword ? '15m' : '12h'
    });
}

// Verifica el token JWT que manda el navegador en el header Authorization.
// Esto reemplaza a Firebase Auth: aquí es donde de verdad se sabe quién
// eres y qué rol tienes, y el navegador ya no puede mentir al respecto
// (a diferencia de antes, donde el rol solo se checaba en el JS del cliente).
async function autenticar(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'No hay sesión. Inicia sesión de nuevo.' });
  }
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch (err) {
    return res.status(401).json({ error: 'Sesión inválida o expirada. Inicia sesión de nuevo.' });
  }

  try {
    const usuario = typeof payload?.matricula === 'string'
      ? await Usuario.findById(payload.matricula)
      : null;
    if (!usuario || payload.version !== versionSesion(usuario)) {
      return res.status(401).json({ error: 'Sesión inválida o expirada. Inicia sesión de nuevo.' });
    }
    req.cuenta = usuario;
    req.usuario = { matricula: usuario._id, rol: usuario.rol };
    next();
  } catch (err) {
    next(err);
  }
}

function requiereSesion(req, res, next) {
  return autenticar(req, res, (err) => {
    if (err) return next(err);
    if (req.cuenta.debeCambiarPassword) {
      return res.status(403).json({ error: 'Cambia tu contraseña temporal para continuar.' });
    }
    next();
  });
}

// Uso: requiereRol('admin') o requiereRol('admin', 'admin_lectura')
function requiereRol(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ error: 'No tienes permiso para hacer esto.' });
    }
    next();
  };
}

module.exports = { autenticar, crearToken, requiereSesion, requiereRol };
