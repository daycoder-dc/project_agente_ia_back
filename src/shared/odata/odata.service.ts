import { BadRequestException, Injectable } from "@nestjs/common";
import type { ObjectLiteral, SelectQueryBuilder } from "typeorm";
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

  private sanitize(input?:string): string {
    if (!input) return "";

    return input
      // Quita comentarios estilos SQL
      .replace(/(--|#|\/\*.*\*\/)/g, "")
      // Quita comillas simples y dobles
      .replace(/['"]/g, "")
      // Quita punto y coma (intentos de terminar la query)
      .replace(/;/g, "")
      // Quita caracteres peligrosos de control
      .replace(/[\x00-\x1F\x7F]g/, "")
      .trim()
  }

  private createTokenFilter(filter: string): Array<TokenQuery | LogicalOperators> {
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

  private isTokenQuery(item: any): item is TokenQuery {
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

  private createTokenSelect(select: string): Array<string> {
    const parts = select
      .split(",")
      .map(it => it.trim())
      .map(it => it.replace(/("|'|--)/, ""))
      .filter(Boolean);

    const validFields = parts.filter(field => this.validateField(field));

    if (validFields.length !== parts.length) {
      throw new BadRequestException("Uno o más campos de $select no son válidos")
    }

    return validFields;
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
  public parseQuery<T extends ObjectLiteral>(query: SelectQueryBuilder<T>, odata: ODataQueryDto) {
    const token = this.createTokenFilter(odata.filter);
    const alias = query.alias;

    let switchOperator: LogicalOperators = "AND";
    let paramCount = 1;

    if (odata.select) {
      const tokenFields = this.createTokenSelect(odata.select);
      const fields = tokenFields.map(field => field.replace(/^\$/g, `${alias}`))

      query.select(fields);
    }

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

    return query;
  }
}

export interface TokenQuery {
  field: string;
  value: string | number | boolean;
  operator: string;
}

export type LogicalOperators = "AND" | "OR";
