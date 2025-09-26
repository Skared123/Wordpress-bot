import { Injectable } from '@nestjs/common';
import { GoogleSheetsService } from 'src/google-sheets/google-sheets.service';
import { OpenaiService } from 'src/openai/openai.service';
import { WordpressService } from 'src/wordpress/wordpress.service';

@Injectable()
export class BotService {
  constructor(
    private readonly googleSheetsService: GoogleSheetsService,
    private readonly wordpressService: WordpressService,
    private readonly openAIService: OpenaiService,
  ) {}

  async run() {
    try {
      const data = await this.googleSheetsService.getSheetData(
        process.env.GOOGLE_TOPIC_SHEET_ID,
        'A:K',
      );
      console.log('data=>', data);
      //categorias
      const categories = await this.wordpressService.categoriesVerify(
        data.categories,
        data.categoriesDescription,
      );
      console.log('categories=>', categories);
      //tags
      const tags = await this.wordpressService.tagsVerify(
        data.tags,
        data.tagsDescription,
      );
      console.log('tags=>', tags);
      //Imagenes
      const images = await this.wordpressService.uploadWebpFromUrl(
        data.images,
        data.alternative_text,
        data.title_image,
        data.image_description,
      );
      //imagenes con el featured_media
      const firstIdImage = images.firstId;
      const imagesUrls = images.urls;
      //Checar los backlinks
      const backlinks = await this.googleSheetsService.getBacklinksData(
        process.env.GOOGLE_TOPIC_SHEET_ID,
        'Hoja 2!A:B',
      );
      //Generar el dialogo
      const prompt = await this.openAIService.readPrompt({
        topic: data.topic,
        subtopics: data.subtopic,
        backlinks,
        imagesUrls,
      });
      console.log(prompt);
      const content = await this.openAIService.generateContent(prompt);
      console.log('content =>', content);
      let cleanedContent = content
        .replace(/```json\s*/, '')
        .replace(/```/, '')
        .trim();
      const dataContent = JSON.parse(cleanedContent);
      console.log(dataContent);

      //Creo el post
      const post = await this.wordpressService.createPost(
        data.topic,
        dataContent.content,
        'publish',
        dataContent.excerpt,
        categories,
        tags,
        firstIdImage,
      );
      //De aqui saco post.link
      if (post.link) {
        //Si sale bien pongo el done en el primer sheet
        await this.googleSheetsService.markAsDone(
          process.env.GOOGLE_TOPIC_SHEET_ID,
          data.rowNumber,
        );
        //Si sale bien pongo el backlink en el segundo sheet
        await this.googleSheetsService.addBacklink(
          process.env.GOOGLE_TOPIC_SHEET_ID,
          data.topic,
          post.link,
        );
      } else {
        return {
          status: 'error',
          message: 'No se pudo crear el post o no se recibió link de Wordpress',
          topic: data.topic,
          rowNumber: data.rowNumber,
          postData: post,
        };
      }
      return {
        status: 'success',
        message: 'Post creado correctamente',
        topic: data.topic,
        rowNumber: data.rowNumber,
        postLink: post.link || null,
      };
    } catch (error) {
      console.log(error.message);
      return {
        status: 'error',
        message: error.message || 'Ocurrió un error al crear el post',
      };
    }
  }
}
