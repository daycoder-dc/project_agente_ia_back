import { IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class ODataQueryDto {
  @ApiProperty({ type: "string", required: false })
  @IsOptional()
  @IsString()
  filter: string;
}
