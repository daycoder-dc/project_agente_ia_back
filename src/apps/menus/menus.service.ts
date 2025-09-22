import { BadRequestException, Injectable, InternalServerErrorException, UnauthorizedException } from "@nestjs/common";
import { RpPermisosEntity } from "@app/roles/entity/rp_permisos.entity";
import { MenRelacionesEntity } from "./entity/men_relaciones.entity";
import { ODataQueryDto, OdataService } from "@shared/odata";
import { MenMenusEntity } from "./entity/men_menus.entity";
import { EditarMenuDto } from "./dto/editar-menu";
import { CrearMenuDto } from "./dto/crear-menu";
import { MenuType } from "./types/menu-type";
import { DataSource } from "typeorm";

@Injectable()
export class MenusService {
  constructor(
    private readonly dts: DataSource,
    private readonly odataService: OdataService
  ) { }

  // Métodos para las rutas publicas -----------------------------------

  async findAll() {
    try {
      return await this.dts.getRepository(MenMenusEntity)
        .find({
          where: { eliminado: false },
          order: { id: "ASC" }
        });
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al consultar los menus", {
        cause: error
      });
    }
  }

  async findOne(odata: ODataQueryDto) {
    try {
      const query = await this.dts.getRepository(MenMenusEntity)
        .createQueryBuilder("menu")
        .where("menu.eliminado = false")

      return this.odataService.parseQuery(query, odata).getOne();
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al consultar los menus", {
        cause: error
      });
    }
  }

  async create(menu: CrearMenuDto[]) {
    return this.dts.transaction(async (transaction) => {
      const dt_res: Record<string, any>[] = [];

      try {
        const recursive_menu = async (items: CrearMenuDto[], res_items: Record<string, any>[], padre_id?: number) => {
          for (const item of items) {
            const item_n = await transaction.save(MenMenusEntity, {
              nombre: item.nombre,
              ruta: item.ruta,
              icono: item.icono,
              orden: item.orden,
              tipo_id: item.tipo_id,
              visible: item.visible,
              base: item.base
            });

            const res_item = { ...item_n, items: [] };
            res_items.push(res_item);

            if (padre_id) {
              await transaction.save(MenRelacionesEntity, {
                padre_menu_id: padre_id,
                hijo_menu_id: item_n.id
              });
            }

            if (item.submenus && item.submenus.length > 0) {
              await recursive_menu(item.submenus, res_item.items, item_n.id);
            }
          }
        }

        await recursive_menu(menu, dt_res);
        return dt_res;
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al insertar el menú", {
          cause: error
        });
      }
    });
  }

  async update(menu: EditarMenuDto, id: number) {
    const menu_existe = async () => {
      try {
        return await this.dts.getRepository(MenMenusEntity)
          .existsBy({
            eliminado: false,
            id: id
          });
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al consultar el menú")
      }
    }

    if (!await menu_existe()) {
      throw new BadRequestException("El menú no existe");
    }

    return this.dts.transaction(async (transaction) => {
      try {
        const dt_menu = {
          nombre: menu?.nombre,
          ruta: menu?.ruta,
          icono: menu?.icono,
          orden: menu?.orden,
          tipo_id: menu?.tipo_id,
          visible: menu?.visible,
          base: menu?.base,
          eliminado: menu?.eliminado
        };

        if (Object.values(dt_menu).some(it => it != undefined)) {
          await transaction.update(MenMenusEntity, {
            id: id
          }, dt_menu);
        }

        return {
          message: "¡Menú editado exitosamente!"
        }
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al editar el menú");
      }
    });
  }

  // Método paras las rutas privadas ---------------------------------

  async getMenusAccess(session: Record<string, any>) {
    try {
      const array_menu = new Array<MenuType>();
      const map_menu = new Map<number, MenuType>();
      const menus = await this.findAll();
      const relaciones = await this.getMenusRelaciones();
      const permisos_usuario = await this.getMenuPermisos(session.usuario.id);
      const hijos = new Set(relaciones.map(it => it.hijo_menu_id));

      for (const menu of menus) {
        map_menu.set(menu.id, {
          id: menu.id,
          nombre: menu.nombre,
          orden: menu.orden,
          visible: menu.visible,
          base: menu.base,
          icon: menu.icono,
          path: menu.ruta,
          permisos: {
            ver: false,
            crear: false,
            editar: false,
            eliminar: false
          },
          submenu: []
        });
      }

      for (const permiso of permisos_usuario) {
        const item = map_menu.get(permiso.menu_id);

        if (item) {
          if (permiso.visible == false) {
            map_menu.delete(permiso.menu_id);
          } else {
            item.permisos = {
              ver: permiso.p_ver,
              crear: permiso.p_crear,
              editar: permiso.p_editar,
              eliminar: permiso.p_eliminar
            }
          }
        }
      }

      for (const { padre_menu_id, hijo_menu_id } of relaciones) {
        const padre = map_menu.get(padre_menu_id);
        const hijo = map_menu.get(hijo_menu_id);

        if (padre && hijo) padre.submenu.push(hijo);
      }

      for (const item of map_menu.values()) {
        if (!hijos.has(item.id)) {
          array_menu.push(item);
        }
      }

      return array_menu;
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException("Ocurrio un error al obtener el menu", {
        cause: error
      })
    }
  }

  async getMenuPermisos(usuario_id: number) {
    return await this.dts.getRepository(RpPermisosEntity)
      .createQueryBuilder("permiso")
      .leftJoinAndSelect("permiso.rol", "rol")
      .leftJoinAndSelect("rol.persona", "persona")
      .leftJoinAndSelect("persona.usuario", "usuario")
      .select([
        "permiso.id", "permiso.menu_id", "permiso.p_ver", "permiso.p_crear",
        "permiso.p_editar", "permiso.p_eliminar", "permiso.visible"
      ])
      .where("usuario.id = :id", { id: usuario_id })
      .andWhere("permiso.eliminado = false")
      .andWhere("rol.eliminado = false and rol.habilitado = true")
      .getMany();
  }

  async getMenusRelaciones() {
    return await this.dts.getRepository(MenRelacionesEntity)
      .createQueryBuilder("relacion")
      .select(["relacion.padre_menu_id", "relacion.hijo_menu_id"])
      .where("relacion.eliminado = false")
      .getMany();
  }

  async verfy(path: string, session: Record<string, any>) {
    const menu = await this.findOne({ filter: `$.ruta eq ${path}` });

    if (menu) {
      const permisos = await this.getMenuPermisos(session.usuario.id);

      for (const permiso of permisos) {
        if (permiso.menu_id == menu.id && permiso.visible == false) {
          throw new UnauthorizedException("RESOURCE_NOT_ACCESIBLE");
        }
      }
    }
  }
}
