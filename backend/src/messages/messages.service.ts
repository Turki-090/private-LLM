import { Injectable } from '@nestjs/common';
import { MessageRole } from '@prisma/client';
import { ConversationsService } from '../conversations/conversations.service';
import { LlmService } from '../llm/llm.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';

const messageSelect = {
  id: true,
  role: true,
  content: true,
  createdAt: true,
} as const;

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly conversationsService: ConversationsService,
    private readonly llmService: LlmService,
  ) {}

  async findAllForConversation(userId: string, conversationId: string) {
    await this.conversationsService.assertOwnership(userId, conversationId);

    return this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      select: messageSelect,
    });
  }

  async create(userId: string, conversationId: string, dto: CreateMessageDto) {
    await this.conversationsService.assertOwnership(userId, conversationId);

    const userMessage = await this.prisma.message.create({
      data: {
        conversationId,
        role: MessageRole.user,
        content: dto.content.trim(),
      },
      select: messageSelect,
    });

    const previousMessages = await this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      select: { role: true, content: true },
    });

    const assistantContent = await this.llmService.generateResponse(
      previousMessages,
    );

    const assistantMessage = await this.prisma.message.create({
      data: {
        conversationId,
        role: MessageRole.assistant,
        content: assistantContent,
      },
      select: messageSelect,
    });

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return {
      userMessage,
      assistantMessage,
    };
  }
}
