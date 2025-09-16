import { BadRequestException, ForbiddenException,
  Injectable, InternalServerErrorException } from "@nestjs/common";
import { RpPermisosEntity } from "./entity/rp_permisos.entity";
import { RpRolesEntity } from "./entity/rp_roles.entity";
import { EditarRolDto } from "./dto/editar.rol";
import { CrearRolDto } from "./dto/crear-rol";
import { DataSource } from "typeorm";

@Injectable()
export class RolesService {
  constructor (private readonly dts: DataSource) {}

  async findAll() {
    try {
      return await this.dts.getRepository(RpRolesEntity)
        .createQueryBuilder("r")
        .where("r.eliminado = :eliminado", {
          eliminado: false
        })
        .orderBy("r.id")
        .getMany()
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al consultar los roles", {
        cause: error
      });
    }
  }

  async findOne(id: number) {
    try {
      return await this.dts.getRepository(RpRolesEntity)
        .createQueryBuilder("r")
        .leftJoinAndSelect("r.permisos", "p", "p.eliminado = :eliminado", {
          eliminado: false
        })
        .where("r.eliminado = :eliminado and r.id = :id", {
          eliminado: false,
          id: id
        })
        .getOne();
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al consultar el rol", {
        cause: error
      });
    }
  }

  async create(rol: CrearRolDto, session: Record<string, any>) {
    const nombre_rol_existe = async () => {
      try {
        return await this.dts.getRepository(RpRolesEntity)
          .existsBy({
            eliminado: false,
            nombre: rol.nombre
          })
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al consultar el rol", {
          cause: error
        });
      }
    }

    if (await nombre_rol_existe()) {
      throw new ForbiddenException("Ya existe un rol con este nombre");
    }

    return this.dts.transaction(async (transation) => {
      try {
        const result: Record<string, any> = {id: 0, ...rol};

        const rol_n = await transation.save(RpRolesEntity, {
          nombre: rol.nombre,
          descripcion: rol.descripcion,
          es_admin: rol.es_admin,
          creado_por: session.usuario.id
        });

        result.id = rol_n.id;

        for (const [index, permiso] of rol.permisos.entries()) {
          const permiso_n = await transation.save(RpPermisosEntity, {
            rol_id: rol_n.id,
            menu_id: permiso.menu_id,
            p_ver: permiso.p_ver,
            p_crear: permiso.p_crear,
            p_editar: permiso.p_editar,
            p_eliminar: permiso.p_eliminar
          });

          result.permisos[index] = {
            id: permiso_n.id, ...permiso
          };
        }

        return result;
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al guardar el rol", {
          cause: error
        });
      }
    });
  }

  async update(rol:EditarRolDto, id: number, session: Record<string, any>) {
    const rol_existe = async () => {
      try {
        return await this.dts.getRepository(RpRolesEntity)
          .existsBy({
            eliminado: false,
            id: id
          });
      } catch (error) {
        throw new InternalServerErrorException(`Ocurrio un error al consultar el rol ${rol.nombre}`,{
          cause: error
        });
      }
    }

    if (!await rol_existe()) {
      throw new BadRequestException(`No existe un rol con el ID: ${id}`);
    }

    await this.dts.transaction(async (transaction) => {
      try {
        const fecha = new Date();

        const dt_rol = {
          nombre: rol.nombre,
          descripcion: rol.descripcion,
          es_admin: rol.es_admin,
          habilitado: rol.habilitado,
          eliminado: rol.eliminado,
          editado_por: session.usuario.id,
          fecha_editado: fecha.toISOString()
        };

        if (Object.values(dt_rol).some(it => it != undefined)) {
          await transaction.update(RpRolesEntity, {
            id: id
          }, dt_rol);
        }

        if (rol.permisos) {
          for (const permiso of rol.permisos) {
            if (permiso.id > 0) {
              const dt_permiso = {
                menu_id: permiso?.menu_id,
                p_ver: permiso?.p_ver,
                p_crear: permiso?.p_crear,
                p_editar: permiso?.p_editar,
                p_eliminar: permiso?.p_eliminar
              };

              if (Object.values(dt_permiso).some(it => it != undefined)) {
                await transaction.update(RpPermisosEntity, { id: permiso.id }, dt_permiso);
              }
            } else {
              const dt_permiso = {
                menu_id: permiso?.menu_id,
                p_ver: permiso?.p_ver,
                p_crear: permiso?.p_crear,
                p_editar: permiso?.p_editar,
                p_eliminar: permiso?.p_eliminar
              };
              if (dt_permiso?.menu_id != undefined) {
                await transaction.save(RpPermisosEntity, { rol_id: id, ...dt_permiso });
              } else {
                throw new BadRequestException(`Datos del permiso incompleto`);
              }
            }
          }
        }
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al actualizar el rol", {
          cause: error
        });
      }
    });

    return await this.findOne(id);
  }
}
