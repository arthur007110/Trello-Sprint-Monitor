import { Router } from 'express';
import { EpicController } from '../controllers/epic.controller.js';

const router = Router();
const epicController = new EpicController();

// Rotas para épicos
router.get('/epics/status/:boardId', (req, res) => epicController.getEpicsStatus(req, res));
router.post('/epics/status', (req, res) => epicController.getEpicsStatusPost(req, res));

// Rotas para board
router.get('/board/:boardId/info', (req, res) => epicController.getBoardInfo(req, res));
router.get('/board/:boardId/custom-fields', (req, res) => epicController.getCustomFields(req, res));

// Rotas para cards
router.get('/card/:cardId/time-tracking', (req, res) => epicController.getTimeTrackingByMember(req, res));

export default router;