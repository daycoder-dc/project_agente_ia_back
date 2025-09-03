import { RelacionMenusModules } from "./relacion-menus/relacion-menus.module";
import { TiposMenusModule } from "./tipos-menus/tipos-menus.module";
import { MenMenusEntity } from "./entity/men_menus.entity";
import { MenusController } from "./menus.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MenusService } from "./menus.service";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TiposMenusModule,
    RelacionMenusModules,
    TypeOrmModule.forFeature([ MenMenusEntity ])
  ],
  controllers: [ MenusController ],
  providers: [ MenusService ],
  exports: [ MenusService ]
})
export class MenMenusModule {}
