import { Router } from 'express';
import epicRoutes from './epic.routes.js';

const router = Router();

// Rotas da API
router.use('/api', epicRoutes);

// Rota de health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Monitor de Sprints API está funcionando',
    timestamp: new Date().toISOString()
  });
});

export default router;