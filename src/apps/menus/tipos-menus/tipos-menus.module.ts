import { TiposMenusController } from "./tipos-menus.controller";
import { MenTiposEntity } from "./entity/men_tipos.entity";
import { TiposMenusService } from "./tipos-menus.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forFeature([ MenTiposEntity ])
  ],
  controllers: [ TiposMenusController ],
  providers: [ TiposMenusService ],
  exports: [ TiposMenusService ]
})
export class TiposMenusModule {}
