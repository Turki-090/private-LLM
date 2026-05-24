import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MessageRole } from '@prisma/client';

export type LlmMessage = {
  role: MessageRole;
  content: string;
};

@Injectable()
export class LlmService {
  constructor(private readonly configService: ConfigService) {}

  async generateResponse(messages: LlmMessage[]): Promise<string> {
    void messages;
    void this.configService.get<string>('OLLAMA_BASE_URL');
    void this.configService.get<string>('OLLAMA_MODEL');

    return 'This is a placeholder response from the local LLM service.';
  }
}
