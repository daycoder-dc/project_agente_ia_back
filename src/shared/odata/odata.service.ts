import type { SelectQueryBuilder } from "typeorm";
import { Injectable } from "@nestjs/common";

@Injectable()
export class OdataService {

  /**
   * Filtra resultados con operadores lógicos o de comparación.
   * #### Operadores soportados:
   * - eq → Igual a
   * - ne → Distinto de
   * - gt → Mayor que
   * - lt → Menor que
   * - ge → Mayor o igual que
   * - le → Menor o igual que
   * - and → Y lógico
   * - or → O lógico
   * - not → Negación
   * @param query QueryBuilder
   * @param filter filtro odata
   */
  public parseQuery(query: SelectQueryBuilder<any>, filter: string) {
    const alias = query.alias;
    let parse_filter = filter
      .replace(/\beq\b/gi, "=")
      .replace(/\bne\b/gi, "!=")
      .replace(/\bgt\b/gi, ">")
      .replace(/\blt\b/gi, "<")
      .replace(/\bge\b/gi, ">=")
      .replace(/\ble\b/gi, "<=")
      .replace(/\band\b/gi, "AND")
      .replace(/\bor\b/gi, "OR")
      .replace(/\bnot\b/gi, "NOT")
      .replace(/\$/g, `${alias}`);

    console.log(parse_filter);

    query.andWhere(parse_filter);

    return query;
  }
}
