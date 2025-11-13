import { BadRequestException, HttpException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { RpPermisosEntity } from "./entity/rp_permisos.entity";
import { OdataService } from "@shared/odata/odata.service";
import { RpRolesEntity } from "./entity/rp_roles.entity";
import { ISessionUsuario } from "@app/auth/auth.service";
import { EditarRolDto } from "./dto/editar.rol";
import { ODataQueryDto } from "@shared/odata";
import { CrearRolDto } from "./dto/crear-rol";
import { DataSource } from "typeorm";

@Injectable()
export class RolesService {
  constructor(
    private readonly dts: DataSource,
    private readonly odataService: OdataService,
  ) { }

  async findAll() {
    try {
      return await this.dts.getRepository(RpRolesEntity)
        .createQueryBuilder("r")
        .where("r.eliminado = false")
        .orderBy("r.id")
        .getMany()
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al consultar los roles", {
        cause: error
      });
    }
  }

  async findOne(odata: ODataQueryDto) {
    try {
      const query = this.dts.getRepository(RpRolesEntity)
        .createQueryBuilder("rol")
        .leftJoinAndSelect("rol.permisos", "permisos")
        .where("rol.eliminado = false")
        .andWhere("permisos.eliminado = false");

      return this.odataService.parseQuery(query, odata).getOne();
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al consultar el rol", {
        cause: error
      });
    }
  }

  async create(rol: CrearRolDto, session: ISessionUsuario) {
    try {
      const roles = await this.dts.getRepository(RpRolesEntity)
        .find({ where: { eliminado: false } })
  
      if (roles.some(it => (new RegExp(`^${rol.nombre.toLowerCase()}$`, "gi")).test(it.nombre))) {
        throw new BadRequestException("Ya existe otro rol con el mismo nombre");
      }

      await this.dts.transaction(async (transation) => {
        const rol_n = await transation.save(RpRolesEntity, {
          nombre: rol.nombre,
          descripcion: rol.descripcion,
          es_admin: rol.es_admin,
          creado_por: session.data.id
        });

        for (const permiso of rol.permisos) {
          await transation.save(RpPermisosEntity, {
            rol_id: rol_n.id,
            menu_id: permiso.menu_id,
            visible: permiso?.visible,
            p_ver: permiso.p_ver,
            p_crear: permiso.p_crear,
            p_editar: permiso.p_editar,
            p_eliminar: permiso.p_eliminar
          });
        }
      });

    } catch (error) {
      if (error instanceof HttpException) {
        throw new HttpException(error.message, error.getStatus(), { cause: error.cause });
      }

      throw new InternalServerErrorException("Error al guardar el rol", { cause: error });
    }
  }

  async update(rol: EditarRolDto, id: number, session: ISessionUsuario) {
    try {
      const rol_existe = await this.dts.getRepository(RpRolesEntity)
        .existsBy({ eliminado: false, id: id });
  
      if (rol_existe == false) {
        throw new BadRequestException(`No existe un rol con el ID: ${id}`);
      }

      const roles = await this.dts.getRepository(RpRolesEntity)
        .find({ where: { eliminado: false } })
  
      if (roles.some(it => (new RegExp(`^${rol.nombre?.toLowerCase()}$`, "gi")).test(it.nombre) && it.id != id) ) {
        throw new BadRequestException("Ya existe otro rol con el mismo nombre");
      }

      await this.dts.transaction(async (transaction) => {
        const fecha = new Date();

        const dt_rol = {
          nombre: rol.nombre,
          descripcion: rol.descripcion,
          es_admin: rol.es_admin,
          habilitado: rol.habilitado,
          eliminado: rol.eliminado,
          editado_por: session.data.id,
          fecha_editado: fecha.toISOString()
        };

        if (Object.values(dt_rol).some(it => it != undefined)) {
          await transaction.update(RpRolesEntity, { id: id }, dt_rol);
        }

        if (rol.permisos) {
          for (const permiso of rol.permisos) {
            if (permiso.id > 0) {
              const dt_permiso = {
                menu_id: permiso?.menu_id,
                visible: permiso?.visible,
                p_ver: permiso?.p_ver,
                p_crear: permiso?.p_crear,
                p_editar: permiso?.p_editar,
                p_eliminar: permiso?.p_eliminar
              };

              if (Object.values(dt_permiso).some(it => it != undefined)) {
                await transaction.update(RpPermisosEntity, { id: permiso.id }, dt_permiso);
              }
            } 
            else {
              const dt_permiso = {
                menu_id: permiso?.menu_id,
                visible: permiso?.visible,
                p_ver: permiso?.p_ver,
                p_crear: permiso?.p_crear,
                p_editar: permiso?.p_editar,
                p_eliminar: permiso?.p_eliminar
              };

              if (dt_permiso?.menu_id != undefined) {
                await transaction.save(RpPermisosEntity, { rol_id: id, ...dt_permiso });
              } 
              else {
                throw new BadRequestException(`Datos del permiso incompleto`);
              }
            }
          }
        }
      });
    } 
    catch (error) {
      if (error instanceof HttpException) {
        throw new HttpException(error.message, error.getStatus(), { cause: error.cause });
      }

      throw new InternalServerErrorException("Ocurrio un error al actualizar el rol", {
        cause: error
      });
    }
  }
}
