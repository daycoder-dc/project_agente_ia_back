import { ConsoleLogger, Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { HttpExceptionFilter } from '@config/exception-filter/http-exception.filter';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '@app/app.module';
import cookieParser from 'cookie-parser';
// import { doubleCsrf } from 'csrf-csrf';
import session from 'express-session';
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
  // const csrf_secret = configService.get<string>("csrf.secret")!;

  // const csrf = doubleCsrf({
  //   getSecret: () => csrf_secret,
  // });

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

  if (env == "dev") {
    app.use(morgan("dev"));
  }

  app.useGlobalFilters(new HttpExceptionFilter());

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
    const logServer = async () => {
      const url = await app.getUrl();
      logger.log(`Running on ${url} 🚀`);
    }

    if (host) {
      await app.listen(port, host, logServer);
    } else {
      await app.listen(port, logServer);
    }
  }
}

bootstrap();
