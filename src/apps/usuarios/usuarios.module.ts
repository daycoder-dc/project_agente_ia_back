import { UsrDetallesEntity } from "./entity/usr_detalles.entity";
import { UsrUsuariosEntity } from "./entity/usr_usuarios.entity";
import { UsrEmpresasEntity } from "./entity/usr_empresas.entity";
import { UsrEstadosEntity } from "./entity/usr_estados.entity";
import { UsuariosController } from "./usuarios.controller";
import { UsuariosService } from "./usuarios.service";
import { AuthModule } from "./auth/auth.module";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UsrEstadosEntity,
      UsrUsuariosEntity,
      UsrDetallesEntity,
      UsrEmpresasEntity,
    ]),
    AuthModule
  ],
  controllers: [ UsuariosController ],
  providers: [ UsuariosService ],
  exports: [ UsuariosService ]
})
export class UsuariosModule {}
