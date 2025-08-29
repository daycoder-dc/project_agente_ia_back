import { ModEmpresasEntity } from "./entity/mod_empresas.entity";
import { ModModulosEntity } from "./entity/mod_modulos.entity";
import { MenMenusModule } from "./menus/menus.modules";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    MenMenusModule,
    TypeOrmModule.forFeature([
      ModModulosEntity,
      ModEmpresasEntity
    ])
  ]
})
export class ModulosModule {}
