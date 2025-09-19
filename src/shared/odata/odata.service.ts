import { BadRequestException, Injectable } from "@nestjs/common";
import type { SelectQueryBuilder } from "typeorm";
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

  private createTokenFilter(filter:string): Array<TokenQuery | LogicalOperators> {
    const parts = filter.split(/\s+/);
    const tokens = new Array<TokenQuery | LogicalOperators>;
    let i = 0;

    while (i < parts.length) {
      const part = parts[i]?.replace(/('|--)/g, "");

      if (/(and|or)/gi.test(part)) {
        tokens.push(part.toUpperCase() as LogicalOperators);
        i++;
        continue;
      }

      const field = parts[i]?.replace(/('|--)/g, "");
      const operator = parts[i + 1]?.replace(/('|--)/g, "").toLowerCase();
      const value = parts[i + 2];

      if (!field || !operator || value === undefined) {
        throw new BadRequestException("Filtro incompleto o malformado");
      }

      if (!this.allowedOps[operator]) {
        throw new BadRequestException("Operador no válido");
      }

      if (!this.validateField(field)) {
        throw new BadRequestException("Formato de campo no válido");
      }

      tokens.push({
        field: field,
        operator: this.allowedOps[operator],
        value: this.parseValue(value)
      });

      i += 3;
    }

    return tokens;
  }

  private isTokenQuery(item:any): item is TokenQuery {
    return (
      item != null &&
      typeof item == "object" &&
      "field" in item &&
      "operator" in item &&
      "value" in item
    );
  }

  private validateField(field:string) {
    return /^[$A-Za-z]+\.[A-Za-z0-9_]+$/.test(field);
  }

  private createTokenSelect(select:string): Array<string> {
    const parts = select
      .replace(/\s+/, "")
      .split(",")
      .map(it => it.replace(/('|--)/, ""));

    console.log(parts);


    return [];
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
  public parseQuery(query: SelectQueryBuilder<any>, odata: ODataQueryDto) {
    const token = this.createTokenFilter(odata.filter);
    const alias = query.alias;

    let switchOperator: LogicalOperators = "AND";
    let paramCount = 1;

    for (const item of token) {
      if (this.isTokenQuery(item)) {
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

    if (odata.select) {
      const tokenFields = this.createTokenSelect(odata.select);
    }

    return query;
  }
}

export interface TokenQuery {
  field: string;
  value: string | number | boolean;
  operator: string;
}

export type LogicalOperators = "AND" | "OR";
