import * as dotenv from 'dotenv';
dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';
export const cors = {
  origin: isProduction ? ['https://yourfrontend.com'] : ['http://localhost:3000'], // Or your frontend origin
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'Accept-Version'
  ],
  exposedHeaders: [
    'X-Total-Count',
    'Content-Range'
  ],
  credentials: true,
  preflightContinue: false,
  maxAge: 600, // cache OPTIONS request for 10 minutes
  optionsSuccessStatus: 204 // for legacy browsers that expect 204
}