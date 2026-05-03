const express = require('express');
const {
  getUsers, createUser, deactivateUser,
  getSubjects, createSubject,
  getClasses, createClass, assignStudentToClass, assignTeacherToClassSubject
} = require('../controller/AdminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

// Users
router.get('/users', getUsers);
router.post('/users', createUser);
router.delete('/users/:id', deactivateUser);

// Subjects
router.get('/subjects', getSubjects);
router.post('/subjects', createSubject);

// Classes
router.get('/classes', getClasses);
router.post('/classes', createClass);
router.post('/students/:studentId/assign-class', assignStudentToClass);
router.post('/classes/:classId/assign-teacher', assignTeacherToClassSubject);

module.exports = router;
