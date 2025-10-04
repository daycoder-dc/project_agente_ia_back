export default () => ({
  host: process.env.SERVER_HOST || "127.0.0.1",
  port: parseInt(process.env.SERVER_PORT || "3000", 10),
  env: process.env.SERVER_ENV || 'dev',
  cors: {
    origin: process.env.SERVER_CORS_ORIGIN || 'http://localhost:4200'
  },
  rate: {
    seconds: parseInt(process.env.RATE_SECONDS || "60", 10),
    limit: parseInt(process.env.RATE_LIMIT || "1000", 10)
  },
  database: {
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || "5432", 10),
    username: process.env.DATABASE_USERNAME || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'postgres',
    name: process.env.DATABASE_NAME || 'CE-IA',
    sync: JSON.parse(process.env.DATABASE_SYNC || "true")
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'S3gur1d4d?',
    expires: process.env.JWT_EXPIRES || '10h'
  },
  cookie: {
    secret: process.env.COOKIE_SECRET || "S3gur1d4d?"
  },
  session: {
    secret: process.env.SESSION_SECRET || "S3gur1d4d?",
  },
  csrf: {
    secret: process.env.CSRF_SECRET || "S3gur1d4d?"
  },
  smtp: {
    host: process.env.SMTP_HOST || "smtp-mail.outlook.com",
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: JSON.parse(process.env.SMTP_SECURE || "false"),
    auth: {
      user: process.env.SMTP_USER || "",
      pass: process.env.SMTP_PASS || ""
    }
  },
  gemeni: {
    api_key: process.env.GEMINI_API_KEY
  }
});
