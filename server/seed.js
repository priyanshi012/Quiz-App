const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./model/User');
const Subject = require('./model/Subject');
const Class = require('./model/Class');
const Quiz = require('./model/Quiz');
const QuizSubmission = require('./model/QuizSubmission');
require('dotenv').config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/authdb');
    console.log('Connected to MongoDB');

    // Wipe everything
    await User.deleteMany({});
    await Subject.deleteMany({});
    await Class.deleteMany({});
    await Quiz.deleteMany({});
    await QuizSubmission.deleteMany({});
    console.log('Database wiped.');

    const salt = await bcrypt.genSalt(10);

    // 1. Admin
    const adminHash = await bcrypt.hash('admin123', salt);
    await User.create({ name: 'System Admin', email: 'sid@quizapp.com', passwordHash: adminHash, role: 'admin' });

    // 2. Subjects
    const math = await Subject.create({ name: 'Mathematics', code: 'MATH101', description: 'Fundamentals of Mathematics' });
    const physics = await Subject.create({ name: 'Physics', code: 'PHYS101', description: 'Fundamentals of Physics' });

    // 3. Teachers
    const teacherHash = await bcrypt.hash('teacher123', salt);
    const teacher1 = await User.create({ name: 'Mr. Smith', email: 'smith@quizapp.com', passwordHash: teacherHash, role: 'teacher' });
    const teacher2 = await User.create({ name: 'Ms. Johnson', email: 'johnson@quizapp.com', passwordHash: teacherHash, role: 'teacher' });

    // 4. Class
    const demoClass = await Class.create({
      name: 'BCA Semester 3 - Section A',
      assignments: [
        { subjectId: math._id, teacherId: teacher1._id },
        { subjectId: physics._id, teacherId: teacher2._id }
      ]
    });

    // 5. Students
    const studentHash = await bcrypt.hash('student123', salt);
    const studentNames = ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve'];
    for (const name of studentNames) {
      await User.create({
        name: `${name} Student`,
        email: `${name.toLowerCase()}@quizapp.com`,
        passwordHash: studentHash,
        role: 'student',
        classId: demoClass._id
      });
    }

    console.log('\n=== Seeding Complete ===');
    console.log('');
    console.log('Admin:    sid@quizapp.com    / admin123');
    console.log('');
    console.log('Teachers (password: teacher123):');
    console.log('  Mr. Smith     - smith@quizapp.com    (Mathematics)');
    console.log('  Ms. Johnson   - johnson@quizapp.com  (Physics)');
    console.log('');
    console.log('Students (password: student123):');
    console.log('  Alice   - alice@quizapp.com');
    console.log('  Bob     - bob@quizapp.com');
    console.log('  Charlie - charlie@quizapp.com');
    console.log('  Diana   - diana@quizapp.com');
    console.log('  Eve     - eve@quizapp.com');
    console.log('');
    console.log('Class: BCA Semester 3 - Section A');
    console.log('  Math   -> Mr. Smith');
    console.log('  Physics -> Ms. Johnson');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding DB:', error);
    process.exit(1);
  }
};

seedDB();
