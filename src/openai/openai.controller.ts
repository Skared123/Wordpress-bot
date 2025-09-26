import { Controller, Get } from '@nestjs/common';
import { OpenaiService } from './openai.service';

@Controller('openai')
export class OpenaiController {
  constructor(private readonly openAIService: OpenaiService) {}

  @Get('')
  testfunction() {
    return this.openAIService.readPrompt({
      tema: 'Como usar nextjs',
      subtemas: 'desarrollo web, ventajas de usar nextjs',
    });
  }
}
