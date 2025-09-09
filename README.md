## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run dev

# production mode
$ npm run prod
```

## Configuración para el servidor

* **SERVER\_HOST**: Dirección del host donde corre el servidor.
* **SERVER\_PORT**: Puerto en el que se ejecuta el servidor.
* **SERVER\_CORS\_ORIGIN**: Origen permitido para solicitudes CORS.
* **SERVER\_ENV**: Entorno de ejecución de la aplicación (`dev` para desarrollo, `pro` para producción).

## Configuración para el rate limiting

* **RATE\_SECONDS**: Intervalo de tiempo (en segundos) para la ventana de rate limiting.
* **RATE\_LIMIT**: Número máximo de peticiones permitidas en el intervalo definido.

## Configuración de base de datos

* **DATABASE\_HOST**: Dirección del host de la base de datos.
* **DATABASE\_PORT**: Puerto de conexión a la base de datos.
* **DATABASE\_USERNAME**: Usuario con permisos de conexión a la base de datos.
* **DATABASE\_PASSWORD**: Contraseña del usuario de la base de datos.
* **DATABASE\_NAME**: Nombre de la base de datos a utilizar.
* **DATABASE\_SYNC**: Sincroniza automáticamente el esquema con la base de datos (`true` / `false`).

## Configuración para JWT

* **JWT\_SECRET**: Clave secreta utilizada para firmar y verificar los tokens JWT.
* **JWT\_EXPIRES**: Tiempo de expiración de los tokens JWT.

## Configuración para cookies

* **COOKIE\_SECRET**: Clave secreta utilizada para firmar y validar cookies.

## Configuración para sesión

* **SESSION\_SECRET**: Clave secreta para la gestión de sesiones de usuario.

## Configuración para CSRF

* **CSRF\_SECRET**: Clave secreta utilizada para la protección contra ataques CSRF.

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
