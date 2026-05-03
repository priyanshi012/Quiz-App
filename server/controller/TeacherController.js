const Class = require('../model/Class');
const Quiz = require('../model/Quiz');
const QuizSubmission = require('../model/QuizSubmission');
const Subject = require('../model/Subject');
const { getQuestionsBySubjectCode } = require('../utils/questionBank');

const getAssignedClasses = async (req, res) => {
  try {
    const classes = await Class.find({ 'assignments.teacherId': req.user._id })
      .populate('assignments.subjectId', 'name code');
    
    const teacherClasses = classes.map(cls => {
      return {
        _id: cls._id,
        name: cls.name,
        subjects: cls.assignments
          .filter(a => a.teacherId.toString() === req.user._id.toString())
          .map(a => a.subjectId)
      };
    });

    res.json(teacherClasses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getQuizzesForAssignment = async (req, res) => {
  const { classId, subjectId } = req.query;
  try {
    const quizzes = await Quiz.find({ classId, subjectId }).select('-questions.correctAnswer');
    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const scheduleQuiz = async (req, res) => {
  const { classId, subjectId, title, scheduledStartTime, scheduledEndTime } = req.body;
  
  try {
    // 1. Authorize teacher
    const cls = await Class.findById(classId);
    if (!cls) return res.status(404).json({ message: 'Class not found' });
    const isAssigned = cls.assignments.some(a => 
      a.subjectId.toString() === subjectId && 
      a.teacherId.toString() === req.user._id.toString()
    );
    if (!isAssigned) return res.status(403).json({ message: 'Not authorized for this subject' });

    // 2. Fetch Subject Code for Question Bank
    const subject = await Subject.findById(subjectId);
    const bankQuestions = getQuestionsBySubjectCode(subject.code);
    
    if (bankQuestions.length === 0) {
      return res.status(400).json({ message: 'No predefined questions available for this subject code (' + subject.code + ')' });
    }

    // 3. Select up to 10 questions
    const questions = bankQuestions.slice(0, 10);

    // 4. Create Quiz
    const quiz = await Quiz.create({
      title,
      classId,
      subjectId,
      scheduledStartTime: new Date(scheduledStartTime),
      scheduledEndTime: new Date(scheduledEndTime),
      questions,
      status: 'pending' // Status is technically irrelevant now, handled by time
    });

    res.status(201).json({ message: 'Quiz scheduled', quiz });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getQuizResults = async (req, res) => {
  try {
    const submissions = await QuizSubmission.find({ quizId: req.params.id }).populate('studentId', 'name email');
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getClassSummary = async (req, res) => {
  try {
    const cls = await Class.findById(req.params.classId);
    if (!cls) return res.status(404).json({ message: 'Class not found' });

    // Find subjects this teacher teaches in this class
    const teacherSubjectIds = cls.assignments
      .filter(a => a.teacherId.toString() === req.user._id.toString())
      .map(a => a.subjectId);

    // Find all quizzes for these subjects in this class
    const quizzes = await Quiz.find({ 
      classId: cls._id, 
      subjectId: { $in: teacherSubjectIds } 
    }).populate('subjectId', 'name code');

    const quizIds = quizzes.map(q => q._id);

    // Find all submissions
    const submissions = await QuizSubmission.find({ quizId: { $in: quizIds } })
      .populate('studentId', 'name email')
      .populate('quizId', 'title subjectId');

    // Aggregate by student
    const studentSummaryMap = {};

    submissions.forEach(sub => {
      if (!sub.studentId) return; // In case student was deleted
      
      const sId = sub.studentId._id.toString();
      if (!studentSummaryMap[sId]) {
        studentSummaryMap[sId] = {
          student: sub.studentId,
          totalQuizzesAttempted: 0,
          totalScore: 0,
          quizzes: []
        };
      }

      studentSummaryMap[sId].totalQuizzesAttempted += 1;
      studentSummaryMap[sId].totalScore += sub.score;
      studentSummaryMap[sId].quizzes.push({
        quizId: sub.quizId._id,
        title: sub.quizId.title,
        score: sub.score,
        isPassed: sub.isPassed
      });
    });

    res.json(Object.values(studentSummaryMap));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAssignedClasses, getQuizzesForAssignment, scheduleQuiz, getQuizResults, getClassSummary
};
