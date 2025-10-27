import { PassportStrategy } from "@nestjs/passport";
import { ConfigService } from "@nestjs/config";
import { Injectable } from "@nestjs/common";
import { COOKIE_LOGIN } from "./constants";
import { Strategy } from "passport-jwt";
import { Request } from "express";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor (private configService: ConfigService) {
    super({
      jwtFromRequest: (req: Request) => {
        const token = req.cookies[COOKIE_LOGIN];

        if (token && token != "") {
          return token;
        }

        return null;
      },
      ignoreExpiration: false,
      secretOrKey: configService.get<any>("jwt.secret")
    })
  }

  validate(payload: any) {
    return { userId: payload.sub };
  }
}
