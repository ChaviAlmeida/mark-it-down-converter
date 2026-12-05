import { parse } from 'csv-parse/sync';
import ExcelJS from 'exceljs';
import mammoth from 'mammoth';
import TurndownService from 'turndown';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

/** Extract selectable text locally. Scanned pages are explicitly marked; this is not OCR. */
export async function convertPdf(buffer: Buffer): Promise<string> {
  const task = getDocument({ data: new Uint8Array(buffer), useSystemFonts: true });
  const document = await task.promise;
  try {
    const pages: string[] = [];
    let hasText = false;
    for (let number = 1; number <= document.numPages; number++) {
      const page = await document.getPage(number);
      const { items } = await page.getTextContent();
      const lines: string[] = [];
      let line = '';
      let previousY: number | undefined;
      for (const item of items) {
        if (!('str' in item)) continue;
        const y = item.transform[5];
        if (previousY !== undefined && Math.abs(y - previousY) > 3 && line.trim()) {
          lines.push(line.trim());
          line = '';
        }
        if (item.str) line += item.str;
        if (item.hasEOL && line.trim()) {
          lines.push(line.trim());
          line = '';
        }
        previousY = y;
      }
      if (line.trim()) lines.push(line.trim());
      if (lines.length) hasText = true;
      pages.push(`## Página ${number}\n\n${lines.length ? lines.join('\n') : '[Página sin texto seleccionable; revisar el PDF original.]'}`);
      page.cleanup();
    }
    if (!hasText) return '';
    return pages.join('\n\n');
  } finally {
    await document.destroy();
  }
}

function tableMarkdown(rows: string[][], width: number): string {
  if (!rows.length || !width) return '';
  const line = (row: string[]) => `| ${Array.from({ length: width }, (_, index) =>
    (row[index] ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>'),
  ).join(' | ')} |`;
  return [line(rows[0]), line(Array(width).fill('---')), ...rows.slice(1).map(line)].join('\n');
}

export function convertDelimited(text: string, separator: string): string {
  const rows: string[][] = parse(text, { bom: true, delimiter: separator, relax_column_count: true, skip_empty_lines: true });
  return tableMarkdown(rows, rows.reduce((width, row) => Math.max(width, row.length), 0));
}

export async function convertOffice(buffer: Buffer, extension: string): Promise<string> {
  if (extension === '.docx') {
    const { value } = await mammoth.convertToHtml({ buffer }, {
      convertImage: mammoth.images.imgElement(async () => ({ src: '' })),
    });
    const markdown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' });
    markdown.addRule('images', { filter: 'img', replacement: () => '[Imagen: revisar el documento original]' });
    markdown.addRule('tables', {
      filter: 'table',
      replacement(_content, node) {
        const rows = Array.from((node as HTMLTableElement).rows).map((row) =>
          Array.from(row.cells).map((cell) => cell.textContent?.trim() ?? ''),
        );
        return `\n\n${tableMarkdown(rows, rows.reduce((width, row) => Math.max(width, row.length), 0))}\n\n`;
      },
    });
    return markdown.turndown(value);
  }

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(Uint8Array.from(buffer).buffer);
  return workbook.worksheets.map((sheet) => {
    const { actualColumnCount, rowCount, columnCount } = sheet;
    if (!actualColumnCount) return '';
    if (rowCount * columnCount > 100_000) {
      throw new Error('La hoja es demasiado extensa. Guarda una copia con las filas y columnas que necesites.');
    }
    const rows: string[][] = [];
    for (let i = 1; i <= rowCount; i++) {
      const row = sheet.getRow(i);
      rows.push(Array.from({ length: columnCount }, (_, index) => {
        const cell = row.getCell(index + 1);
        if (!cell.formula) return cell.text;
        const result = cell.result;
        if (result == null) return `[fórmula sin resultado guardado: ${cell.formula}]`;
        if (typeof result === 'number' || typeof result === 'boolean') return String(result);
        return cell.text;
      }));
    }
    return `## ${sheet.name}\n\n${tableMarkdown(rows, columnCount)}`;
  }).filter(Boolean).join('\n\n');
}
