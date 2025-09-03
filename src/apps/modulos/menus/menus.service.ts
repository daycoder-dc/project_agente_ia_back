import { RelacionMenusService } from "./relacion-menus/relacion-menus.service";
import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { MenMenusEntity } from "./entity/men_menus.entity";
import { CrearMenu } from "./dto/crear-menu";
import { DataSource } from "typeorm";

@Injectable()
export class MenusService {
  constructor (
    private readonly dts: DataSource,
    private readonly relacionesService: RelacionMenusService
  ) {}

  async getMenu() {
    try {
      const menus = await this.findAll();
      const relaciones = await this.relacionesService.findAll();
      const menuItems: MenuItemType[] = [];

      /** recorrer los menus principales */
      {
        menus.forEach(a => {
          if (a.tipo_id == 1 /** Tipo Menu */) {
            menuItems.push({
              id: a.id,
              label: a.nombre,
              orden: a.orden,
              icon: a.icono,
              path: a.ruta,
            });
          }
        });

        menuItems.sort((a, b) => a.orden - b.orden);
      }

      /** recorrer los hijos recursivamente */
      {
        const submenus = (padre_id: number) => {
          const hijos_id = relaciones.filter(a => a.padre_menu_id == padre_id);
          const menus_hijos = menus.filter(a => hijos_id.some(b => b.hijo_menu_id == a.id));
          const submenuItems: MenuItemType[] = [];

          menus_hijos.forEach(a => {
            submenuItems.push({
              id: a.id,
              label: a.nombre,
              icon: a.icono,
              orden: a.orden,
              path: a.ruta,
              items: submenus(a.id)
            })
          });

          submenuItems.sort((a, b) => a.orden - b.orden);

          return submenuItems;
        };

        menuItems.forEach(a => { a.items = submenus(a.id)  });
      }

      return menuItems;
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al obtener el menu", {
        cause: error
      })
    }
  }

  async findAll() {
    try {
      return await this.dts.getRepository(MenMenusEntity)
        .createQueryBuilder("men")
        .select([
          "men.id", "men.nombre", "men.modulo_id", "men.ruta", "men.icono",
          "men.orden", "men.tipo_id", "men.fecha_sistema"
        ])
        .where("men.eliminado = :eliminado", {
          eliminado: false
        })
        .getMany();
    } catch (error) {
      throw new InternalServerErrorException("Ocurrio un error al consultar los menus", {
        cause: error
      });
    }
  }

  async create(menu: CrearMenu) {
    return this.dts.transaction((transaction) => {
      try {
        return transaction.save(MenMenusEntity, {
          nombre: menu.nombre,
          modulo_id: menu.modulo_id,
          ruta: menu?.ruta,
          icono: menu?.icono,
          orden: menu.orden,
          tipo_id: menu.tipo_id
        });
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al insertar el menú", {
          cause: error
        });
      }
    });
  }
}

export type MenuItemType = {
  id: number;
  label: string;
  orden: number;
  icon?: string;
  path?: string;
  items?: MenuItemType[];
}
