import { BadRequestException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { MenRelacionesEntity } from "./entity/men_relaciones.entity";
import { MenMenusEntity } from "./entity/men_menus.entity";
import { EditarMenuDto } from "./dto/editar-menu";
import { CrearMenuDto } from "./dto/crear-menu";
import { MenuType } from "./types/menu-type";
import { DataSource } from "typeorm";

@Injectable()
export class MenusService {
  constructor (
    private readonly dts: DataSource,
  ) {}

  async access(session:Record<string, any>) {
    try {
      const items = new Array<MenuType>();
      const menus = await this.findAll();
      const relaciones = await this.dts.getRepository(MenRelacionesEntity)
      .findBy({ eliminado: false });

      const map = new Map<number, MenuType>(menus.map(it => [it.id, {
        id: it.id,
        label: it.nombre,
        orden: it.orden,
        visible: it.visible,
        base: it.base,
        icon: it.icono,
        path: it.ruta,
        items: []
      }]));

      for (const { padre_menu_id, hijo_menu_id } of relaciones) {
        const padre = map.get(padre_menu_id);
        const hijo = map.get(hijo_menu_id);

        if (padre && hijo) {
          padre.items?.push(hijo);
        }
      }

      const hijos = new Set(relaciones.map(it => it.hijo_menu_id));

      for (const item of map.values()) {
        if (!hijos.has(item.id)) {
          items.push(item);
        }
      }

      return items;
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al obtener el menu", {
        cause: error
      })
    }
  }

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

  async findOne(id: number) {
    try {
      return await this.dts.getRepository(MenMenusEntity)
        .findOneBy({
          eliminado: false,
          id: id
        })
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al consultar los menus", {
        cause: error
      });
    }
  }

  async create(menu: CrearMenuDto[]) {
    return this.dts.transaction(async (transaction) => {
      const dt_res:Record<string, any>[] = [];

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
}
