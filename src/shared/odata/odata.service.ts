import { BadRequestException, Injectable } from "@nestjs/common";
import { ObjectLiteral, SelectQueryBuilder } from "typeorm";
import { ODataToken } from "./odata.interface";
import { ODataQueryDto } from "./odata.dto";

@Injectable()
export class OdataService {
  private readonly allowedOps: Record<string, string> = {
    eq: '=',
    ne: '!=',
    gt: '>',
    lt: '<',
    ge: '>=',
    le: '<='
  };

  private parseValue(raw: string): string | number | boolean {
    if (/^\d+$/.test(raw)) {
      return Number(raw);
    }

    if (/^(true|false)$/i.test(raw)) {
      return Boolean(JSON.parse(raw));
    }

    return raw;
  }

  private createTokenFilter(filter: string): Array<ODataToken | string> {
    const parts = filter.match(/'[^']*'|"[^"]*"|\S+/g) || [];
    const tokens = new Array<ODataToken | string>();
    let i = 0;

    while (i < parts.length) {
      const part = parts[i]?.replace(/^['"]|['"]$/g, "");

      if (/^(and|or)$/i.test(part)) {
        tokens.push(part.toUpperCase());
        i++;
        continue;
      }

      const field = parts[i]?.replace(/^['"]|['"]$/g, "");
      const operator = parts[i + 1]?.replace(/^['"]|['"]$/g, "").toLowerCase();
      const value = parts[i + 2]?.replace(/^['"]|['"]$/g, "");

      if (!field || !operator || value === undefined) {
        throw new BadRequestException("ODATA_OPERATION_NOT_ALLOWED");
      }

      if (!this.allowedOps[operator]) {
        throw new BadRequestException("ODATA_OPERATION_NOT_ALLOWED");
      }

      if (!this.validateField(field)) {
        throw new BadRequestException("ODATA_OPERATION_NOT_ALLOWED");
      }

      tokens.push({
        field,
        operator: this.allowedOps[operator],
        value: this.parseValue(value)
      });

      i += 3;
    }

    return tokens;
  }

  private isODataToken(item: any): item is ODataToken {
    return (
      item != null &&
      typeof item == "object" &&
      "field" in item &&
      "operator" in item &&
      "value" in item
    );
  }

  private validateField(field: string) {
    return /^[$A-Za-z]+\.[A-Za-z0-9_]+$/.test(field);
  }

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
   * @param query QueryBuilder
   * @param odata odata object
   */
  public parseQuery<T extends ObjectLiteral>(query: SelectQueryBuilder<T>, dto: ODataQueryDto) {
    if (dto.filter) {
      const token = this.createTokenFilter(dto.filter);
      const alias = query.alias;

      let switchOperator = "AND";
      let paramCount = 1;

      for (const item of token) {
        if (this.isODataToken(item)) {
          const where = `${item.field.replace(/^\$/g, `${alias}`)} ${item.operator} :param${paramCount}`;
          const params = { [`param${paramCount}`]: item.value };

          if (switchOperator == "AND") {
            query.andWhere(where, params);
          } else {
            query.orWhere(where, params);
          }

          paramCount++;
        } else {
          switchOperator = item;
          continue;
        }
      }
    }

    return query;
  }
}
