import express, { Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { env } from './lib/env.js';
import { authRouter } from './modules/auth/auth.route.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_ORIGIN,
    credentials: true,
  })
);
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req: Request, res: Response) => {
  res.json({ ok: true, name: env.APP_NAME, time: new Date().toISOString() });
});

app.use('/api/v1/auth', authRouter);

export { app };

