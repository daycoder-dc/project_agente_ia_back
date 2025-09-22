import { MenRelacionesEntity } from "./entity/men_relaciones.entity";
import { TiposMenusModule } from "./tipos-menus/tipos-menus.module";
import { MenMenusEntity } from "./entity/men_menus.entity";
import { MenusController } from "./menus.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MenusService } from "./menus.service";
import { OdataModule } from "@shared/odata";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TiposMenusModule,
    TypeOrmModule.forFeature([
      MenMenusEntity,
      MenRelacionesEntity
    ]),
    OdataModule
  ],
  controllers: [ MenusController ],
  providers: [ MenusService ],
  exports: [ MenusService ]
})
export class MenMenusModule {}
