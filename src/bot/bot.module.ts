import { Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { BotController } from './bot.controller';
import { GoogleSheetsService } from 'src/google-sheets/google-sheets.service';
import { WordpressService } from 'src/wordpress/wordpress.service';
import { OpenaiService } from 'src/openai/openai.service';

@Module({
  imports: [],
  providers: [BotService, GoogleSheetsService, WordpressService, OpenaiService],
  controllers: [BotController],
})
export class BotModule {}
