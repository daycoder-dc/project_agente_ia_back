import { BadRequestException, Injectable, InternalServerErrorException, UnauthorizedException } from "@nestjs/common";
import { RpPermisosEntity } from "@app/roles/entity/rp_permisos.entity";
import { MenRelacionesEntity } from "./entity/men_relaciones.entity";
import { ODataQueryDto, OdataService } from "@shared/odata";
import { MenMenusEntity } from "./entity/men_menus.entity";
import { ISessionUsuario } from "@app/auth/auth.service";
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

  async getMenusAccess(session: ISessionUsuario) {
    try {
      const menu_permisos = await this.getMenuPermisos(session);
      const relaciones = await this.getMenusRelaciones();
      const menus = await this.findAll();

      const menus_child = new Set(relaciones.map(it => it.hijo_menu_id));
      const menu_map = new Map<number, MenuType>();
      const menu_array = new Array<MenuType>();

      menus.forEach(menu => {
        const permiso = menu_permisos.find(item => item.menu_id == menu.id);

        if (permiso) {
          menu_map.set(menu.id, {
            id: menu.id,
            nombre: menu.nombre,
            orden: menu.orden,
            visible: menu.visible,
            base: menu.base,
            icon: menu.icono,
            path: menu.ruta,
            permisos: {
              ver: permiso.p_ver,
              crear: permiso.p_crear,
              editar: permiso.p_editar,
              eliminar: permiso.p_eliminar
            },
            submenu: []
          });
        }
      });

      relaciones.forEach(relacion => {
        const padre = menu_map.get(relacion.padre_menu_id);
        const hijo = menu_map.get(relacion.hijo_menu_id);

        if (padre && hijo) padre.submenu.push(hijo);
      });

      for (const item of menu_map.values()) {
        if (!menus_child.has(item.id)) {
          menu_array.push(item);
        }
      }

      return menu_array;
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al obtener el menu", {
        cause: error
      })
    }
  }

  async getMenuPermisos(session: ISessionUsuario) {
    const permisos = await this.dts.getRepository(RpPermisosEntity)
      .createQueryBuilder("permiso")
      .leftJoinAndSelect("permiso.rol", "rol")
      .leftJoinAndSelect("rol.persona", "persona")
      .leftJoinAndSelect("persona.usuario", "usuario")
      .select([
        "permiso.id", "permiso.menu_id", "permiso.p_ver", "permiso.p_crear",
        "permiso.p_editar", "permiso.p_eliminar", "permiso.visible"
      ])
      .where("usuario.id = :id", { id: session.data.id })
      .andWhere("permiso.eliminado = false")
      .andWhere("rol.eliminado = false and rol.habilitado = true")
      .getMany();

    const menus = await this.dts.getRepository(MenMenusEntity)
      .createQueryBuilder("menu")
      .where("menu.eliminado = false")
      .getMany();

    const relaciones = await this.dts.getRepository(MenRelacionesEntity)
      .createQueryBuilder("relacion")
      .select(["relacion.padre_menu_id", "relacion.hijo_menu_id"])
      .where("relacion.eliminado = false")
      .getMany();

    /** acceso especial para los admins sin roles y permisos */
    if (session.data.is_admin) {
      if (permisos.length == 0) {
        return menus.map(item => ({
          menu_id: item.id,
          visible: true,
          p_ver: true,
          p_crear: true,
          p_editar: true,
          p_eliminar: true
        }));
      }
    }

    const menu_base = menus.filter(item => item.base == true).map(item => ({
      menu_id: item.id,
      visible: true,
      p_ver: true,
      p_crear: true,
      p_editar: true,
      p_eliminar: true
    }));

    for (const item of permisos) {
      if (item.visible == true && (item.p_ver == true || item.p_editar == true || item.p_crear == true)) {
        menu_base.push({
          menu_id: item.menu_id,
          visible: item.visible,
          p_ver: item.p_ver,
          p_editar: item.p_editar,
          p_eliminar: item.p_eliminar,
          p_crear: item.p_crear
        });
      }
    }

    for (const item of permisos) {
      if (item.visible == null) {
        const child_menus = relaciones.filter(cm => cm.padre_menu_id == item.menu_id);

        if (menu_base.some(it2 => child_menus.some(it3 => it3.hijo_menu_id == it2.menu_id))) {
          menu_base.push({
            menu_id: item.menu_id,
            visible: item.visible,
            p_ver: item.p_ver,
            p_editar: item.p_editar,
            p_eliminar: item.p_eliminar,
            p_crear: item.p_crear
          });
        }
      }
    }
    
    return menu_base;
  }

  async getMenusRelaciones() {
    return await this.dts.getRepository(MenRelacionesEntity)
      .createQueryBuilder("relacion")
      .select(["relacion.padre_menu_id", "relacion.hijo_menu_id"])
      .where("relacion.eliminado = false")
      .getMany();
  }

  async verfy(path: string, session: ISessionUsuario) {
    // const menu = await this.findOne({ filter: `$.ruta eq ${path}` });

    // if (menu) {
    //   const permisos = await this.getMenuPermisos(session);

    //   for (const permiso of permisos) {
    //     if (permiso.menu_id == menu.id && permiso.visible == false) {
    //       throw new UnauthorizedException("RESOURCE_NOT_ACCESIBLE");
    //     }
    //   }
    // }
  }
}
