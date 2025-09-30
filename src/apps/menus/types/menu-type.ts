export type MenuType = {
  id: number;
  nombre: string;
  orden: number;
  visible: boolean;
  base: boolean;
  icon?: string;
  path?: string;
  permisos: {
    ver: boolean;
    crear: boolean;
    editar: boolean;
    eliminar: boolean;
  }
  submenu: MenuType[];
}
