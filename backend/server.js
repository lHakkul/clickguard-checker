require('dotenv').config();
const express = require('express');
const cors = require('cors');
const checkRoutes = require('./src/routes/check');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : ['http://localhost:5173', 'http://localhost:4173'];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Origen no permitido por CORS'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  credentials: false
}));

app.use(express.json({ limit: '10kb' }));

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'clickjacking-checker' }));
app.use('/api', checkRoutes);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🛡️  Clickjacking Checker Backend`);
  console.log(`   Escuchando en http://localhost:${PORT}`);
  console.log(`   Orígenes permitidos: ${allowedOrigins.join(', ')}\n`);
});
