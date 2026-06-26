import Papa from 'papaparse';
import { read, utils } from 'xlsx';
import { XMLParser } from 'fast-xml-parser';

// CSV
export function parseCsv(input, options = {}) {
  return new Promise((resolve, reject) => {
    const config = {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      ...options,
      complete: (results) => {
        resolve({ rows: results.data, meta: results.meta });
      },
      error: (err) => reject(err),
    };
    if (input instanceof ArrayBuffer || input instanceof Uint8Array) {
      const decoder = new TextDecoder();
      const text = decoder.decode(input);
      Papa.parse(text, config);
    } else {
      Papa.parse(input, config);
    }
  });
}

// JSON
export function parseJson(text) {
  return Promise.resolve(JSON.parse(text));
}

// XML -> JSON
export function parseXml(text) {
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });
  const json = parser.parse(text);
  return Promise.resolve(json);
}

// Excel (xlsx)
export async function parseXlsx(arrayBufferOrText) {
  let workbook;
  if (arrayBufferOrText instanceof ArrayBuffer || arrayBufferOrText instanceof Uint8Array) {
    const ab = arrayBufferOrText instanceof Uint8Array ? arrayBufferOrText.buffer : arrayBufferOrText;
    workbook = read(ab, { type: 'array' });
  } else {
    workbook = read(arrayBufferOrText, { type: 'binary' });
  }
  const sheetNames = workbook.SheetNames;
  const sheets = {};
  sheetNames.forEach((name) => {
    const ws = workbook.Sheets[name];
    const rows = utils.sheet_to_json(ws, { defval: null });
    sheets[name] = rows;
  });
  return { sheetNames, sheets };
}
