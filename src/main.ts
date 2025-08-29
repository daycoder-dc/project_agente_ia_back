import { ConsoleLogger, Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '@app/app.module';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import morgan from 'morgan';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    abortOnError: false,
    bufferLogs: true,
    autoFlushLogs: true,
    logger: new ConsoleLogger({
      logLevels: ["debug", "error", "fatal", "warn"],
      prefix: "HLA"
    }),
    rawBody: true
  });

  const logger = new Logger('HLA')
  const configService = app.get(ConfigService);
  const port = configService.get<number>('port');
  const env = configService.get<string>('env');
  const cors_origin = configService.get<string>('cors.origin');
  const cookie_secret = configService.get<string>('cookie.secret');
  const session_secret = configService.get<string>("session.secret");

  app.set('query parser', 'extended');

  app.enableCors({
    origin: cors_origin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true
  });

  app.enableVersioning({
    type: VersioningType.URI
  });

  if (env == "dev") {
    app.use(morgan("dev"));
  }

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true
    })
  );

  if (session_secret) {
    app.use(
      session({
        secret: session_secret,
        resave: false,
        saveUninitialized: false
      })
    );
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

  if (port) {
    await app.listen(port, () => {
      logger.debug(`Running on http://localhost:${port} 🚀`);
    });
  }
}

bootstrap();
