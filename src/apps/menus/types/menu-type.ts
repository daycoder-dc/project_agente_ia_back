export type MenuType = {
  id: number;
  label: string;
  orden: number;
  visible: boolean;
  base: boolean;
  icon?: string;
  path?: string;
  items?: MenuType[];
}
