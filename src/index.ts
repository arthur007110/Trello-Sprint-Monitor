import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { config } from './config/config.js';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { requestLogger } from './middleware/logger.middleware.js';

class Server {
  private app: express.Application;
  private port: number;

  constructor() {
    this.app = express();
    this.port = config.server.port;
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddlewares(): void {
    // CORS
    this.app.use(cors({
      origin: '*', // Em produção, especificar domínios permitidos
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization']
    }));

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Request logging
    this.app.use(requestLogger);
  }

  private initializeRoutes(): void {
    // Usar as rotas definidas
    this.app.use('/', routes);
  }

  private initializeErrorHandling(): void {
    // 404 handler
    this.app.use(notFoundHandler);

    // Error handler
    this.app.use(errorHandler);
  }

  public start(): void {
    this.app.listen(this.port, () => {
      console.log(`
🚀 Monitor de Sprints API está rodando!
📍 Porta: ${this.port}
🌍 Ambiente: ${config.server.env}
📝 Health Check: http://localhost:${this.port}/health

📋 Endpoints disponíveis:
  GET  /health
  GET  /api/epics/status/:boardId?cardNumbers=123,456,789
  POST /api/epics/status
  GET  /api/board/:boardId/info
  GET  /api/board/:boardId/custom-fields
  GET  /api/card/:cardId/time-tracking

📖 Documentação dos endpoints:
  • GET  /api/epics/status/:boardId?cardNumbers=123,456,789
    Busca o status de épicos por números de cards via query string
    
  • POST /api/epics/status
    Busca o status de épicos via JSON body
    Body: { "boardId": "string", "epicCardNumbers": [123, 456] }
    
  • GET  /api/board/:boardId/info  
    Retorna informações do board
    
  • GET  /api/board/:boardId/custom-fields
    Lista os custom fields do board
    
  • GET  /api/card/:cardId/time-tracking
    Retorna dados de time tracking por membro do card

✨ Pronto para usar!
      `);
    });
  }
}

// Inicializar servidor
const server = new Server();
server.start();