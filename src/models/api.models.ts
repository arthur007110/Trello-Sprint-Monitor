import type { Request } from 'express';

export interface EpicRequest extends Request {
  body: {
    boardId: string;
    epicCardNumbers: number[];
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ErrorResponse {
  success: false;
  error: string;
  statusCode: number;
}