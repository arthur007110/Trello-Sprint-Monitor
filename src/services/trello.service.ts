import { config } from '../config/config';
import { EpicSummary, CardData, ActivityTimerData, TimeTrackingSummary } from '../models/epic.models';
import { formatDuration } from '../utils/helpers';

export class TrelloService {
  private apiKey: string;
  private token: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = config.trello.apiKey;
    this.token = config.trello.token;
    this.baseUrl = config.trello.baseUrl;
  }

  async processEpicsByNumbers(boardId: string, epicCardNumbers: number[]): Promise<EpicSummary[]> {
    const results: EpicSummary[] = [];

    for (const cardNumber of epicCardNumbers) {
      try {
        // Converter card number para card ID
        const cardId = await this.getCardIdByNumber(boardId, cardNumber);
        if (cardId) {
          const epicData = await this.getEpicSummary(cardId);
          epicData.cardNumber = cardNumber; // Adicionar o número para referência
          results.push(epicData);
        } else {
          console.warn(`Card número ${cardNumber} não encontrado no board ${boardId}`);
        }
      } catch (error) {
        console.error(`Erro ao processar épico número ${cardNumber}:`, error);
        throw error;
      }
    }

    return results;
  }

  private async getCardIdByNumber(boardId: string, cardNumber: number): Promise<string | null> {
    try {
      // Buscar todos os cards do board
      const url = `${this.baseUrl}/boards/${boardId}/cards?key=${this.apiKey}&token=${this.token}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Erro ao buscar cards do board: ${response.statusText}`);
      }

      const cards = await response.json() as any[];

      // Encontrar o card com o número correspondente
      // O número do card é derivado da parte final do shortLink
      for (const card of cards) {
        if (card.idShort === cardNumber) {
          return card.id;
        }
      }

      return null;
    } catch (error) {
      console.error(`Erro ao buscar card por número ${cardNumber}:`, error);
      throw error;
    }
  }

  // Método alternativo usando busca direta (mais eficiente)
  private async getCardIdByNumberDirect(boardId: string, cardNumber: number): Promise<string | null> {
    try {
      // Tentar buscar diretamente usando o formato board_id-card_number
      const shortId = `${boardId.substring(0, 8)}-${cardNumber}`;
      const url = `${this.baseUrl}/cards/${shortId}?key=${this.apiKey}&token=${this.token}`;
      const response = await fetch(url);

      if (response.ok) {
        const card = await response.json() as any;
        return card.id;
      }

      // Se não funcionar, usar o método de busca em todos os cards
      return await this.getCardIdByNumber(boardId, cardNumber);
    } catch (error) {
      return await this.getCardIdByNumber(boardId, cardNumber);
    }
  }

  // Método para buscar card por search (mais robusto)
  async searchCardByNumber(boardId: string, cardNumber: number): Promise<string | null> {
    try {
      const searchQuery = `#${cardNumber}`;
      const url = `${this.baseUrl}/search?query=${encodeURIComponent(searchQuery)}&idBoards=${boardId}&key=${this.apiKey}&token=${this.token}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Erro na busca: ${response.statusText}`);
      }

      const searchResults = await response.json() as any;

      // Procurar nos resultados de cards
      if (searchResults.cards && searchResults.cards.length > 0) {
        for (const card of searchResults.cards) {
          if (card.idShort === cardNumber) {
            return card.id;
          }
        }
      }

      return null;
    } catch (error) {
      console.error(`Erro ao buscar card #${cardNumber}:`, error);
      throw error;
    }
  }

  async getBoardInfo(boardId: string): Promise<any> {
    const url = `${this.baseUrl}/boards/${boardId}?key=${this.apiKey}&token=${this.token}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Erro ao buscar informações do board: ${response.statusText}`);
    }

    return response.json() as Promise<any>;
  }

  private async getEpicSummary(epicId: string): Promise<EpicSummary> {
    // Buscar dados do card épico
    const epicCard = await this.getCard(epicId);

    // Buscar cards filhos através de attachments ou checklists
    const childCards = await this.getChildCards(epicId);

    // Processar dados dos cards filhos
    let totalStoryPoints = 0;
    let totalEstimatedHours = 0;
    let spentTimeSeconds = 0;

    for (const childCard of childCards) {
      const cardData = await this.extractCardData(childCard.id);
      totalStoryPoints += cardData.storyPoints;
      totalEstimatedHours += cardData.estimatedHours;
      spentTimeSeconds += cardData.spentTimeSeconds;
    }

    return {
      epicId,
      epicName: epicCard.name,
      totalStoryPoints,
      totalEstimatedHours,
      spentTimeSeconds,
      spentTimeHoursFormatted: formatDuration(spentTimeSeconds),
      childCards: childCards.length
    };
  }

  private async getCard(cardId: string): Promise<any> {
    const url = `${this.baseUrl}/cards/${cardId}?key=${this.apiKey}&token=${this.token}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Erro ao buscar card ${cardId}: ${response.statusText}`);
    }

    return response.json() as Promise<any>;
  }

  private async getChildCards(epicId: string): Promise<any[]> {
    // Método 1: Buscar por attachments que são links para outros cards
    const attachments = await this.getCardAttachments(epicId);
    const childCardIds = this.extractCardIdsFromAttachments(attachments);

    // Método 2: Buscar por checklist items que podem conter links
    const checklists = await this.getCardChecklists(epicId);
    const checklistCardIds = this.extractCardIdsFromChecklists(checklists);

    // Combinar ambos os métodos
    const allChildIds = [...new Set([...childCardIds, ...checklistCardIds])];

    const childCards = [];
    for (const childId of allChildIds) {
      try {
        const card = await this.getCard(childId);
        childCards.push(card);
      } catch (error) {
        console.error(`Erro ao buscar card filho ${childId}:`, error);
      }
    }

    return childCards;
  }

  private async getCardAttachments(cardId: string): Promise<any[]> {
    const url = `${this.baseUrl}/cards/${cardId}/attachments?key=${this.apiKey}&token=${this.token}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Erro ao buscar attachments: ${response.statusText}`);
    }

    return response.json() as Promise<any[]>;
  }

  private async getCardChecklists(cardId: string): Promise<any[]> {
    const url = `${this.baseUrl}/cards/${cardId}/checklists?key=${this.apiKey}&token=${this.token}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Erro ao buscar checklists: ${response.statusText}`);
    }

    return response.json() as Promise<any[]>;
  }

  private extractCardIdsFromAttachments(attachments: any[]): string[] {
    const cardIds: string[] = [];

    for (const attachment of attachments) {
      // Verificar se o attachment é um link para outro card do Trello
      if (attachment.url && attachment.url.includes('trello.com/c/')) {
        const match = attachment.url.match(/\/c\/([a-zA-Z0-9]+)/);
        if (match && match[1]) {
          cardIds.push(match[1]);
        }
      }
    }

    return cardIds;
  }

  private extractCardIdsFromChecklists(checklists: any[]): string[] {
    const cardIds: string[] = [];

    for (const checklist of checklists) {
      for (const item of checklist.checkItems || []) {
        if (item.name && item.name.includes('trello.com/c/')) {
          const match = item.name.match(/\/c\/([a-zA-Z0-9]+)/);
          if (match && match[1]) {
            cardIds.push(match[1]);
          }
        }
      }
    }

    return cardIds;
  }

  private async extractCardData(cardId: string): Promise<CardData> {
    // Buscar dados do card incluindo custom fields
    const cardUrl = `${this.baseUrl}/cards/${cardId}?customFieldItems=true&pluginData=true&fields=id,idList,name,desc,labels,idBoard,pluginData,closed,customFieldItems&key=${this.apiKey}&token=${this.token}`;
    const response = await fetch(cardUrl);

    if (!response.ok) {
      throw new Error(`Erro ao buscar dados do card ${cardId}: ${response.statusText}`);
    }

    const card = await response.json() as any;

    // Extrair story points e hours dos custom fields
    let storyPoints = 0;
    let estimatedHours = 0;

    if (card.customFieldItems) {
      for (const customField of card.customFieldItems) {
        // Usar os IDs dos custom fields da configuração
        if (customField.idCustomField === config.customFields.storyPointsId) {
          storyPoints = customField.value?.number || 0;
        } else if (customField.idCustomField === config.customFields.estimatedHoursId) {
          estimatedHours = customField.value?.number || 0;
        }
      }
    }

    // Extrair tempo gasto do Activity Timer
    const timeTrackingData = this.extractActivityTimerData(card);

    return {
      id: cardId,
      name: card.name,
      storyPoints: parseInt(storyPoints as any) || 0,
      estimatedHours: parseInt(estimatedHours as any) || 0,
      spentTimeSeconds: timeTrackingData.totalSeconds, // Tempo gasto em segundos
      timeTrackingDetails: timeTrackingData // Detalhes adicionais
    };
  }

  // Método específico para extrair tempo do Activity Timer
  private extractActivityTimerData(card: any): TimeTrackingSummary {
    const activityTimerPluginId = config.plugins.activityTimerId;

    // Encontrar o pluginData do Activity Timer
    const activityTimerPlugin = card.pluginData?.find(
      (plugin: any) => plugin.idPlugin === activityTimerPluginId
    );

    if (!activityTimerPlugin || !activityTimerPlugin.value) {
      return {
        totalSeconds: 0,
        totalMinutes: 0,
        totalHours: 0,
        sessions: [],
        uniqueMembers: []
      };
    }

    try {
      // Parse do JSON contido no value
      const pluginValue = JSON.parse(activityTimerPlugin.value);
      const timerRanges = pluginValue['act-timer-ranges'] || [];

      const sessions: ActivityTimerData[] = [];
      let totalSeconds = 0;
      const uniqueMembers = new Set<string>();

      // Processar cada range do timer
      for (const range of timerRanges) {
        if (Array.isArray(range) && range.length >= 3) {
          const [memberId, startTime, endTime] = range;
          const duration = endTime - startTime;

          sessions.push({
            memberId,
            startTime,
            endTime,
            duration
          });

          totalSeconds += duration;
          uniqueMembers.add(memberId);
        }
      }

      return {
        totalSeconds,
        totalMinutes: Math.round(totalSeconds / 60),
        totalHours: Math.round((totalSeconds / 3600) * 100) / 100, // 2 casas decimais
        sessions,
        uniqueMembers: Array.from(uniqueMembers)
      };

    } catch (error) {
      console.error('Erro ao parsear dados do Activity Timer:', error);
      return {
        totalSeconds: 0,
        totalMinutes: 0,
        totalHours: 0,
        sessions: [],
        uniqueMembers: []
      };
    }
  }

  // Método para obter detalhes de tempo por membro
  async getTimeTrackingByMember(cardId: string): Promise<Map<string, number>> {
    const card = await this.getCard(cardId);
    const timeData = this.extractActivityTimerData(card);

    const memberTimes = new Map<string, number>();

    for (const session of timeData.sessions) {
      const currentTime = memberTimes.get(session.memberId) || 0;
      memberTimes.set(session.memberId, currentTime + session.duration);
    }

    return memberTimes;
  }

  // Método auxiliar para obter IDs dos custom fields
  async getCustomFields(boardId: string): Promise<any[]> {
    const url = `${this.baseUrl}/boards/${boardId}/customFields?key=${this.apiKey}&token=${this.token}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Erro ao buscar custom fields: ${response.statusText}`);
    }

    return response.json() as Promise<any[]>;
  }
}