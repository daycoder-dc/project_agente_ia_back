import { SexoUsuarioController } from "./sexo-usuairo.controller";
import { SexoUsuarioService } from "./sexo-usuario.service";
import { UsrSexoEntity } from "./entity/usr_sexo.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UsrSexoEntity
    ])
  ],
  controllers: [ SexoUsuarioController ],
  providers: [ SexoUsuarioService ],
  exports: [ SexoUsuarioService ]
})
export class SexoUsuarioModule {}
