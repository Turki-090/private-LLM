export type User = {
  id: string;
  name: string;
  email: string;
};

export type Conversation = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type Message = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: string;
};

export type AuthResponse = {
  user: User;
  accessToken: string;
};

export type SendMessageResponse = {
  userMessage: Message;
  assistantMessage: Message;
};

export type ApiError = {
  statusCode: number;
  message: string | string[];
};
