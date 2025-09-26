import { Injectable } from '@nestjs/common';
import { google } from 'googleapis';
import path from 'node:path';

@Injectable()
export class GoogleSheetsService {
  private auth;
  private sheets;

  constructor() {
    const keyFile = path.join(process.cwd(), 'credentials.json');

    this.auth = new google.auth.GoogleAuth({
      keyFile,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    this.sheets = google.sheets({ version: 'v4', auth: this.auth });
  }

  async getSheetData(sheetId: string, range: string) {
    const response = await this.sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range,
    });

    const rows = response.data.values || [];

    if (rows.length <= 1) {
      throw new Error('Todos los temas han sido publicados');
    }

    let emptyCount = 0;

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];

      const isEmptyRow =
        !row || row.every((cell) => !cell || cell.trim() === '');
      if (isEmptyRow) {
        emptyCount++;
        if (emptyCount >= 2) {
          throw new Error('Todos los temas han sido publicados');
        }
        continue;
      } else {
        emptyCount = 0;
      }

      const topic = row[0] || 'Sin tema';
      const subtopic = row[1] ? row[1].split('|').map((s) => s.trim()) : [];
      const categories = row[2]
        ? row[2].split('|').map((s) => s.trim())
        : ['Sin categoría'];
      const categoriesDescription = row[3]
        ? row[3].split('|').map((s) => s.trim())
        : [];
      const tags = row[4] ? row[4].split('|').map((s) => s.trim()) : [];
      const tagsDescription = row[5]
        ? row[5].split('|').map((s) => s.trim())
        : [];
      const images = row[6] ? row[6].split('|').map((s) => s.trim()) : [];
      const alternative_text = row[7]
        ? row[7].split('|').map((s) => s.trim())
        : [];
      const title_image = row[8] ? row[8].split('|').map((s) => s.trim()) : [];
      const image_description = row[9]
        ? row[9].split('|').map((s) => s.trim())
        : [];
      const status = row[10] ? row[10].toLowerCase() : 'pending';

      if (status === 'pending' || status === '') {
        return {
          rowNumber: i + 1,
          topic,
          subtopic,
          categories,
          categoriesDescription,
          tags,
          tagsDescription,
          images,
          alternative_text,
          title_image,
          image_description,
          status,
        };
      }
    }

    throw new Error('Todos los temas han sido publicados');
  }

  async getBacklinksData(sheetId: string, range: string) {
    try {
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: sheetId,
        range,
      });

      const rows = response.data.values || [];

      if (rows.length <= 1) {
        return [];
      }

      const backlinks = rows.slice(1).map((row) => {
        return {
          description: row[0]?.trim() || 'Sin desTibiacripción',
          link: row[1]?.trim() || '',
        };
      });

      return backlinks;
    } catch (error) {
      console.log('Error al obtener backlinks =>', error);
      return [];
    }
  }

  async markAsDone(sheetId: string, rowNumber: number) {
    await this.sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: `K${rowNumber}`,
      valueInputOption: 'RAW',
      requestBody: {
        values: [['DONE']],
      },
    });
  }

  async addBacklink(sheetId: string, topic: string, postLink: string) {
    const response = await this.sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: 'Hoja 2!A:B',
    });

    const rows = response.data.values || [];
    const nextRow = rows.length + 1;

    await this.sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: `Hoja 2!A${nextRow}:B${nextRow}`,
      valueInputOption: 'RAW',
      requestBody: {
        values: [[topic, postLink]],
      },
    });
  }
}
