import { 
  User, 
  UserRole, 
  CertificationLevel, 
  Assessment, 
  Question,
  Certificate
} from '../types';

// Initialize local storage with demo data if empty
export const initializeLocalStorage = () => {
  // Init users if not exist
  if (!localStorage.getItem('users')) {
    const adminUser: User = {
      id: '1',
      email: 'admin@test-school.com',
      name: 'Admin User',
      role: UserRole.ADMIN,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    localStorage.setItem('users', JSON.stringify([adminUser]));
    
    // Store admin password separately (in real app we'd hash this)
    localStorage.setItem('admin@test-school.com_password', 'admin123');
  }
  
  // Init questions if not exist
  if (!localStorage.getItem('questions')) {
    const competencies = [
      'Digital Communication', 
      'Information Processing',
      'Content Creation',
      'Problem Solving',
      'Online Safety',
      'Collaboration Tools'
    ];
    
    const questions: Question[] = [];
    let id = 1;
    
    // Generate demo questions for each competency and level
    competencies.forEach(competency => {
      Object.values(CertificationLevel).forEach(level => {
        if (level !== CertificationLevel.NONE) {
          // Add 3-4 questions for each competency and level
          for (let i = 0; i < 4; i++) {
            questions.push({
              id: String(id++),
              text: `${competency} question for level ${level.toUpperCase()} - ${i+1}`,
              options: [
                `${level} ${competency} Option A`, 
                `${level} ${competency} Option B`, 
                `${level} ${competency} Option C`, 
                `${level} ${competency} Option D`
              ],
              correctOption: Math.floor(Math.random() * 4), // Random correct answer
              competency,
              level: level as CertificationLevel
            });
          }
        }
      });
    });
    
    localStorage.setItem('questions', JSON.stringify(questions));
  }
  
  // Init assessments if not exist
  if (!localStorage.getItem('assessments')) {
    localStorage.setItem('assessments', JSON.stringify([]));
  }
  
  // Init certificates if not exist
  if (!localStorage.getItem('certificates')) {
    localStorage.setItem('certificates', JSON.stringify([]));
  }
};

// User related functions
export const getUsers = (): User[] => {
  const users = localStorage.getItem('users');
  return users ? JSON.parse(users) : [];
};

export const getUserByEmail = (email: string): User | null => {
  const users = getUsers();
  return users.find(user => user.email === email) || null;
};

export const addUser = (user: User, password: string): void => {
  const users = getUsers();
  users.push(user);
  localStorage.setItem('users', JSON.stringify(users));
  
  // Store password (in real app we'd hash this)
  localStorage.setItem(`${user.email}_password`, password);
};

export const updateUser = (user: User): void => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === user.id);
  
  if (index !== -1) {
    users[index] = { ...users[index], ...user, updatedAt: new Date().toISOString() };
    localStorage.setItem('users', JSON.stringify(users));
  }
};

// Question related functions
export const getQuestions = (): Question[] => {
  const questions = localStorage.getItem('questions');
  return questions ? JSON.parse(questions) : [];
};

export const getQuestionsByLevels = (levels: CertificationLevel[]): Question[] => {
  const questions = getQuestions();
  return questions.filter(q => levels.includes(q.level));
};

// Assessment related functions
export const getAssessments = (): Assessment[] => {
  const assessments = localStorage.getItem('assessments');
  return assessments ? JSON.parse(assessments) : [];
};

export const getAssessmentById = (id: string): Assessment | null => {
  const assessments = getAssessments();
  return assessments.find(assessment => assessment.id === id) || null;
};

export const getUserAssessments = (userId: string): Assessment[] => {
  const assessments = getAssessments();
  return assessments.filter(assessment => assessment.userId === userId);
};

export const saveAssessment = (assessment: Assessment): void => {
  const assessments = getAssessments();
  const index = assessments.findIndex(a => a.id === assessment.id);
  
  if (index !== -1) {
    assessments[index] = assessment;
  } else {
    assessments.push(assessment);
  }
  
  localStorage.setItem('assessments', JSON.stringify(assessments));
};

// Certificate related functions
export const getCertificates = (): Certificate[] => {
  const certificates = localStorage.getItem('certificates');
  return certificates ? JSON.parse(certificates) : [];
};

export const getUserCertificates = (userId: string): Certificate[] => {
  const certificates = getCertificates();
  return certificates.filter(cert => cert.userId === userId);
};

export const saveCertificate = (certificate: Certificate): void => {
  const certificates = getCertificates();
  certificates.push(certificate);
  localStorage.setItem('certificates', JSON.stringify(certificates));
};