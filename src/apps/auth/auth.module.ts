import { JwtTokenModule } from "@config/jwt-token/jwt-token.module";
import { UsuariosModule } from "@app/usuarios/usuarios.module";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    JwtTokenModule,
    UsuariosModule,
  ],
  controllers: [ AuthController ],
  providers: [ AuthService ],
  exports: [ AuthService ]
})
export class AuthModule {}
