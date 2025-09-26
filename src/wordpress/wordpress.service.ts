import { Injectable } from '@nestjs/common';
import axios from 'axios';
import FormData from 'form-data';

@Injectable()
export class WordpressService {
  private apiUrl = process.env.WORDPRESS_API_URL + 'wp-json/wp/v2';
  private authHeader: string;

  constructor() {
    const user = process.env.WORDPRESS_USER;
    const password = process.env.WORDPRESS_PASSWORD;

    const token = Buffer.from(`${user}:${password}`).toString('base64');
    this.authHeader = `Basic ${token}`;
  }

  async verifyAuth() {
    try {
      const response = await axios.get(`${this.apiUrl}/users/me`, {
        headers: { Authorization: this.authHeader },
      });
      return response.data;
    } catch (error) {
      throw new Error(
        `Error de autenticación: ${error.response?.status} ${error.response?.statusText}`,
      );
    }
  }

  async existingCategories() {
    try {
      const res = await axios.get(`${this.apiUrl}/categories`, {
        headers: { Authorization: this.authHeader },
      });
      return res.data;
    } catch (error) {
      console.log('Error trying to get the existingCategories =>', error);
    }
  }

  async postCategories(name: string, slug: string, description?: string) {
    try {
      const res = await axios.post(
        `${this.apiUrl}/categories`,
        { name, slug, description },
        {
          headers: { Authorization: this.authHeader },
        },
      );
      return res.data.id;
    } catch (error) {
      console.log('Error trying to create a new categorie =>', error);
      return null;
    }
  }

  async createPost(
    title: string,
    content: string,
    status: 'publish' | 'draft' = 'draft',
    excerpt: string,
    categories: number[] = [],
    tags: number[] = [],
    featured_media?: number,
  ) {
    const postData: any = {
      title,
      content,
      status,
      excerpt,
      categories,
      tags,
    };

    if (featured_media) postData.featured_media = featured_media;

    const response = await axios.post(`${this.apiUrl}/posts`, postData, {
      headers: { Authorization: this.authHeader },
    });

    return response.data;
  }

  async getPosts() {
    const response = await axios.get(`${this.apiUrl}/posts`, {
      headers: { Authorization: this.authHeader },
    });
    return response.data;
  }

  async fromNameToSlug(names: string[]): Promise<string[]> {
    return names.map((name) =>
      name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]+/g, ''),
    );
  }

  async categoriesVerify(names: string[], descriptions: string[]) {
    const ids: number[] = [];
    const allCategories = await this.existingCategories();
    const sluggedNames = await this.fromNameToSlug(names);

    for (let i = 0; i < names.length; i++) {
      const name = names[i];
      const slug = sluggedNames[i];
      const description = descriptions[i];

      const match = allCategories.find(
        (m: any) => m.slug.toLowerCase() === slug.toLowerCase(),
      );

      if (match) {
        ids.push(match.id);
      } else {
        const postedCategorieId = await this.postCategories(
          name,
          slug,
          description,
        );
        ids.push(postedCategorieId);
      }
    }
    return ids;
  }

  async existingTags() {
    try {
      const res = await axios.get(`${this.apiUrl}/tags  `, {
        headers: { Authorization: this.authHeader },
      });
      return res.data;
    } catch (error) {
      console.log('Error trying to get the existing tags =>', error);
    }
  }

  async postTags(name: string, slug: string, description?: string) {
    try {
      const res = await axios.post(
        `${this.apiUrl}/tags`,
        { name, slug, description },
        {
          headers: { Authorization: this.authHeader },
        },
      );
      return res.data.id;
    } catch (error) {
      console.log('Error trying to create a new tag =>', error);
      return null;
    }
  }

  async tagsVerify(names: string[], descriptions: string[]) {
    const ids: number[] = [];
    const allTags = await this.existingTags();
    const sluggedNames = await this.fromNameToSlug(names);

    for (let i = 0; i < names.length - 1; i++) {
      const name = names[i];
      const slug = sluggedNames[i];
      const description = descriptions[i];

      const match = allTags.find(
        (m: any) => m.slug.toLowerCase() === slug.toLowerCase(),
      );

      if (match) {
        ids.push(match.id);
      } else {
        const postedTagId = await this.postTags(name, slug, description);
        ids.push(postedTagId);
      }
    }
    return ids;
  }

  async uploadWebpFromUrl(
    imageUrls: string[],
    alternative_text: string,
    title_image: string,
    image_description: string,
  ): Promise<{ firstId?: number; urls: string[] }> {
    let firstId: number | undefined;
    const uploadedUrls: string[] = [];

    for (const url of imageUrls) {
      try {
        if (!url.toLowerCase().endsWith('.webp')) {
          console.log(`Se omitió ${url} porque no es .webp`);
          continue;
        }

        const response = await axios.get(url, { responseType: 'stream' });

        const formData = new FormData();
        formData.append('file', response.data, {
          filename: url.split('/').pop(),
          contentType: 'image/webp',
        });

        const res = await axios.post(`${this.apiUrl}/media`, formData, {
          headers: {
            ...formData.getHeaders(),
            Authorization: this.authHeader,
          },
          maxContentLength: Infinity,
          maxBodyLength: Infinity,
        });

        if (!firstId) {
          firstId = res.data.id;
        } else if (res.data?.source_url) {
          uploadedUrls.push(res.data.source_url);
        }
      } catch (error: any) {
        console.log(
          `Error subiendo ${url} =>`,
          error.response?.data || error.message,
        );
      }
    }

    return { firstId, urls: uploadedUrls };
  }
}
