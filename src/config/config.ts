export interface Config {
  trello: {
    apiKey: string;
    token: string;
    baseUrl: string;
  };
  server: {
    port: number;
    env: string;
  };
  customFields: {
    storyPointsId: string;
    estimatedHoursId: string;
  };
  plugins: {
    activityTimerId: string;
  };
}

export const config: Config = {
  trello: {
    apiKey: process.env.TRELLO_API_KEY || '',
    token: process.env.TRELLO_TOKEN || '',
    baseUrl: 'https://api.trello.com/1',
  },
  server: {
    port: parseInt(process.env.PORT || '3000'),
    env: process.env.NODE_ENV || 'development',
  },
  customFields: {
    storyPointsId: process.env.STORY_POINTS_FIELD_ID || '641e08c1daff357a2206a882',
    estimatedHoursId: process.env.ESTIMATED_HOURS_FIELD_ID || '641c9f7fd9c408ad62ea70e8',
  },
  plugins: {
    activityTimerId: '5ec6c1c179ade984555a12eb',
  },
};