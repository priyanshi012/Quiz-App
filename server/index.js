const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const userRouter = require('./router/UserRouter');
const adminRouter = require('./router/AdminRouter');
const teacherRouter = require('./router/TeacherRouter');
const studentRouter = require('./router/StudentRouter');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// A simple DB connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/authdb')
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.log('MongoDB connection error:', err));

app.use('/api/auth', userRouter);
app.use('/api/admin', adminRouter);
app.use('/api/teacher', teacherRouter);
app.use('/api/student', studentRouter);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
