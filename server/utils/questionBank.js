const fs = require('fs');
const path = require('path');

const BANK_DIR = path.join(__dirname, '..', 'questionBank');

/**
 * Reads questions for a subject from its JSON file in the questionBank/ folder.
 * File naming convention: {SUBJECT_CODE}.json  (e.g., MATH101.json)
 */
const getQuestionsBySubjectCode = (code) => {
  const filePath = path.join(BANK_DIR, `${code}.json`);
  
  if (!fs.existsSync(filePath)) {
    console.warn(`[QuestionBank] No question file found for subject code: ${code}`);
    return [];
  }

  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(raw);
    return data.questions || [];
  } catch (error) {
    console.error(`[QuestionBank] Error reading ${code}.json:`, error.message);
    return [];
  }
};

/**
 * Auto-generates a blank template JSON file when a new subject is created.
 * Called from AdminController.createSubject().
 */
const createQuestionBankTemplate = (subjectCode, subjectName) => {
  // Ensure the questionBank directory exists
  if (!fs.existsSync(BANK_DIR)) {
    fs.mkdirSync(BANK_DIR, { recursive: true });
  }

  const filePath = path.join(BANK_DIR, `${subjectCode}.json`);
  
  // Don't overwrite if file already exists
  if (fs.existsSync(filePath)) {
    console.log(`[QuestionBank] File already exists for ${subjectCode}, skipping template creation.`);
    return;
  }

  const template = {
    subjectCode,
    subjectName,
    questions: [
      {
        text: "Sample question 1 - Replace this with a real question",
        type: "mcq",
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswer: "Option A",
        marks: 1
      },
      {
        text: "Sample question 2 - Replace this with a real question",
        type: "mcq",
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswer: "Option B",
        marks: 1
      },
      {
        text: "Sample True/False question - Replace this",
        type: "true_false",
        options: ["True", "False"],
        correctAnswer: "True",
        marks: 1
      }
    ]
  };

  fs.writeFileSync(filePath, JSON.stringify(template, null, 2), 'utf-8');
  console.log(`[QuestionBank] Created template file: questionBank/${subjectCode}.json`);
};

/**
 * Lists all available question bank files.
 */
const listAvailableBanks = () => {
  if (!fs.existsSync(BANK_DIR)) return [];

  return fs.readdirSync(BANK_DIR)
    .filter(f => f.endsWith('.json'))
    .map(f => {
      const code = f.replace('.json', '');
      try {
        const raw = fs.readFileSync(path.join(BANK_DIR, f), 'utf-8');
        const data = JSON.parse(raw);
        return {
          code,
          name: data.subjectName || code,
          questionCount: (data.questions || []).length
        };
      } catch {
        return { code, name: code, questionCount: 0 };
      }
    });
};

module.exports = {
  getQuestionsBySubjectCode,
  createQuestionBankTemplate,
  listAvailableBanks
};
