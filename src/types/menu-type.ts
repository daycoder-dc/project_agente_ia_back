export type MenuType = {
  id: number;
  label: string;
  orden: number;
  icon?: string;
  path?: string;
  items?: MenuType[];
}
