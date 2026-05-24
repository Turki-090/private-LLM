import { clearToken, getToken } from './auth';
import type {
  ApiError,
  AuthResponse,
  Conversation,
  Message,
  SendMessageResponse,
  User,
} from './types';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

export class ApiClientError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
  }
}

function formatErrorMessage(data: unknown, fallback: string): string {
  if (
    data &&
    typeof data === 'object' &&
    'message' in data &&
    (typeof (data as ApiError).message === 'string' ||
      Array.isArray((data as ApiError).message))
  ) {
    const message = (data as ApiError).message;
    return Array.isArray(message) ? message.join(', ') : message;
  }
  return fallback;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  auth = true,
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');

  if (auth) {
    const token = getToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiClientError(
      `Could not connect to backend. Make sure the backend is running on ${API_URL}`,
      0,
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearToken();
    }

    throw new ApiClientError(
      formatErrorMessage(data, response.statusText || 'Request failed'),
      response.status,
    );
  }

  return data as T;
}

export const api = {
  register(body: { name: string; email: string; password: string }) {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }, false);
  },

  login(body: { email: string; password: string }) {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }, false);
  },

  me() {
    return request<{ user: User }>('/auth/me');
  },

  getConversations() {
    return request<Conversation[]>('/conversations');
  },

  createConversation(body: { title?: string } = { title: 'New Chat' }) {
    return request<Conversation>('/conversations', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  deleteConversation(id: string) {
    return request<{ deleted: boolean }>(`/conversations/${id}`, {
      method: 'DELETE',
    });
  },

  getMessages(conversationId: string) {
    return request<Message[]>(`/conversations/${conversationId}/messages`);
  },

  sendMessage(conversationId: string, content: string) {
    return request<SendMessageResponse>(
      `/conversations/${conversationId}/messages`,
      {
        method: 'POST',
        body: JSON.stringify({ content }),
      },
    );
  },
};
