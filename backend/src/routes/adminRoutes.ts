import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/authMiddleware';
import * as papersController from '../controllers/papersController';
import * as questionsController from '../controllers/questionsController';
import * as mockTestsController from '../controllers/mockTestsController';
import * as contactController from '../controllers/contactController';
import { uploadPDFBook } from '../middleware/upload';

const router = Router();

// All routes require authentication and admin role
router.use(authenticate, requireAdmin);

// ============================================================================
// PAPERS ROUTES
// ============================================================================

router.get('/papers', papersController.getAllPapers);
router.get('/papers/:id', papersController.getPaperById);
router.post('/papers', papersController.createPaper);
router.put('/papers/:id', papersController.updatePaper);
router.delete('/papers/:id', papersController.deletePaper);
router.get('/papers/:id/questions', papersController.getPaperQuestions);
router.post('/papers/:id/publish', papersController.publishPaper);

// ============================================================================
// QUESTIONS ROUTES
// ============================================================================

router.get('/questions', questionsController.getAllQuestions);
router.get('/questions/:id', questionsController.getQuestionById);
router.post('/questions', questionsController.createQuestion);
router.post('/questions/bulk', questionsController.bulkCreateQuestions);
router.post('/questions/upload-pdf', uploadPDFBook, questionsController.uploadPDFQuestions);
router.put('/questions/:id', questionsController.updateQuestion);
router.delete('/questions/:id', questionsController.deleteQuestion);

// ============================================================================
// MOCK TESTS ROUTES
// ============================================================================

router.get('/mock-tests', mockTestsController.getAllMockTests);
router.get('/mock-tests/:id', mockTestsController.getMockTestById);
router.post('/mock-tests', mockTestsController.createMockTest);
router.post('/mock-tests/:id/questions', mockTestsController.addQuestionsToMockTest);
router.put('/mock-tests/:id', mockTestsController.updateMockTest);
router.delete('/mock-tests/:id', mockTestsController.deleteMockTest);
router.post('/mock-tests/:id/publish', mockTestsController.publishMockTest);

// ============================================================================
// CONTACT MESSAGES ROUTES
// ============================================================================

router.get('/contact-messages', contactController.getAllContactMessages);
router.put('/contact-messages/:id/read', contactController.markMessageAsRead);
router.delete('/contact-messages/:id', contactController.deleteContactMessage);

export default router;
