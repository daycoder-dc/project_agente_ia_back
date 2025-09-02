import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Response, Request } from "express";

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const error = exception.getResponse();

    if (status == HttpStatus.UNAUTHORIZED) {
      response.cookie("rubbing", "true", {
        httpOnly: false,
        secure: false,
        sameSite: "lax"
      });
    }

    response.status(status).json({
      error: error,
      timestamp: Date.now(),
      path: request.url,
      cause: exception.cause || "Undefined"
    });
  }
}
