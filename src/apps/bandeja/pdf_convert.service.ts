import { execSync } from "node:child_process";
import { Injectable } from "@nestjs/common";
import { randomUUID } from "crypto";
import path from "node:path";
import fs from "node:fs";

@Injectable()
export class PdfConvertService {
  public convertToWord(buffer: Buffer) {
    const tempDir = "/temp";
    const id = randomUUID();
    const pdfPath = path.join(tempDir, `${id}.pdf`);
    const wordPath = path.join(tempDir, `${id}.docx`);

    fs.writeFileSync(pdfPath, buffer);

    const command = `unoconv --server=127.0.0.1 --port=2002 -f docx -o "${wordPath}" "${pdfPath}"`;
    execSync(command);

    const file = fs.readFileSync(wordPath);
    fs.unlinkSync(pdfPath);
    fs.unlinkSync(wordPath);

    return Buffer.from(file);
  }
}
