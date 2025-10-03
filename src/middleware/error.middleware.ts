import type { Request, Response, NextFunction } from 'express';
import type { ErrorResponse } from '../models/api.models.js';

export interface CustomError extends Error {
  statusCode?: number;
}

export const errorHandler = (
  error: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Erro capturado pelo middleware:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Erro interno do servidor';

  const errorResponse: ErrorResponse = {
    success: false,
    error: message,
    statusCode
  };

  res.status(statusCode).json(errorResponse);
};

export const notFoundHandler = (req: Request, res: Response): void => {
  const errorResponse: ErrorResponse = {
    success: false,
    error: `Rota ${req.method} ${req.url} não encontrada`,
    statusCode: 404
  };

  res.status(404).json(errorResponse);
};

// Middleware para capturar erros assíncronos
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};