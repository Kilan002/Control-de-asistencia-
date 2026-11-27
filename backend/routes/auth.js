const express = require('express');
const bcrypt = require('bcryptjs');
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const Usuario = require('../models/Usuario');
const Acceso = require('../models/Acceso');
const { autenticar, crearToken } = require('../middleware/auth');
const { passwordValida, mensajePassword } = require('../utils/password');

const router = express.Router();
const opcionesLimite = {
  windowMs: 15 * 60 * 1000,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Demasiados intentos. Intenta de nuevo en unos minutos.' }
};
const limitarOrigen = rateLimit({ ...opcionesLimite, limit: 50 });
const limitarCuenta = rateLimit({
  ...opcionesLimite,
  limit: 10,
  keyGenerator: (req) => {
    const entrada = req.body?.matricula;
    const matricula = typeof entrada === 'string' ? entrada.trim().toLowerCase() : '';
    return /^[a-z0-9]{3,20}$/.test(matricula) ? matricula : ipKeyGenerator(req.ip);
  }
});

// POST /auth/login  { matricula, password }
router.post('/login', limitarOrigen, limitarCuenta, async (req, res) => {
  const { matricula: entrada, password } = req.body || {};
  const matricula = typeof entrada === 'string' ? entrada.trim().toLowerCase() : '';

  if (!matricula || typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Ingresa tu matrícula y contraseña.' });
  }

  const usuario = await Usuario.findById(matricula);

  // Mismo mensaje tanto si la matrícula no existe como si la contraseña
  // está mal: así no le decimos a un atacante cuáles matrículas sí existen.
  if (!usuario) {
    return res.status(401).json({ error: 'Matrícula o contraseña incorrecta.' });
  }

  const coincide = await bcrypt.compare(password, usuario.passwordHash);
  if (!coincide) {
    return res.status(401).json({ error: 'Matrícula o contraseña incorrecta.' });
  }

  await Acceso.create({ matricula, resultado: 'ok' });

  const token = crearToken(usuario);

  res.json({
    token,
    usuario: {
      matricula,
      nombre: usuario.nombre,
      rol: usuario.rol,
      grupo: usuario.grupo,
      debeCambiarPassword: usuario.debeCambiarPassword
    }
  });
});

// PUT /auth/password  { nueva }  (requiere sesión)
router.put('/password', autenticar, async (req, res) => {
  const nueva = req.body?.nueva;
  if (!passwordValida(nueva)) {
    return res.status(400).json({ error: mensajePassword });
  }
  const hash = await bcrypt.hash(nueva, 10);
  const usuario = await Usuario.findOneAndUpdate(
    { _id: req.cuenta._id, passwordHash: req.cuenta.passwordHash },
    { passwordHash: hash, debeCambiarPassword: false },
    { new: true }
  );
  if (!usuario) {
    return res.status(401).json({ error: 'La sesión cambió. Inicia sesión de nuevo.' });
  }
  res.json({ ok: true, token: crearToken(usuario) });
});

module.exports = router;
