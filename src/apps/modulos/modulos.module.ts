import { ModEmpresasEntity } from "./entity/mod_empresas.entity";
import { ModModulosEntity } from "./entity/mod_modulos.entity";
import { ModulosController } from "./modulos.controller";
import { ModulosService } from "./modulos.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ModModulosEntity,
      ModEmpresasEntity
    ])
  ],
  controllers: [ ModulosController ],
  providers: [ ModulosService ],
  exports: [ ModulosService ]
})
export class ModulosModule {}
