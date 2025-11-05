import { HttpExceptionFilter } from '@config/http-exception-filter';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { Logger, LoggerErrorInterceptor } from 'nestjs-pino';
import { COOKIE_SESSION } from '@config/constants';
import { ConfigService } from '@nestjs/config';
import { AppModule } from '@app/app.module';
import { NestFactory } from '@nestjs/core';
import { RedisStore } from 'connect-redis';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import { createClient } from 'redis';
import helmet from 'helmet';

async function bootstrap() {
  console.clear();
  
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    autoFlushLogs: true,
    abortOnError: false,
    bufferLogs: true,
    rawBody: true
  });

  const configService = app.get(ConfigService);
  const host = configService.get<any>("server.host");
  const port = configService.get<any>("server.port");
  const env = configService.get<string>("server.env");
  const cors_origin = configService.get<string>("cors.origin");
  const cookie_secret = configService.get<string>("cookie.secret");
  const session_secret = configService.get<any>("session.secret");
  const rd_host = configService.get<string>("database.rd.host");
  const rd_port = configService.get<number>("database.rd.port");
  const rd_pass = configService.get<string>("database.rd.pass");

  if (env != "dev") {
    app.set("trust proxy", 1);
  }

  app.useLogger(app.get(Logger));
  app.useGlobalInterceptors(new LoggerErrorInterceptor());
  app.enableVersioning({ type: VersioningType.URI });
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useBodyParser("urlencoded", { extended: true });
  app.useBodyParser("json", { limit: "100mb" });
  app.disable("x-powered-by");

  app.enableCors({
    origin: cors_origin?.split(','),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true
  });

  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true
  }));

  app.use(cookieParser(cookie_secret));

  app.use(helmet({
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false,
    crossOriginOpenerPolicy: false,
    contentSecurityPolicy: false
  }));

  const redisClient = createClient({
    socket: {
      host: rd_host,
      port: rd_port,
    },
    password: rd_pass
  });

  await redisClient.connect();

  app.use(session({
    store: new RedisStore({ client: redisClient }),
    secret: session_secret,
    name: COOKIE_SESSION,
    resave: false,
    saveUninitialized: false,
    proxy: env != "dev",
    cookie: {
      httpOnly: true,
      secure: env != "dev",
      sameSite: env != "dev" ? "none" : "lax",
      path: "/"
    }
  }));

  const swaggerConfig = new DocumentBuilder();
  swaggerConfig.setTitle("HLA");
  swaggerConfig.setDescription("Documentación");
  swaggerConfig.setVersion("1.0");
  
  if (env != "dev") {
    swaggerConfig.addServer("/api");
  }

  const documentFactory = () => SwaggerModule.createDocument(app, swaggerConfig.build());

  SwaggerModule.setup("docs", app, documentFactory, {
    customSiteTitle: "HLA Api rest"
  });

  await app.listen(port, host, () => {
    console.clear();
    // Encabezado
    console.log('\x1b[41m\x1b[97m ✨✨✨  Bienvenido  ✨✨✨ \x1b[0m\n');

    // ASCII del logo principal
    console.log('\x1b[34m'); // Azul
    console.log('██╗  ██╗██╗      █████╗ ');
    console.log('██║  ██║██║     ██╔══██╗');
    console.log('███████║██║     ███████║');
    console.log('██╔══██║██║     ██╔══██║');
    console.log('██║  ██║███████╗██║  ██║');
    console.log('╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝');
    console.log('\x1b[0m');

    // Descripción
    console.log('\n🚀  \x1b[95mPlataforma IA para tus PQRS - HLA\x1b[0m  🚀');
    console.log('\x1b[3m\x1b[32mAutomatización + Soporte + Inteligencia\x1b[0m\n');
    console.log(`🚀  Server is running on \x1b[36mhttp://localhost:${port}\x1b[0m`);
    console.log(`🧾  Swagger is available at \x1b[36mhttp://localhost:${port}/docs\x1b[0m`);
    console.log('\n✨ Powered by NestJS — because decorators make life easier ✨\n');
  });
}

bootstrap();
