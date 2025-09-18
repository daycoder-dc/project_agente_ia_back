import { EstadosUsuarioModule } from "./estados-usuario/estados-usuario.module";
import { SexoUsuarioModule } from "./sexo-usuario/sexo-usuairo.module";
import { UsrPersonasEntity } from "./entity/usr_personas.entity";
import { UsrUsuariosEntity } from "./entity/usr_usuarios.entity";
import { EmailsModule } from "src/shared/emails/emails.module";
import { UsuariosController } from "./usuarios.controller";
import { OdataModule } from "@shared/odata/odata.module";
import { ConfigsModule } from "@config/configs.module";
import { UsuariosService } from "./usuarios.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    EmailsModule,
    SexoUsuarioModule,
    EstadosUsuarioModule,
    TypeOrmModule.forFeature([
      UsrPersonasEntity,
      UsrUsuariosEntity
    ]),
    OdataModule,
    ConfigsModule,
  ],
  controllers: [ UsuariosController ],
  providers: [ UsuariosService ],
  exports: [ UsuariosService ]
})
export class UsuariosModule {}
