import type { Request, Response } from 'express';
import { TrelloService } from '../services/trello.service.js';
import type { ApiResponse } from '../models/api.models.js';
import type { EpicSummary } from '../models/epic.models.js';

export class EpicController {
  private trelloService: TrelloService;

  constructor() {
    this.trelloService = new TrelloService();
  }

  // GET /api/epics/status/:boardId?cardNumbers=123,456,789
  async getEpicsStatus(req: Request, res: Response): Promise<void> {
    try {
      const { boardId } = req.params;
      const cardNumbersParam = req.query.cardNumbers as string;

      // Validação dos parâmetros
      if (!boardId) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'boardId é obrigatório'
        };
        res.status(400).json(response);
        return;
      }

      if (!cardNumbersParam) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'cardNumbers é obrigatório (ex: ?cardNumbers=123,456,789)'
        };
        res.status(400).json(response);
        return;
      }

      // Converter os números dos cards para array
      const cardNumbers = cardNumbersParam
        .split(',')
        .map(num => parseInt(num.trim()))
        .filter(num => !isNaN(num));

      if (cardNumbers.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Nenhum número de card válido fornecido'
        };
        res.status(400).json(response);
        return;
      }

      // Processar os épicos
      const epicsData = await this.trelloService.processEpicsByNumbers(boardId, cardNumbers);

      const response: ApiResponse<EpicSummary[]> = {
        success: true,
        data: epicsData,
        message: `${epicsData.length} épicos processados com sucesso`
      };

      res.json(response);
    } catch (error) {
      console.error('Erro ao buscar status dos épicos:', error);

      const response: ApiResponse<null> = {
        success: false,
        error: error instanceof Error ? error.message : 'Erro interno do servidor'
      };

      res.status(500).json(response);
    }
  }

  // POST /api/epics/status
  async getEpicsStatusPost(req: Request, res: Response): Promise<void> {
    try {
      const { boardId, epicCardNumbers } = req.body;

      // Validação dos parâmetros
      if (!boardId) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'boardId é obrigatório'
        };
        res.status(400).json(response);
        return;
      }

      if (!epicCardNumbers || !Array.isArray(epicCardNumbers) || epicCardNumbers.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'epicCardNumbers deve ser um array com pelo menos um número'
        };
        res.status(400).json(response);
        return;
      }

      // Validar se todos os elementos são números
      const validNumbers = epicCardNumbers.filter(num => typeof num === 'number' && !isNaN(num));
      if (validNumbers.length === 0) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'Nenhum número de card válido fornecido'
        };
        res.status(400).json(response);
        return;
      }

      // Processar os épicos
      const epicsData = await this.trelloService.processEpicsByNumbers(boardId, validNumbers);

      const response: ApiResponse<EpicSummary[]> = {
        success: true,
        data: epicsData,
        message: `${epicsData.length} épicos processados com sucesso`
      };

      res.json(response);
    } catch (error) {
      console.error('Erro ao buscar status dos épicos:', error);

      const response: ApiResponse<null> = {
        success: false,
        error: error instanceof Error ? error.message : 'Erro interno do servidor'
      };

      res.status(500).json(response);
    }
  }

  // GET /api/board/:boardId/info
  async getBoardInfo(req: Request, res: Response): Promise<void> {
    try {
      const { boardId } = req.params;

      if (!boardId) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'boardId é obrigatório'
        };
        res.status(400).json(response);
        return;
      }

      const boardInfo = await this.trelloService.getBoardInfo(boardId);

      const response: ApiResponse<any> = {
        success: true,
        data: boardInfo,
        message: 'Informações do board obtidas com sucesso'
      };

      res.json(response);
    } catch (error) {
      console.error('Erro ao buscar informações do board:', error);

      const response: ApiResponse<null> = {
        success: false,
        error: error instanceof Error ? error.message : 'Erro interno do servidor'
      };

      res.status(500).json(response);
    }
  }

  // GET /api/board/:boardId/custom-fields
  async getCustomFields(req: Request, res: Response): Promise<void> {
    try {
      const { boardId } = req.params;

      if (!boardId) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'boardId é obrigatório'
        };
        res.status(400).json(response);
        return;
      }

      const customFields = await this.trelloService.getCustomFields(boardId);

      const response: ApiResponse<any[]> = {
        success: true,
        data: customFields,
        message: 'Custom fields obtidos com sucesso'
      };

      res.json(response);
    } catch (error) {
      console.error('Erro ao buscar custom fields:', error);

      const response: ApiResponse<null> = {
        success: false,
        error: error instanceof Error ? error.message : 'Erro interno do servidor'
      };

      res.status(500).json(response);
    }
  }

  // GET /api/card/:cardId/time-tracking
  async getTimeTrackingByMember(req: Request, res: Response): Promise<void> {
    try {
      const { cardId } = req.params;

      if (!cardId) {
        const response: ApiResponse<null> = {
          success: false,
          error: 'cardId é obrigatório'
        };
        res.status(400).json(response);
        return;
      }

      const timeTrackingData = await this.trelloService.getTimeTrackingByMember(cardId);

      // Converter Map para objeto para serialização JSON
      const timeTrackingObject = Object.fromEntries(timeTrackingData);

      const response: ApiResponse<Record<string, number>> = {
        success: true,
        data: timeTrackingObject,
        message: 'Dados de time tracking obtidos com sucesso'
      };

      res.json(response);
    } catch (error) {
      console.error('Erro ao buscar time tracking:', error);

      const response: ApiResponse<null> = {
        success: false,
        error: error instanceof Error ? error.message : 'Erro interno do servidor'
      };

      res.status(500).json(response);
    }
  }
}