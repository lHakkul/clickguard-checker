const axios = require('axios');
const dns = require('dns').promises;
const { URL } = require('url');

function normalizeUrl(rawUrl) {
  let url = rawUrl.trim();
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }
  return new URL(url);
}

function analyzeXFrameOptions(value) {
  if (!value) {
    return { present: false, value: null, status: 'Ausente', safe: false };
  }
  const v = value.toUpperCase().trim();
  if (v === 'DENY') {
    return { present: true, value, status: 'DENY', safe: true };
  }
  if (v === 'SAMEORIGIN') {
    return { present: true, value, status: 'SAMEORIGIN', safe: true };
  }
  if (v.startsWith('ALLOW-FROM')) {
    return { present: true, value, status: 'ALLOW-FROM (obsoleto)', safe: false };
  }
  return { present: true, value, status: 'Valor desconocido', safe: false };
}

function analyzeCSP(value) {
  if (!value) {
    return { present: false, fullValue: null, frameAncestors: null, status: 'Ausente', safe: false };
  }
  const match = value.match(/frame-ancestors\s+([^;]+)/i);
  if (!match) {
    return { present: true, fullValue: value, frameAncestors: null, status: 'Sin directiva frame-ancestors', safe: false };
  }
  const fa = match[1].trim();
  const isNone = /^'none'$/i.test(fa);
  const isSelf = /^'self'$/i.test(fa);
  return {
    present: true,
    fullValue: value,
    frameAncestors: fa,
    status: `frame-ancestors ${fa}`,
    safe: isNone || isSelf
  };
}

function determineProtectionLevel(xfo, csp) {
  const xfoSafe = xfo.safe;
  const cspHasStrictFrameAncestors = csp.safe;
  const cspHasFrameAncestors = csp.present && csp.frameAncestors;

  // CSP frame-ancestors es la protección más moderna y prioritaria
  if (cspHasStrictFrameAncestors) {
    return {
      level: 'Protegido',
      code: 'protected',
      color: 'green',
      description: 'El sitio cuenta con CSP frame-ancestors configurado de forma restrictiva. Esta es la protección más moderna y efectiva contra clickjacking según OWASP.',
      recommendations: []
    };
  }

  if (xfoSafe && cspHasStrictFrameAncestors === false && cspHasFrameAncestors) {
    return {
      level: 'Parcialmente protegido',
      code: 'partial',
      color: 'yellow',
      description: 'X-Frame-Options está configurado y CSP tiene frame-ancestors, pero con valores permisivos. Se recomienda revisar los dominios permitidos.',
      recommendations: [
        "Considera usar Content-Security-Policy: frame-ancestors 'none'; para bloquear completamente el embebido.",
        'Si necesitas permitir embebido propio, usa frame-ancestors \'self\';'
      ]
    };
  }

  if (xfoSafe && !cspHasFrameAncestors) {
    return {
      level: 'Parcialmente protegido',
      code: 'partial',
      color: 'yellow',
      description: 'X-Frame-Options está configurado correctamente, pero no se detectó CSP con frame-ancestors. X-Frame-Options es válido pero considerado legacy en favor de CSP.',
      recommendations: [
        "Agrega Content-Security-Policy: frame-ancestors 'none'; para protección moderna.",
        'Mantén X-Frame-Options como respaldo para navegadores antiguos.'
      ]
    };
  }

  if (xfo.present && !xfoSafe) {
    return {
      level: 'Parcialmente protegido',
      code: 'partial',
      color: 'yellow',
      description: 'Se detectó X-Frame-Options con un valor no estándar (ALLOW-FROM está obsoleto en navegadores modernos). La protección puede no ser efectiva.',
      recommendations: [
        "Migra a Content-Security-Policy: frame-ancestors 'none'; o 'self';",
        'El valor ALLOW-FROM no es soportado por Chrome, Firefox ni Safari modernos.'
      ]
    };
  }

  if (cspHasFrameAncestors && !csp.safe) {
    return {
      level: 'Posiblemente expuesto',
      code: 'exposed',
      color: 'red',
      description: 'Se encontró frame-ancestors en CSP pero con valores permisivos o múltiples dominios. El sitio puede ser embebido por fuentes externas.',
      recommendations: [
        "Revisa los dominios listados en frame-ancestors y elimina los que no sean estrictamente necesarios.",
        "Si no necesitas embebido externo, usa frame-ancestors 'none';"
      ]
    };
  }

  return {
    level: 'Posiblemente expuesto',
    code: 'exposed',
    color: 'red',
    description: 'No se detectaron cabeceras de protección contra clickjacking (X-Frame-Options ni CSP frame-ancestors). El sitio podría ser embebido en un iframe por cualquier dominio.',
    recommendations: [
      "Agrega el header: X-Frame-Options: DENY",
      "Agrega el header: Content-Security-Policy: frame-ancestors 'none';",
      'Valida la configuración con tu servidor web o framework backend.'
    ]
  };
}

async function analyzeUrl(rawUrl) {
  const parsedUrl = normalizeUrl(rawUrl);

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('Solo se permiten URLs con esquema http o https.');
  }

  let ip = null;
  try {
    const resolved = await dns.lookup(parsedUrl.hostname);
    ip = resolved.address;
  } catch {
    ip = 'No resolvible';
  }

  let responseStatus = null;
  let headers = {};
  let finalUrl = parsedUrl.href;
  let requestError = null;

  try {
    const response = await axios.get(parsedUrl.href, {
      timeout: 12000,
      maxRedirects: 5,
      validateStatus: () => true, // Acepta cualquier código HTTP sin lanzar excepción
      headers: {
        'User-Agent': 'ClickjackingCheckerBot/1.0 (Defensive Security Audit Tool; +https://github.com)',
        'Accept': 'text/html,application/xhtml+xml'
      }
    });

    responseStatus = response.status;
    headers = response.headers || {};
    finalUrl = response.request?.res?.responseUrl || parsedUrl.href;

  } catch (err) {
    if (err.code === 'ECONNABORTED' || err.message.includes('timeout')) {
      requestError = 'Timeout: el sitio tardó demasiado en responder (>12s).';
    } else if (err.code === 'ENOTFOUND') {
      requestError = 'No se pudo resolver el dominio. Verifica que la URL sea correcta.';
    } else if (err.code === 'ECONNREFUSED') {
      requestError = 'Conexión rechazada por el servidor.';
    } else if (err.code === 'CERT_HAS_EXPIRED' || err.code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE') {
      requestError = 'Error de certificado SSL/TLS en el sitio objetivo.';
    } else {
      requestError = `Error de conexión: ${err.message}`;
    }
  }

  if (requestError) {
    return {
      url: parsedUrl.href,
      hostname: parsedUrl.hostname,
      finalUrl,
      ip,
      timestamp: new Date().toISOString(),
      responseStatus: null,
      redirected: false,
      xFrameOptions: { present: false, value: null, status: 'No verificable', safe: false },
      csp: { present: false, fullValue: null, frameAncestors: null, status: 'No verificable', safe: false },
      protection: {
        level: 'No verificable',
        code: 'unverifiable',
        color: 'gray',
        description: requestError,
        recommendations: ['Verifica que la URL sea accesible desde internet.', 'Comprueba que el dominio exista y el servidor esté activo.']
      },
      rawHeaders: {},
      error: requestError
    };
  }

  const xfo = analyzeXFrameOptions(headers['x-frame-options']);
  const csp = analyzeCSP(headers['content-security-policy']);
  const protection = determineProtectionLevel(xfo, csp);

  return {
    url: parsedUrl.href,
    hostname: parsedUrl.hostname,
    finalUrl,
    ip,
    timestamp: new Date().toISOString(),
    responseStatus,
    redirected: finalUrl !== parsedUrl.href,
    xFrameOptions: xfo,
    csp,
    protection,
    rawHeaders: {
      'x-frame-options': headers['x-frame-options'] || null,
      'content-security-policy': headers['content-security-policy'] || null,
      'x-content-type-options': headers['x-content-type-options'] || null,
      'strict-transport-security': headers['strict-transport-security'] || null,
      'permissions-policy': headers['permissions-policy'] || null
    },
    error: null
  };
}

module.exports = { analyzeUrl, normalizeUrl };
