export default () => ({
  port: parseInt(String(process.env.SERVER_PORT), 10) || 3200,
  env: process.env.SERVER_ENV || 'dev',
  cors: {
    origin: process.env.SERVER_CORS_ORIGIN || 'http://localhost:4200'
  },
  rate: {
    seconds: parseInt(String(process.env.RATE_SECONDS), 10) || 60,
    limit: parseInt(String(process.env.RATE_LIMIT), 10) || 1000
  },
  database: {
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(String(process.env.DATABASE_PORT), 10) || 5432,
    username: process.env.DATABASE_USERNAME || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'admin-123456',
    name: process.env.DATABASE_NAME || 'db_hla',
    logs: /^true$/ig.test(String(process.env.DATABASE_LOG))
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'S3gur1d4d?',
    expires: process.env.JWT_EXPIRES || '10h'
  },
  cookie: {
    secret: process.env.COOKIE_SECRET || "S3gur1d4d?"
  }
});
