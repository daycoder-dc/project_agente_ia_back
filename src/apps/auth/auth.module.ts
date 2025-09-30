import { JwtTokenModule } from "@config/jwt-token/jwt-token.module";
import { UsuariosModule } from "@app/usuarios/usuarios.module";
import { EmailsModule } from "@shared/emails/emails.module";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    JwtTokenModule,
    UsuariosModule,
    EmailsModule
  ],
  controllers: [ AuthController ],
  providers: [ AuthService ],
  exports: [ AuthService ]
})
export class AuthModule {}
