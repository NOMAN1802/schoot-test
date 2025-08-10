import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import { app } from './app.js';
import { connectToDatabase } from './lib/db.js';
import { env } from './lib/env.js';

async function bootstrap(): Promise<void> {
  try {
    await connectToDatabase();

    const server = http.createServer(app);
    server.listen(env.PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Server running on port ${env.PORT}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server', error);
    process.exit(1);
  }
}

bootstrap();

