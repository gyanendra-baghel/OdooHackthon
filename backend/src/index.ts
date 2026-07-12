import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './auth';

import vehiclesRouter from './routes/vehicles';
import driversRouter from './routes/drivers';
import tripsRouter from './routes/trips';
import maintenanceRouter from './routes/maintenance';
import fuelRouter from './routes/fuel';
import reportsRouter from './routes/reports';
import usersRouter from './routes/users';
import companiesRouter from './routes/companies';
import settingsRouter from './routes/settings';
import rolesRouter from './routes/roles';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';

app.use(helmet());
app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);
app.use(morgan('dev'));

// BetterAuth handler MUST come before express.json() (it reads the raw body).
// Express 5 wildcard syntax: /api/auth/{*any}
app.all('/api/auth/{*any}', toNodeHandler(auth));

// Body parsing for all other routes.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Feature routes
app.use('/api/companies', companiesRouter);
app.use('/api/vehicles', vehiclesRouter);
app.use('/api/drivers', driversRouter);
app.use('/api/trips', tripsRouter);
app.use('/api/maintenance', maintenanceRouter);
app.use('/api', fuelRouter); // /api/fuel, /api/expenses
app.use('/api/reports', reportsRouter);
app.use('/api/users', usersRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/roles', rolesRouter);

app.get('/', (_req: Request, res: Response) => {
  res.send('TransitOps API is running.');
});

// 404
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);

  let errorMessage = err.message || 'Internal Server Error';

  // Check for database connection exhaustion/timeout errors and format cleanly
  const messageStr = String(errorMessage);
  if (
    messageStr.includes('connections') ||
    messageStr.includes('FATAL') ||
    messageStr.includes('connection slots') ||
    messageStr.includes('PrismaClientInitializationError') ||
    err.name === 'PrismaClientInitializationError'
  ) {
    errorMessage = 'The database is currently experiencing heavy load. Please wait a few seconds and try again.';
  }

  res.status(status).json({ error: errorMessage });
});

app.listen(port, () => {
  console.log(`[server]: TransitOps API running at http://localhost:${port}`);
});
