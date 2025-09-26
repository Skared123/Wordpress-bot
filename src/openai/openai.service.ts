import { Injectable } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';

@Injectable()
export class OpenaiService {
  private ai: any;

  constructor() {
    (async () => {
      const { GoogleGenAI } = await import('@google/genai');
      this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    })();
  }

  async readPrompt(variables: Record<string, any>): Promise<string> {
    try {
      const template = readFileSync(
        join(process.cwd(), 'src', 'openai', 'prompt.txt'),
        'utf-8',
      );

      return Object.keys(variables).reduce((acc, key) => {
        let value = variables[key];

        if (Array.isArray(value)) {
          if (value.length > 0 && typeof value[0] === 'object') {
            value = value
              .map((v: any) => {
                if (v.url && v.description) {
                  return `${v.description} → ${v.url}`;
                }
                return JSON.stringify(v);
              })
              .join('\n');
          } else {
            value = value.join('\n');
          }
        } else if (typeof value !== 'string') {
          value = String(value);
        }

        return acc.replace(new RegExp(`{${key}}`, 'g'), value);
      }, template);
    } catch (error) {
      console.error('Error trying to read the prompt.txt =>', error);
      throw error;
    }
  }

  async generateContent(prompt: string) {
    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ type: 'text', text: prompt }],
    });
    return response.text;
  }
}
