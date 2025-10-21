import { HttpExceptionFilter } from '@config/http-exception-filter';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { Logger, LoggerErrorInterceptor } from 'nestjs-pino';
import { ConfigService } from '@nestjs/config';
import { AppModule } from '@app/app.module';
import { NestFactory } from '@nestjs/core';
import { RedisStore } from 'connect-redis';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import { createClient } from 'redis';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    autoFlushLogs: true,
    abortOnError: false,
    bufferLogs: true,
    rawBody: true
  });

  const configService = app.get(ConfigService);
  const host = configService.get<string>("server.host");
  const port = configService.get<number>("server.port");
  const cors_origin = configService.get<string>("cors.origin");
  const cookie_secret = configService.get<string>("cookie.secret");
  const session_secret = configService.get<string>("session.secret");
  const rd_host = configService.get<string>("database.rd.host");
  const rd_port = configService.get<number>("database.rd.port");
  const rd_pass = configService.get<string>("database.rd.pass");
  const logger = app.get(Logger);

  app.useLogger(logger);
  app.useGlobalInterceptors(new LoggerErrorInterceptor());

  app.useBodyParser("urlencoded", { extended: true });
  app.useBodyParser("json", { limit: "100mb" });
  app.disable("x-powered-by");

  app.enableCors({
    origin: cors_origin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true
  });

  app.enableVersioning({ type: VersioningType.URI });

  app.useGlobalFilters(new HttpExceptionFilter());

  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true
  }));

  app.use(cookieParser(cookie_secret));

  // app.use(helmet({
  //   crossOriginEmbedderPolicy: false,
  //   crossOriginResourcePolicy: { policy: 'cross-origin' },
  //   contentSecurityPolicy: {
  //     directives: {
  //       defaultSrc: ["'self'", 'http:', 'https:'],
  //       scriptSrc: ["'self'", "'unsafe-inline'", 'https:', 'http:'],
  //       styleSrc: ["'self'", "'unsafe-inline'", 'https:', 'http:'],
  //       imgSrc: ["'self'", 'data:', 'https:', 'http:'],
  //     }
  //   }
  // }));

  const redisClient = createClient({
    socket: {
      host: rd_host,
      port: rd_port,
    },
    password: rd_pass
  });

  await redisClient.connect();

  app.use(session({
    store: new RedisStore({
      client: redisClient,
    }),
    secret: session_secret!,
    name: "eccentric",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "none",
      path: "/"
    }
  }));

  const swaggerConfig = new DocumentBuilder()
    .setTitle("HLA")
    .setDescription("Documentación")
    .setVersion("1.0")
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup("api", app, documentFactory, {
    customSiteTitle: "HLA Api rest"
  });

  await app.listen(port!, host!, () => {
    logger.log(`Server is running on http://localhost:${port}`);
    logger.log(`Swagger is rungging on http://localhost:${port}/api`);
  });
}

bootstrap();
