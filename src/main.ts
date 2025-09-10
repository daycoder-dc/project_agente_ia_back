import { ConsoleLogger, Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { HttpExceptionFilter } from '@config/exception-filter/http-exception.filter';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { createStream } from 'rotating-file-stream';
import { ConfigService } from '@nestjs/config';
import { AppModule } from '@app/app.module';
import { NestFactory } from '@nestjs/core';
import { RedisStore } from 'connect-redis';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import { createClient } from 'redis';
import morgan from 'morgan';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: new ConsoleLogger({ prefix: "HLA" }),
    autoFlushLogs: true,
    abortOnError: false,
    bufferLogs: true,
    rawBody: true
  });

  const logger = new Logger('Server')
  const configService = app.get(ConfigService);
  const host = configService.get<string>("host");
  const port = configService.get<number>('port');
  const env = configService.get<string>('env');
  const cors_origin = configService.get<string>('cors.origin');
  const cookie_secret = configService.get<string>('cookie.secret');
  const session_secret = configService.get<string>("session.secret");

  const swaggerConfig = new DocumentBuilder()
    .setTitle("HLA")
    .setDescription("Documentación")
    .setVersion("1.0")
    .build();

  const documentFactory = () =>
    SwaggerModule.createDocument(app, swaggerConfig);

  const redisClient = createClient();

  app.useBodyParser("urlencoded", { extended: true });
  app.useBodyParser("json", { limit: "100mb" });
  app.set('query parser', 'extended');
  app.disable("x-powered-by");
  app.enableShutdownHooks();

  app.enableCors({
    origin: cors_origin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true
  });

  app.enableVersioning({
    type: VersioningType.URI
  });

  app.use(morgan("common", {
    stream: createStream("httplogs.log", {
      interval: "1d",
      path: process.cwd(),
      initialRotation: true
    })
  }));

  app.useGlobalFilters(new HttpExceptionFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true
    })
  );

  if (session_secret) {
    try {
      await redisClient.connect();

      app.use(
        session({
          store: new RedisStore({
            client: redisClient,
          }),
          secret: session_secret,
          name: "eccentric",
          resave: false,
          saveUninitialized: false,
          cookie: {
            sameSite: "lax",
          }
        })
      );
    } catch (error) {
      logger.error("No se pudo conectar a redis");

      app.use(
        session({
          secret: session_secret,
          name: "eccentric",
          resave: false,
          saveUninitialized: false,
          cookie: {
            sameSite: "lax",
          }
        })
      );

      logger.warn("Sesión configurada por local");
    }
  }

  app.use(
    helmet({
      crossOriginResourcePolicy: {
        policy: 'cross-origin'
      }
    })
  );

  app.use(
    cookieParser(cookie_secret)
  );

  SwaggerModule.setup("api", app, documentFactory, {
    customSiteTitle: "HLA"
  });

  if (port) {
    const logServer = async () => {
      const url = await app.getUrl();
      logger.log(`Running on ${url} 🚀`);
      logger.log(`Documentation on ${url}/api 🕵️‍♂️`);
    }

    if (host) {
      await app.listen(port, host, logServer);
    } else {
      await app.listen(port, logServer);
    }
  }
}

bootstrap();
