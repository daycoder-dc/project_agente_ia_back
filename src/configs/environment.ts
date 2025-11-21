export default () => ({
  agente: {
    endpoint: process.env.AGENTE_ENDPOIN
  },
  server: {
    host: process.env.SERVER_HOST,
    port: parseInt(process.env.SERVER_PORT!, 10),
    env: process.env.SERVER_ENV,
    domain: process.env.SERVER_DOMAIN
  },
  cors: {
    origin: process.env.SERVER_CORS_ORIGIN
  },
  rate: {
    seconds: parseInt(process.env.RATE_SECONDS!, 10),
    limit: parseInt(process.env.RATE_LIMIT!, 10)
  },
  database: {
    pg: {
      host: process.env.PG_HOST,
      port: parseInt(process.env.PG_PORT!, 10),
      user: process.env.PG_USERNAME,
      pass: process.env.PG_PASSWORD,
      name: process.env.PG_NAME,
      sync: JSON.parse(process.env.PG_SYNC!)
    },
    rd: {
      host: process.env.RD_HOST,
      port: parseInt(process.env.RD_PORT!),
      pass: process.env.RD_PASS
    }
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expires: process.env.JWT_EXPIRES
  },
  cookie: {
    secret: process.env.COOKIE_SECRET
  },
  session: {
    secret: process.env.SESSION_SECRET
  },
  csrf: {
    secret: process.env.CSRF_SECRET
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT!, 10),
    secure: JSON.parse(process.env.SMTP_SECURE!),
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  },
  s3: {
    key: process.env.S3_ACCESS_KEY,
    secret: process.env.S3_SECRET_ACCESS_KEY,
    region: process.env.S3_REGION,
    bucket: process.env.S3_BUCKET
  },
  mercurio: {
    base: process.env.MERCURIO_DOMAIN,
    user: process.env.MERCURIO_USER,
    pass: process.env.MERCURIO_PASS
  }
});
