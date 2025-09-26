import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GoogleSheetsModule } from './google-sheets/google-sheets.module';
import { ConfigModule } from '@nestjs/config';
import { WordpressModule } from './wordpress/wordpress.module';
import { OpenaiModule } from './openai/openai.module';
import { BotModule } from './bot/bot.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env.local',
      isGlobal: true,
    }),
    GoogleSheetsModule,
    WordpressModule,
    OpenaiModule,
    BotModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
