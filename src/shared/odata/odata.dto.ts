import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class ODataQueryDto {
  @ApiProperty({ example: "$.id eq 1" })
  @IsNotEmpty()
  @IsString()
  filter: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  select?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  expand?: string;
}
