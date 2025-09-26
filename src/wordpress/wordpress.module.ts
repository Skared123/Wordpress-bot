import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { WordpressService } from './wordpress.service';
import { WordpressController } from './wordpress.controller';

@Module({
  imports: [HttpModule],
  providers: [WordpressService],
  controllers: [WordpressController],
  exports: [WordpressService],
})
export class WordpressModule {}
