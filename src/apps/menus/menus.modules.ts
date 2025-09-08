import { MenRelacionesEntity } from "./entity/men_relaciones.entity";
import { TiposMenusModule } from "./tipos-menus/tipos-menus.module";
import { MenMenusEntity } from "./entity/men_menus.entity";
import { MenusController } from "./menus.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { MenusService } from "./menus.service";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TiposMenusModule,
    TypeOrmModule.forFeature([
      MenMenusEntity,
      MenRelacionesEntity
    ])
  ],
  controllers: [ MenusController ],
  providers: [ MenusService ],
  exports: [ MenusService ]
})
export class MenMenusModule {}
