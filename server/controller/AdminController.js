const User = require('../model/User');
const Subject = require('../model/Subject');
const Class = require('../model/Class');
const bcrypt = require('bcryptjs');
const { createQuestionBankTemplate } = require('../utils/questionBank');

// User Management
const getUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const filter = role ? { role } : {};
    const users = await User.find(filter).select('-passwordHash').populate('classId', 'name');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createUser = async (req, res) => {
  const { name, email, password, role, classId } = req.body;
  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'User exists' });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const userObj = { name, email, passwordHash, role };
    if (role === 'student' && classId) {
      userObj.classId = classId;
    }

    const user = await User.create(userObj);
    res.status(201).json({ message: 'User created', userId: user._id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deactivateUser = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'User deactivated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Subject Management
const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find();
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createSubject = async (req, res) => {
  try {
    const subject = await Subject.create(req.body);
    
    // Auto-generate a question bank template file for the new subject
    createQuestionBankTemplate(subject.code, subject.name);
    
    res.status(201).json(subject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Class Management
const getClasses = async (req, res) => {
  try {
    const classes = await Class.find()
      .populate('assignments.subjectId', 'name code')
      .populate('assignments.teacherId', 'name email');
    res.json(classes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createClass = async (req, res) => {
  try {
    const cls = await Class.create(req.body);
    res.status(201).json(cls);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const assignStudentToClass = async (req, res) => {
  const { classId } = req.body;
  try {
    const user = await User.findById(req.params.studentId);
    if (!user || user.role !== 'student') return res.status(400).json({ message: 'Invalid student' });
    
    user.classId = classId;
    await user.save();
    res.json({ message: 'Student assigned to class', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const assignTeacherToClassSubject = async (req, res) => {
  const { teacherId, subjectId } = req.body;
  try {
    const cls = await Class.findById(req.params.classId);
    if (!cls) return res.status(404).json({ message: 'Class not found' });
    
    // Check if assignment already exists
    const existing = cls.assignments.find(a => a.subjectId.toString() === subjectId && a.teacherId.toString() === teacherId);
    if (!existing) {
      cls.assignments.push({ subjectId, teacherId });
      await cls.save();
    }
    
    res.json({ message: 'Teacher assigned to class subject', cls });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers, createUser, deactivateUser,
  getSubjects, createSubject,
  getClasses, createClass, assignStudentToClass, assignTeacherToClassSubject
};
