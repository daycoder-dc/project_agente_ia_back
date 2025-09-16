import { EstadosUsuarioController } from "./estados-usuario.controller";
import { EstadosUsuarioService } from "./estados-usuario.service";
import { UsrEstadosEntity } from "./entity/usr_estados.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UsrEstadosEntity
    ])
  ],
  controllers: [ EstadosUsuarioController ],
  providers: [ EstadosUsuarioService ],
  exports: [ EstadosUsuarioService ]
})
export class EstadosUsuarioModule {}
