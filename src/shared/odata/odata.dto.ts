import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class ODataQueryDto {
  @ApiProperty({ example: "$.id eq 1" })
  @IsNotEmpty()
  @IsString()
  filter: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  select?: string;
}
