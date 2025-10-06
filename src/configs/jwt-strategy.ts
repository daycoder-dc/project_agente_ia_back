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
        const token = req.cookies["vendetta"];

        if (token && token != "") {
          return token;
        }

        return null;
      },
      ignoreExpiration: false,
      secretOrKey: configService.get<string>("jwt.secret")!
    })
  }

  validate(payload: any) {
    return { userId: payload.sub };
  }
}
