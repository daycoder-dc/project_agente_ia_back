import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Response, Request } from "express";
import { COOKIE_LOGOUT } from "./constants";

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    if (exception.getStatus() == HttpStatus.UNAUTHORIZED) {
      response.cookie(COOKIE_LOGOUT, "true", {
        httpOnly: true,
        secure: process.env.SERVER_ENV != "dev",
        sameSite: process.env.SERVER_ENV != "dev" ? "none" : "lax",
        path: "/"
      });
    }

    response.status(exception.getStatus()).json({
      error: exception.message,
      response: exception.getResponse(),
      timestamp: Date.now(),
      path: request.url,
      cause: exception.cause
    });
  }
}
