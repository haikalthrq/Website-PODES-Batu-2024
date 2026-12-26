const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const fs = require('fs');
const path = require('path');

const villageRoutes = require('./routes/villages');
const { getPodesData, getCatalog } = require('../shared/podesEngine');
const { version: APP_VERSION } = require('../package.json');

const app = express();
const PORT = Number(process.env.PORT) || 5001;
const HOST = process.env.HOST;
const IS_PROD = process.env.NODE_ENV === 'production';

// Load dataset into memory once at startup
let podesData = [];
try {
  podesData = getPodesData();
  console.log(`PODES data loaded: ${podesData.length} villages`);
} catch (error) {
  console.error('Error loading PODES data:', error.message);
  process.exit(1);
}

// Security & HTTP middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    contentSecurityPolicy: false
  })
);

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()).filter(Boolean)
  : null;

app.use(
  cors({
    origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : true
  })
);
app.use(compression());
app.use(morgan(IS_PROD ? 'combined' : 'dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Attach dataset to requests
app.use((req, res, next) => {
  req.podesData = podesData;
  next();
});

// API routes
app.use('/api/villages', villageRoutes);

app.get('/api/health', (req, res) => {
  const catalog = getCatalog();
  res.json({
    status: 'OK',
    message: `PODES ${catalog.region.name} ${catalog.region.year} API Server is running`,
    timestamp: new Date().toISOString(),
    dataCount: podesData.length
  });
});

// Optional production static serving (for single-service Render / VPS deployment)
const clientDistDir = path.resolve(__dirname, '../client/dist');
const hasClientBuild = IS_PROD && fs.existsSync(path.join(clientDistDir, 'index.html'));

if (hasClientBuild) {
  // Long-term immutable cache ONLY for Vite content-hashed /assets/* files
  app.use(
    '/assets',
    express.static(path.join(clientDistDir, 'assets'), {
      maxAge: '1y',
      immutable: true
    })
  );

  // Unhashed public files & HTML revalidate via ETag so deploys take effect immediately
  app.use(
    express.static(clientDistDir, {
      etag: true,
      lastModified: true,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
        }
      }
    })
  );

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/assets/')) return next();
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    return res.sendFile(path.join(clientDistDir, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    const catalog = getCatalog();
    res.json({
      message: `PODES ${catalog.region.name} ${catalog.region.year} Dashboard API`,
      version: APP_VERSION,
      endpoints: [
        'GET /api/health - Health check',
        'GET /api/villages - Get all villages with optional filtering',
        'GET /api/villages/compare?ids=id1,id2 - Compare specific villages',
        'GET /api/villages/metadata - Get metadata and indicator catalog'
      ]
    });
  });
}

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error.message);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: IS_PROD ? 'Something went wrong' : error.message
  });
});

if (require.main === module) {
  const onListen = () => {
    console.log(`PODES API Server listening on http://${HOST || 'localhost'}:${PORT}`);
  };
  if (HOST) {
    app.listen(PORT, HOST, onListen);
  } else {
    app.listen(PORT, onListen);
  }
}

module.exports = app;
