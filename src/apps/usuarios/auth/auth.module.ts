import { JwtTokenModule } from "@config/jwt-token/jwt-token.module";
import { ConfigsModule } from "@config/configs.module";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    JwtTokenModule,
    ConfigsModule
  ],
  controllers: [ AuthController ],
  providers: [ AuthService ],
  exports: [ AuthService ]
})
export class AuthModule {}
