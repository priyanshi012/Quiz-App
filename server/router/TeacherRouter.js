const express = require('express');
const {
  getAssignedClasses, getQuizzesForAssignment, scheduleQuiz, getQuizResults, getClassSummary
} = require('../controller/TeacherController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorize('teacher'));

router.get('/classes', getAssignedClasses);
router.get('/quizzes', getQuizzesForAssignment);
router.post('/quizzes/schedule', scheduleQuiz);
router.get('/quizzes/:id/results', getQuizResults);
router.get('/classes/:classId/summary', getClassSummary);

module.exports = router;
