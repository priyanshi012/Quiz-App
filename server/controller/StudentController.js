const Class = require('../model/Class');
const Quiz = require('../model/Quiz');
const QuizSubmission = require('../model/QuizSubmission');

const getMyClassInfo = async (req, res) => {
  try {
    if (!req.user.classId) return res.status(404).json({ message: 'Not assigned to a class' });
    
    const cls = await Class.findById(req.user.classId).populate('assignments.subjectId', 'name code');
    res.json(cls);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAvailableQuizzes = async (req, res) => {
  try {
    if (!req.user.classId) return res.status(404).json({ message: 'Not assigned to a class' });

    const now = new Date();
    // Find quizzes that haven't ended yet
    const quizzes = await Quiz.find({ 
      classId: req.user.classId,
      scheduledEndTime: { $gt: now }
    }).populate('subjectId', 'name code').select('-questions.correctAnswer');

    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getQuizToAttempt = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).select('-questions.correctAnswer');
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    
    if (quiz.classId.toString() !== req.user.classId.toString()) {
      return res.status(403).json({ message: 'Not authorized for this class quiz' });
    }

    const now = new Date();
    if (now < new Date(quiz.scheduledStartTime)) {
      return res.status(400).json({ message: 'Quiz has not started yet' });
    }

    if (now > new Date(quiz.scheduledEndTime)) {
      return res.status(400).json({ message: 'Quiz has already ended' });
    }

    // Check if already submitted
    const existingSubmission = await QuizSubmission.findOne({ quizId: quiz._id, studentId: req.user._id });
    if (existingSubmission) return res.status(400).json({ message: 'You have already attempted this quiz.' });

    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const submitQuiz = async (req, res) => {
  const { answers } = req.body;
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    // Validate Time
    const now = new Date();
    const endMs = new Date(quiz.scheduledEndTime).getTime();
    if (now.getTime() > endMs + 10000) { // 10s buffer for network latency
       return res.status(400).json({ message: 'Submission rejected: Time expired past scheduled end time' });
    }

    // Evaluate answers
    let score = 0;
    const evaluatedAnswers = answers.map(ans => {
      const question = quiz.questions.id(ans.questionId);
      if (!question) return { questionId: ans.questionId, isCorrect: false, marksAwarded: 0 };
      
      const isCorrect = question.correctAnswer === ans.studentAnswer;
      const marksAwarded = isCorrect ? question.marks : 0;
      score += marksAwarded;

      return {
        questionId: ans.questionId,
        studentAnswer: ans.studentAnswer,
        isCorrect,
        marksAwarded
      };
    });

    const isPassed = score >= (quiz.questions.reduce((sum, q) => sum + q.marks, 0) * 0.4); // 40% pass mark

    // Time taken calculation
    const timeTaken = Math.floor((now.getTime() - new Date(quiz.scheduledStartTime).getTime()) / 1000);

    const submission = await QuizSubmission.create({
      quizId: quiz._id,
      studentId: req.user._id,
      answers: evaluatedAnswers,
      score,
      isPassed,
      timeTaken: timeTaken > 0 ? timeTaken : 0
    });

    res.status(201).json({ message: 'Quiz submitted successfully', score, isPassed, submissionId: submission._id });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'Quiz already submitted' });
    res.status(500).json({ message: error.message });
  }
};

const getResultHistory = async (req, res) => {
  try {
    const submissions = await QuizSubmission.find({ studentId: req.user._id }).populate('quizId', 'title subjectId').sort('-submittedAt');
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMyClassInfo, getAvailableQuizzes, getQuizToAttempt, submitQuiz, getResultHistory
};
