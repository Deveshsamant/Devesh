/**
 * Skill matrix for the Premium Themes module.
 *
 * Same six categories and same proficiency numbers the original About page
 * renders as progress bars. Premium themes reinterpret `level` freely — as an
 * RPG skill tree, a radar chart, a neural activation, a bar of light — so the
 * number is kept as a plain 0-100 integer rather than a CSS width string.
 */

export const skillCategories = [
  {
    id: 'languages',
    title: 'Programming Languages',
    icon: 'fas fa-code',
    accent: '#38bdf8',
    skills: [
      { name: 'C++', icon: 'devicon-cplusplus-plain', level: 85, note: 'My first love in programming' },
      { name: 'Python', icon: 'devicon-python-plain', level: 90, note: 'My go-to for AI and automation' },
      { name: 'JavaScript', icon: 'devicon-javascript-plain', level: 75, note: 'Powering the web universe' },
      { name: 'Java', icon: 'devicon-java-plain', level: 70, note: 'Enterprise-level development' },
    ],
  },
  {
    id: 'web',
    title: 'Web Development',
    icon: 'fas fa-laptop-code',
    accent: '#f472b6',
    skills: [
      { name: 'HTML5', icon: 'devicon-html5-plain', level: 95, note: 'Structure of the web' },
      { name: 'CSS3', icon: 'devicon-css3-plain', level: 90, note: 'Styling the digital cosmos' },
      { name: 'React', icon: 'devicon-react-original', level: 80, note: 'Building dynamic user interfaces' },
      { name: 'Node.js', icon: 'devicon-nodejs-plain', level: 75, note: 'Powering the backend universe' },
    ],
  },
  {
    id: 'data',
    title: 'Databases & Tools',
    icon: 'fas fa-database',
    accent: '#34d399',
    skills: [
      { name: 'MongoDB', icon: 'devicon-mongodb-plain', level: 70, note: 'NoSQL database' },
      { name: 'MySQL', icon: 'devicon-mysql-plain', level: 75, note: 'Relational database' },
      { name: 'Git', icon: 'devicon-git-plain', level: 80, note: 'Version control system' },
      { name: 'VS Code', icon: 'devicon-vscode-plain', level: 90, note: 'My primary code editor' },
    ],
  },
  {
    id: 'ai',
    title: 'AI & Machine Learning',
    icon: 'fas fa-brain',
    accent: '#a855f7',
    skills: [
      { name: 'ML', icon: 'fas fa-brain', level: 80, note: 'Teaching computers to think' },
      { name: 'Data Science', icon: 'fas fa-chart-line', level: 75, note: 'Extracting insights from data' },
      { name: 'OpenCV', icon: 'fas fa-eye', level: 70, note: 'Computer vision adventures' },
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud & DevOps',
    icon: 'fas fa-cloud',
    accent: '#f59e0b',
    skills: [
      { name: 'AWS', icon: 'devicon-amazonwebservices-plain-wordmark', level: 75, note: 'Cloud computing platform' },
      { name: 'Docker', icon: 'devicon-docker-plain', level: 70, note: 'Containerization platform' },
      { name: 'Kubernetes', icon: 'devicon-kubernetes-plain', level: 65, note: 'Container orchestration' },
      { name: 'Jenkins', icon: 'devicon-jenkins-plain', level: 70, note: 'Automation server' },
    ],
  },
  {
    id: 'mobile',
    title: 'Mobile Development',
    icon: 'fas fa-mobile-alt',
    accent: '#22d3ee',
    skills: [
      { name: 'React Native', icon: 'devicon-react-original', level: 75, note: 'Cross-platform mobile development' },
      { name: 'Android', icon: 'devicon-android-plain', level: 70, note: 'Native mobile development' },
      { name: 'Flutter', icon: 'devicon-flutter-plain', level: 65, note: 'UI toolkit for mobile apps' },
      { name: 'iOS', icon: 'devicon-apple-plain', level: 60, note: 'Apple mobile development' },
    ],
  },
];

/** Flat list — handy for skill trees, node graphs and particle clouds. */
export const allSkills = skillCategories.flatMap((category) =>
  category.skills.map((skill) => ({ ...skill, categoryId: category.id, accent: category.accent }))
);
