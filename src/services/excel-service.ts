import { Injectable } from "@nestjs/common";
import exceljs, { Border, Font } from "exceljs";

@Injectable()
export class ExcelService {
  public async create(option: ExcelOPtions) {
    const wb = new exceljs.Workbook();

    const defaultBorder: Border = {
      color: { argb: "FF000000" },
      style: "thin"
    }

    wb.creator = "ISES";
    wb.created = new Date();

    option.sheets.forEach(sheet => {
      const sh = wb.addWorksheet(sheet.name);

      /** title */
      {
        sh.mergeCells("B1:K1");
        sh.getRow(1).height = 66;

        const celd = sh.getCell("B1");

        celd.value = sheet.table.title;
        celd.style = {
          alignment: {
            horizontal: "center",
            vertical: "middle"
          },
          font: {
            name: "Arial",
            size: 20,
            bold: true,
            color: { argb: "FF000000" }
          },
          border: {
            right: defaultBorder,
            left: defaultBorder
          }
        }
      }

      /** columns */
      {
        const defaultFont: Partial<Font> = {
          name: "Arial",
          size: 12,
          bold: true,
          color: { argb: "FFFFFFFF" }
        }

        sheet.table.columns.forEach((column, i) => {
          const index = i + 2;
          const celd = sh.getRow(2).getCell(index);

          celd.value = column.name;
          celd.style = {
            alignment: {
              horizontal: "center",
              vertical: "middle"
            },
            font: defaultFont,
            fill: {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: "7fd6cc" }
            },
            border: {
              top: defaultBorder,
              bottom: defaultBorder,
              right: defaultBorder,
              left: defaultBorder
            }
          }

          sh.getColumn(index).width = column.width;
        });
      }

      /** rows */
      {
        sheet.table.rows.forEach((row, a) => {
          const rw = sh.getRow(3 + a);

          for (let b = 0; b < sheet.table.columns.length; b++) {
            rw.getCell(2 + b).value = row.at(b);
          }
        });
      }
    });

    return {
      name: `${option.name}.xlsx`,
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      buffer: await wb.xlsx.writeBuffer()
    }
  }
}

export interface ExcelOPtions {
  name: string;
  sheets: {
    name: string;
    table: {
      title: string;
      columns: { name: string, width: number }[],
      rows: any[][]
    }
  }[]
}
