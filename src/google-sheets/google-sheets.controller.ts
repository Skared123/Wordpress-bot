import { Controller, Get, Post } from '@nestjs/common';
import { GoogleSheetsService } from './google-sheets.service';

@Controller('google-sheets')
export class GoogleSheetsController {
  constructor(private readonly googleSheetsService: GoogleSheetsService) {}

  @Get()
  async getTopics() {
    const data = await this.googleSheetsService.getSheetData(
      process.env.GOOGLE_TOPIC_SHEET_ID,
      'A:H',
    );
    return data;
  }

  @Get('/backlinks')
  async getBacklinks() {
    const data = await this.googleSheetsService.getBacklinksData(
      process.env.GOOGLE_TOPIC_SHEET_ID,
      'Hoja 2!A:B',
    );
    return data;
  }

  @Post('/done')
  async markAsDone() {
    return this.googleSheetsService.markAsDone(
      process.env.GOOGLE_TOPIC_SHEET_ID,
      10,
    );
  }
}
