const express = require('express');
const {
  getMyClassInfo, getAvailableQuizzes, getQuizToAttempt, submitQuiz, getResultHistory
} = require('../controller/StudentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorize('student'));

router.get('/class-info', getMyClassInfo);
router.get('/quizzes', getAvailableQuizzes);
router.get('/quizzes/:id', getQuizToAttempt);
router.post('/quizzes/:id/submit', submitQuiz);
router.get('/results', getResultHistory);

module.exports = router;
