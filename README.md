## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Configuración para el servidor
- **SERVER_PORT**: Puerto en el que se ejecuta el servidor.
- **SERVER_CORS_ORIGIN**: Origen permitido para solicitudes CORS.
- **SERVER_ENV**: Entorno de ejecución de la aplicación (`dev` para desarrollo, `pro` para producción).

## Configuración para el rate limiting
- **RATE_SECONDS**: Intervalo de tiempo (en segundos) para la ventana de rate limiting.
- **RATE_LIMIT**: Número máximo de peticiones permitidas en el intervalo definido.

## Configuración de base de datos
- **DATABASE_HOST**: Dirección del host de la base de datos.
- **DATABASE_PORT**: Puerto de conexión a la base de datos.
- **DATABASE_USERNAME**: Usuario con permisos de conexión a la base de datos.
- **DATABASE_PASSWORD**: Contraseña del usuario de la base de datos.
- **DATABASE_NAME**: Nombre de la base de datos a utilizar.
- **DATABASE_LOG**: Habilita o deshabilita el registro de consultas SQL.

## Configuración para JWT
- **JWT_SECRET**: Clave secreta utilizada para firmar y verificar los tokens JWT.
- **JWT_EXPIRES**: Tiempo de expiración de los tokens JWT.

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
