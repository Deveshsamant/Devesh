/**
 * Canonical profile content for the Premium Themes module.
 *
 * These values mirror what the original components render, but live here as
 * plain data so that ten wildly different theme layouts can present the same
 * facts without any of them importing (or being coupled to) the originals.
 * The original components are deliberately left untouched.
 */

export const profile = {
  name: 'Devesh Samant',
  firstName: 'Devesh',
  lastName: 'Samant',
  title: 'Full Stack Developer & Machine Learning Engineer',
  tagline: 'Space Explorer & Code Warrior',
  shortBio:
    'B.Tech Computer Science graduate on a mission to explore the digital cosmos.',
  bio:
    "B.Tech Computer Science graduate on a mission to explore the digital cosmos. " +
    "Passionate about creating stellar solutions through code, machine learning, " +
    "and pushing the boundaries of what's possible in the tech universe.",
  mission:
    "As a B.Tech Computer Science graduate from Graphic Era Hill University, I'm " +
    'dedicated to mastering the art of programming and technology. My mission is to ' +
    'create innovative solutions that make a positive impact on the world while ' +
    'continuously learning and growing in this ever-evolving field.',
  degree: 'B.Tech Computer Science',
  university: 'Graphic Era Hill University',
  location: 'Dehradun, Uttarakhand, India',
  email: 'aani64257@gmail.com',
  phone: '+91 7820020955',
  resume: '/resume.pdf',
  avatar: '/images/myphoto.jpg',
};

/** Rotating role labels used by hero typewriters / scramblers / marquees. */
export const roles = [
  'Full Stack Developer',
  'Machine Learning Engineer',
  'Space Explorer',
  'Gaming Enthusiast',
  'Tech Innovator',
  'Code Warrior',
];

/** Headline numbers. `value`/`suffix` are split so themes can count up to them. */
export const stats = [
  { id: 'experience', value: 3, suffix: '+', unit: 'Years', label: 'Coding Experience', icon: 'fas fa-code' },
  { id: 'projects', value: 10, suffix: '+', unit: 'Projects', label: 'Completed', icon: 'fas fa-project-diagram' },
  { id: 'cgpa', value: 7.58, suffix: '', unit: 'CGPA', label: 'Final Score', icon: 'fas fa-graduation-cap', decimals: 2 },
];

export const socials = [
  { id: 'github', label: 'GitHub', handle: 'Deveshsamant', url: 'https://github.com/Deveshsamant', icon: 'fab fa-github', color: '#ffffff' },
  { id: 'linkedin', label: 'LinkedIn', handle: 'devesh-samant', url: 'https://www.linkedin.com/in/devesh-samant-b78376258/', icon: 'fab fa-linkedin', color: '#0a66c2' },
  { id: 'leetcode', label: 'LeetCode', handle: 'deveshsamant1744', url: 'https://leetcode.com/u/deveshsamant1744/', icon: 'fas fa-code', color: '#ffa116' },
  { id: 'telegram', label: 'Telegram', handle: '+917820020955', url: 'https://t.me/+917820020955', icon: 'fab fa-telegram', color: '#229ed9' },
  { id: 'email', label: 'Email', handle: 'aani64257@gmail.com', url: 'mailto:aani64257@gmail.com', icon: 'fas fa-envelope', color: '#ea4335' },
  { id: 'instagram', label: 'Instagram', handle: 'devesh.samant', url: 'https://www.instagram.com/devesh.samant/', icon: 'fab fa-instagram', color: '#e1306c' },
  { id: 'twitter', label: 'Twitter', handle: 'DeveshSama32978', url: 'https://x.com/DeveshSama32978?t=3ZEb0YjtYfHMk30saT-AXA&s=09', icon: 'fab fa-twitter', color: '#1d9bf0' },
  { id: 'whatsapp', label: 'WhatsApp', handle: '+917820020955', url: 'https://wa.me/917820020955', icon: 'fab fa-whatsapp', color: '#25d366' },
];

/** The five technologies the hero highlights, in order. */
export const heroStack = [
  { name: 'C++', icon: 'devicon-cplusplus-plain', note: 'My first programming language' },
  { name: 'Python', icon: 'devicon-python-plain', note: 'My go-to for AI and automation' },
  { name: 'React', icon: 'devicon-react-original', note: 'Building dynamic user interfaces' },
  { name: 'Node.js', icon: 'devicon-nodejs-plain', note: 'Powering the backend universe' },
  { name: 'ML', icon: 'fas fa-brain', note: 'Teaching computers to think' },
];

export const interests = [
  {
    id: 'space',
    title: 'Space Exploration',
    icon: 'fas fa-rocket',
    description:
      'Fascinated by the cosmos and the infinite possibilities of space technology. Always following the latest discoveries and missions.',
  },
  {
    id: 'gaming',
    title: 'Gaming',
    icon: 'fas fa-gamepad',
    description:
      'Passionate about gaming and the technology behind it. Love exploring virtual worlds and understanding game development.',
  },
  {
    id: 'learning',
    title: 'Continuous Learning',
    icon: 'fas fa-book-open',
    description:
      'Committed to lifelong learning, constantly exploring new technologies, frameworks, and programming paradigms.',
  },
  {
    id: 'innovation',
    title: 'Innovation',
    icon: 'fas fa-lightbulb',
    description:
      'Driven by the desire to create innovative solutions that can make a positive impact on society and technology.',
  },
];
