import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {createServer as createViteServer} from 'vite';
import {IS_PROD, PORT, ROOT_DIR, UPLOAD_DIR, ensureRuntimeDirs} from './server/config.ts';
import {getDbMode, initializeDatabase} from './server/db.ts';
import authRoutes from './server/routes/auth.ts';
import userRoutes from './server/routes/users.ts';
import postRoutes from './server/routes/posts.ts';
import notificationRoutes from './server/routes/notifications.ts';
import uploadRoutes from './server/routes/uploads.ts';

async function startServer() {
  ensureRuntimeDirs();
  await initializeDatabase();

  const app = express();
  app.set('trust proxy', 1);

  // Basic security headers compatible with iframe embedding
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  app.use(express.json({limit: '1mb'}));
  app.use(express.urlencoded({extended: false, limit: '1mb'}));

  // Serve user-uploaded photos safely
  app.use(
    '/uploads',
    express.static(UPLOAD_DIR, {
      fallthrough: true,
      maxAge: '7d',
      index: false,
    }),
  );

  // Health endpoint for Render zero-downtime checks
  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok', database: getDbMode()});
  });

  // REST API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/posts', postRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/uploads', uploadRoutes);

  // Unknown API route handler
  app.use('/api', (_req, res) => {
    res.status(404).json({error: 'API route not found.'});
  });

  // Frontend serving: Vite middleware in development, static dist/ in production
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, {index: false}));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
          next();
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  // Centralized error handler (never leaks stack traces to clients)
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      console.error('Server error:', err);
      const message =
        err instanceof Error && !IS_PROD
          ? err.message
          : 'Something went wrong. Please try again.';
      res.status(500).json({error: message});
    },
  );

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VIBORA server listening on http://localhost:${PORT} (storage: ${getDbMode()})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start VIBORA server:', err);
  process.exit(1);
});
