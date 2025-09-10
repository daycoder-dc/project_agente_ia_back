import { EstadosUsuarioModule } from "./estados-usuario/estados-usuario.module";
import { SexoUsuarioModule } from "./sexo-usuario/sexo-usuairo.module";
import { UsrPersonasEntity } from "./entity/usr_personas.entity";
import { UsrUsuariosEntity } from "./entity/usr_usuarios.entity";
import { UsuariosController } from "./usuarios.controller";
import { UsuariosService } from "./usuarios.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    SexoUsuarioModule,
    EstadosUsuarioModule,
    TypeOrmModule.forFeature([
      UsrPersonasEntity,
      UsrUsuariosEntity
    ]),
  ],
  controllers: [ UsuariosController ],
  providers: [ UsuariosService ],
  exports: [ UsuariosService ]
})
export class UsuariosModule {}
