import { PassportStrategy } from "@nestjs/passport";
import { ConfigService } from "@nestjs/config";
import { Injectable } from "@nestjs/common";
import { Strategy } from "passport-jwt";
import { Request } from "express";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor (private configService: ConfigService) {
    super({
      jwtFromRequest: (req: Request) => {
        const token = req.cookies["token"];
        const xsrf = req.headers["x-custom-xsrf-header"];
        const method = req.method;

        if (token && token != "") {

          /** Pendiente por implementar la protección xsrf */
          if (method != "GET") {
            console.log("xsrf:", xsrf);
          }

          return token;
        }

        return null;
      },
      ignoreExpiration: false,
      secretOrKey: configService.get("jwt.secret")!
    })
  }

  validate(payload: any) {
    return { userId: payload.sub };
  }
}
