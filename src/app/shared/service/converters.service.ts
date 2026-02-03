import { Injectable } from '@angular/core';
import * as csvtojson from 'csvtojson';

interface ParsedCsvItem {
  [key: string]: string | number | boolean;
}
@Injectable({
  providedIn: 'root'
})

export class ConvertersService {

  constructor() { }
  async convertCsvToJson(csv: string): Promise<any[]> {
    try {
      const data = await csvtojson({ noheader: true, output: "csv" }).fromString(csv) as string[][];
      const headers = data.shift();
      const parsedData = await data.map(row => {
        const parsedRow: ParsedCsvItem = {};
        row.forEach(async (value, index) => {
          parsedRow[headers[index]] = await this.parseValue(value);
        });
        return parsedRow;
      });

      return parsedData;
    } catch (error) {
      throw error;
    }
  }

  private parseValue(value: string): string | number | boolean {
    value = value.replace(/"/g, '');
    if (/^-?\d*\.?\d+$/.test(value)) {
      if (value.includes('.')) {
        return parseFloat(value);
      } else {
        return parseInt(value, 10);
      }
    } else if (value.toLowerCase() === 'true') {
      return true;
    } else if (value.toLowerCase() === 'false') {
      return false;
    } else if (value.toLowerCase() === 'null') {
      return null;
    } else {
      return value;
    }
  }
}
