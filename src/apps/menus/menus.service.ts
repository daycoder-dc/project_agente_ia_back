import { RelacionMenusService } from "./relacion-menus/relacion-menus.service";
import { BadRequestException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { MenMenusEntity } from "./entity/men_menus.entity";
import { EditarMenuDto } from "./dto/editar-menu";
import { CrearMenuDto } from "./dto/crear-menu";
import { MenuType } from "@type/menu-type";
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
      const menuItems: MenuType[] = [];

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
          const submenuItems: MenuType[] = [];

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

  async create(menu: CrearMenuDto) {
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
        return transaction.update(MenMenusEntity, {
          id: id
        }, {
          nombre: menu.nombre,
          modulo_id: menu.modulo_id,
          ruta: menu.ruta,
          icono: menu.icono,
          orden: menu.orden,
          tipo_id: menu.tipo_id,
          eliminado: menu.eliminado
        });
      } catch (error) {
        throw new InternalServerErrorException("Ocurrio un error al editar el menú");
      }
    });
  }
}
