import { RpPermisosEntity } from "./entity/rp_permisos.entity";
import { RpRolesEntity } from "./entity/rp_roles.entity";
import { RolesController } from "./roles.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RolesService } from "./roles.service";
import { Module } from "@nestjs/common";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RpRolesEntity,
      RpPermisosEntity,
    ])
  ],
  controllers: [ RolesController ],
  providers: [ RolesService ],
  exports: [ RolesService ]
})
export class RolesModule {}
