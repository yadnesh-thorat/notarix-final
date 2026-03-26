require('dotenv').config();
const { getAIRejectionReason } = require('./utils/aiReason');
const originalPath = 'https://res.cloudinary.com/dojl4l7gk/raw/upload/v1772210565/originals/j3w5s6tqunlyw606cnhc.pdf';
const studentPath = 'https://res.cloudinary.com/dojl4l7gk/image/upload/v1772215383/student_docs/kjuemxgjybb8yxkrgjes.pdf';
getAIRejectionReason(studentPath, originalPath).then(console.log).catch(console.error);
