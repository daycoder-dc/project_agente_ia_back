import { UsuariosModule } from "@app/usuarios/usuarios.module";
import { EmailsModule } from "@shared/emails/emails.module";
import { AuthController } from "./auth.controller";
import { JwtTokenConfig } from "@config/jwt-token";
import { ConfigModule } from "@nestjs/config";
import { AuthService } from "./auth.service";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    UsuariosModule,
    EmailsModule,
    JwtTokenConfig,
    ConfigModule,
  ],
  controllers: [ AuthController ],
  providers: [ AuthService ],
  exports: [ AuthService ]
})
export class AuthModule {}
