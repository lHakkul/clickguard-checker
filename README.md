# 🛡️ ClickGuard Checker

**Herramienta de auditoría defensiva para detectar vulnerabilidades de Clickjacking en sitios web.**

[![MIT License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-green.svg)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org)

---

## ¿Qué es este proyecto?

ClickGuard Checker es una herramienta web de **auditoría defensiva** que permite analizar si un sitio web cuenta con las cabeceras HTTP necesarias para protegerse contra ataques de Clickjacking.

El análisis es **pasivo y no invasivo**: solo consulta las cabeceras HTTP de respuesta del servidor y evalúa su configuración de seguridad.

> ⚠️ **Uso ético:** Esta herramienta está diseñada exclusivamente para ser utilizada en sitios web propios o en sitios para los cuales se cuenta con autorización explícita. El uso no autorizado contra sitios de terceros puede ser ilegal.

---

## Objetivo

- Verificar la presencia y configuración de `X-Frame-Options`
- Verificar la directiva `frame-ancestors` en `Content-Security-Policy`
- Clasificar el nivel de protección del sitio
- Mostrar recomendaciones de remediación
- Intentar embeber el sitio en un iframe para validación visual pasiva
- Educar sobre clickjacking y buenas prácticas defensivas

---

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + Vite |
| Estilos | Tailwind CSS |
| Backend | Node.js + Express |
| HTTP Client | Axios |
| DNS Resolution | Node.js `dns` module |

---

## Estructura de carpetas

```
clickguard-checker/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   └── check.js          # Endpoint POST /api/check
│   │   ├── services/
│   │   │   └── analyzer.js       # Lógica de análisis de cabeceras
│   │   └── middleware/
│   │       └── errorHandler.js   # Manejo global de errores
│   ├── server.js                 # Punto de entrada del backend
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── CheckForm.jsx     # Formulario de URL
│   │   │   ├── ResultPanel.jsx   # Panel de resultados
│   │   │   ├── IframePreview.jsx # Vista previa en iframe
│   │   │   ├── InfoSection.jsx   # Sección educativa
│   │   │   └── Footer.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
├── .gitignore
├── LICENSE
└── README.md
```

---

## Instalación y ejecución local

### Requisitos previos

- Node.js >= 18.0.0
- npm >= 9.0.0

### 1. Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/clickguard-checker.git
cd clickguard-checker
```

### 2. Configurar el backend

```bash
cd backend
cp .env.example .env
npm install
```

### 3. Configurar el frontend

```bash
cd ../frontend
npm install
```

### 4. Ejecutar en desarrollo

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Corriendo en http://localhost:3001
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# Disponible en http://localhost:5173
```

Abre tu navegador en `http://localhost:5173`.

---

## Variables de entorno

### Backend (`backend/.env`)

```env
# Puerto del servidor (por defecto: 3001)
PORT=3001

# Orígenes permitidos para CORS (separados por coma)
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:4173
```

### Frontend (`frontend/.env`) — Opcional

```env
# URL del backend (por defecto usa el proxy de Vite en desarrollo)
VITE_API_URL=http://localhost:3001/api
```

---

## API del backend

### `POST /api/check`

**Request:**
```json
{
  "url": "https://ejemplo.com"
}
```

**Response:**
```json
{
  "url": "https://ejemplo.com",
  "hostname": "ejemplo.com",
  "ip": "93.184.216.34",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "responseStatus": 200,
  "redirected": false,
  "xFrameOptions": {
    "present": true,
    "value": "DENY",
    "status": "DENY",
    "safe": true
  },
  "csp": {
    "present": true,
    "frameAncestors": "'none'",
    "status": "frame-ancestors 'none'",
    "safe": true
  },
  "protection": {
    "level": "Protegido",
    "code": "protected",
    "color": "green",
    "description": "...",
    "recommendations": []
  },
  "rawHeaders": { ... },
  "error": null
}
```

**Niveles de protección:**

| Código | Nivel | Significado |
|--------|-------|-------------|
| `protected` | Protegido | CSP frame-ancestors restrictivo presente |
| `partial` | Parcialmente protegido | Solo X-Frame-Options o configuración incompleta |
| `exposed` | Posiblemente expuesto | Sin protecciones detectadas |
| `unverifiable` | No verificable | Error de conexión o timeout |

---

## Construcción para producción

```bash
# Frontend
cd frontend
npm run build
# Genera: frontend/dist/

# Backend
cd backend
npm start
```

---

## Seguridad del proyecto

Este proyecto implementa protecciones básicas:

- **CORS** configurado para orígenes específicos
- **Protección SSRF básica**: bloquea IPs privadas y localhost
- **Límite de tamaño** en el cuerpo de la solicitud (10kb)
- **Timeout** en requests externos (12 segundos)
- **Sin redirecciones** más de 5 niveles
- **Sin ejecución de código**: solo lectura pasiva de cabeceras

---

## Advertencia de uso ético

Esta herramienta fue creada con fines **exclusivamente defensivos y educativos**.

- ✅ Úsala en sitios web que tú administras
- ✅ Úsala en auditorías con autorización escrita
- ✅ Úsala para aprender sobre seguridad web defensiva
- ❌ No la uses en sitios sin autorización
- ❌ No la uses para propósitos ofensivos o maliciosos

---

## Referencias

- [OWASP - Clickjacking Defense Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html)
- [MDN - X-Frame-Options](https://developer.mozilla.org/es/docs/Web/HTTP/Headers/X-Frame-Options)
- [MDN - Content-Security-Policy: frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/frame-ancestors)

---

## Licencia

MIT — ver archivo [LICENSE](LICENSE).
