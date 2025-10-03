export interface EpicSummary {
  epicId: string;
  epicName: string;
  cardNumber?: number;
  totalStoryPoints: number;
  totalEstimatedHours: number;
  spentTimeSeconds: number;
  spentTimeHoursFormatted?: string;
  childCards: number;
}

export interface CardData {
  id: string;
  name: string;
  storyPoints: number;
  estimatedHours: number;
  spentTimeSeconds: number;
  timeTrackingDetails?: TimeTrackingSummary;
}

export interface ActivityTimerData {
  memberId: string;
  startTime: number;
  endTime: number;
  duration: number; // em segundos
}

export interface TimeTrackingSummary {
  totalSeconds: number;
  totalMinutes: number;
  totalHours: number;
  sessions: ActivityTimerData[];
  uniqueMembers: string[];
}