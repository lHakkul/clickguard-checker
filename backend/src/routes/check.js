const express = require('express');
const { analyzeUrl } = require('../services/analyzer');

const router = express.Router();

// Verifica que el string sea una URL estructuralmente válida
function isValidUrl(raw) {
  try {
    const url = new URL(raw.startsWith('http') ? raw : 'https://' + raw);
    return url.hostname.includes('.') && url.hostname.length > 3;
  } catch {
    return false;
  }
}

// Bloquea IPs privadas, loopback y localhost para evitar SSRF
function isPrivateOrLoopback(hostname) {
  const blocked = [
    'localhost',
    '127.0.0.1',
    '::1',
    '0.0.0.0'
  ];
  if (blocked.includes(hostname.toLowerCase())) return true;

  // Rangos privados básicos
  const privateRanges = [
    /^10\./,
    /^172\.(1[6-9]|2\d|3[01])\./,
    /^192\.168\./,
    /^169\.254\./,
    /^fc00:/,
    /^fd/
  ];
  return privateRanges.some(r => r.test(hostname));
}

router.post('/check', async (req, res, next) => {
  const { url } = req.body;

  if (!url || typeof url !== 'string' || url.trim().length === 0) {
    return res.status(400).json({ error: 'Se requiere el campo "url" en el cuerpo de la solicitud.' });
  }

  const trimmed = url.trim();

  if (trimmed.length > 2048) {
    return res.status(400).json({ error: 'La URL es demasiado larga.' });
  }

  if (!isValidUrl(trimmed)) {
    return res.status(400).json({ error: 'La URL proporcionada no tiene un formato válido.' });
  }

  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : 'https://' + trimmed);

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return res.status(400).json({ error: 'Solo se aceptan URLs con protocolo http o https.' });
    }

    // Protección básica contra SSRF: bloquear hosts internos
    if (isPrivateOrLoopback(parsed.hostname)) {
      return res.status(400).json({ error: 'No se permite analizar direcciones de red privada o local.' });
    }

    const result = await analyzeUrl(trimmed);
    return res.json(result);

  } catch (err) {
    if (err.message.includes('Solo se permiten') || err.message.includes('no válida')) {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

module.exports = router;
