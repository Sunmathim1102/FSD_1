export const personalInfo = {
  name: 'Your Name',
  initials: 'YN',
  role: 'CSE student · Aspiring software engineer',
  location: 'Open to opportunities',
  email: '',
  github: '',
  linkedin: '',
  resume: '',
  introduction:
    'I’m a Computer Science Engineering student interested in building useful software, exploring full-stack development, and solving problems one thoughtful line of code at a time.',
  about:
    'I enjoy turning ideas into clear, reliable digital experiences. From exploring how a product should feel to understanding how it works under the hood, I’m always looking for the next thing to learn and build.',
  education: {
    degree: 'B.Tech / B.E. in Computer Science Engineering',
    institution: 'Add your university or institution',
    period: 'Add your expected graduation year',
  },
};

export const projects = [
  {
    name: 'PulseWorks',
    description: 'Full Stack Student Workspace Management System.',
    category: 'Full-stack application',
    stack: [],
    variant: 'pulse',
    repository: '',
    demo: '',
  },
  {
    name: 'Cognitive Drift Detector',
    description: 'Intelligent Monitoring Application.',
    category: 'Monitoring application',
    stack: [],
    variant: 'cognitive',
    repository: '',
    demo: '',
  },
  {
    name: 'Hydroponics Management System',
    description: 'Smart Agriculture Application.',
    category: 'Agriculture technology',
    stack: [],
    variant: 'hydro',
    repository: '',
    demo: '',
  },
  {
    name: 'Nexa',
    description: 'Banking Fraud Detection Platform.',
    category: 'Financial technology',
    stack: [],
    variant: 'nexa',
    repository: '',
    demo: '',
  },
];

export const skillGroups = [
  { title: 'Languages', items: ['C', 'C++', 'Java', 'JavaScript'] },
  { title: 'Frontend', items: ['HTML', 'CSS', 'React.js'] },
  { title: 'Backend', items: ['Node.js', 'Express.js'] },
  { title: 'Database', items: ['MongoDB'] },
  { title: 'Tools', items: ['Git', 'GitHub', 'VS Code', 'Postman'] },
];

export const experience = [
  {
    type: 'Education',
    title: personalInfo.education.degree,
    organization: personalInfo.education.institution,
    period: personalInfo.education.period,
    description: 'Currently pursuing a degree in Computer Science Engineering.',
  },
  {
    type: 'Experience',
    title: 'Internship experience',
    organization: 'Add an internship when applicable',
    period: 'Future opportunity',
    description: 'This section is ready for future roles and experiences.',
  },
];
