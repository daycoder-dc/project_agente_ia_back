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
        const xsrf = req.headers["x-custom-xsrf-header"];
        const token = req.cookies["token"];
        const method = req.method;

        if (token && token != "") {
          if (method != "GET") {
            if (!xsrf || xsrf != token) {
              return null;
            }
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
