declare module "sql-parser" {
  export interface ParsedSql {
    [key: string]: unknown;
  }

  export function parse(sql: string): ParsedSql;
}
