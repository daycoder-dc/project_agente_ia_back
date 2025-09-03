import { RelacionMenusController } from "./relacion-menus.controller";
import { MenRelacionesEntity } from "./entity/men_relaciones.entity";
import { RelacionMenusService } from "./relacion-menus.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forFeature([ MenRelacionesEntity ])
  ],
  controllers: [ RelacionMenusController ],
  providers: [ RelacionMenusService ],
  exports: [ RelacionMenusService ]
})
export class RelacionMenusModules {}
