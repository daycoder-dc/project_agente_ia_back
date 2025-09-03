import { IsIn, IsInt, IsNotEmpty } from "class-validator";

export class CrearRelacionMenu {
  @IsNotEmpty()
  @IsInt()
  padre_menu_id: number;

  @IsNotEmpty()
  @IsInt()
  hijo_menu_id: number;
}
