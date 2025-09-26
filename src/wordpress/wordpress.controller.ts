import { Body, Controller, Get, Post } from '@nestjs/common';
import { WordpressService } from './wordpress.service';

@Controller('wp')
export class WordpressController {
  constructor(private readonly wpService: WordpressService) {}

  @Get('/verify')
  verifyAuth() {
    return this.wpService.verifyAuth();
  }

  // @Post('/createPost')
  // createPost(
  //   @Body()
  //   body: {
  //     title: string;
  //     content: string;
  //     status: 'publish' | 'draft';
  //   },
  // ) {
  //   return this.wpService.createPost(body.title, body.content, body.status);
  // }
}
