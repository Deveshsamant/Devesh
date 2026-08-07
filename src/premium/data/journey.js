/**
 * Education timeline and certifications for the Premium Themes module.
 *
 * Premium themes render this as an experience timeline: a castle keep in the
 * RPG theme, an orbital track in the observatory, a rising floor plan in the
 * blueprint theme. Ordering is newest-first, matching the original page.
 */

export const timeline = [
  {
    id: 'btech',
    period: '2021 - 2025',
    startYear: 2021,
    endYear: 2025,
    title: 'B.Tech Computer Science',
    org: 'Graphic Era Hill University',
    icon: 'fas fa-graduation-cap',
    metric: '7.58 CGPA',
    description:
      "Completed my Bachelor's degree in Computer Science and Engineering in 2025. This journey equipped me with a solid foundation in programming, algorithms, data structures, and software engineering principles.",
    tags: ['CSE', 'Programming', 'Algorithms'],
  },
  {
    id: 'class12',
    period: '2020 - 2021',
    startYear: 2020,
    endYear: 2021,
    title: 'Class 12th (Science)',
    org: 'N.P.S Khatima',
    icon: 'fas fa-school',
    metric: '87%',
    description:
      'Completed my higher secondary education with 87% marks, focusing on Physics, Chemistry, and Mathematics. This period laid the foundation for my analytical thinking and problem-solving skills.',
    tags: ['PCM', 'Science', 'Mathematics'],
  },
  {
    id: 'class10',
    period: '2018 - 2019',
    startYear: 2018,
    endYear: 2019,
    title: 'Class 10th',
    org: 'N.P.S Khatima',
    icon: 'fas fa-book',
    metric: '88%',
    description:
      'Achieved 88% marks in my secondary education, developing strong fundamentals in mathematics and science that would later become crucial for my programming journey.',
    tags: ['Mathematics', 'Science', 'Foundation'],
  },
];

export const certificationCategories = [
  { id: 'all', label: 'All', icon: 'fas fa-th' },
  { id: 'programming', label: 'Programming', icon: 'fas fa-code' },
  { id: 'web', label: 'Web', icon: 'fas fa-laptop-code' },
  { id: 'mobile', label: 'Mobile', icon: 'fas fa-mobile-alt' },
];

export const certifications = [
  {
    id: 'python',
    title: 'Crash Course on Python',
    category: 'programming',
    image: '/images/python.jpg',
    issuer: 'Google & Coursera',
    year: '2024',
    hours: '40 Hours',
    description:
      'Intensive course on Python programming fundamentals covering data structures, functions, and object-oriented programming concepts.',
    tech: ['Python', 'Programming', 'Data Structures'],
    verify: 'https://www.coursera.org/verify/LES49221JBAH',
    download: '/python.pdf',
    accent: '#3776ab',
  },
  {
    id: 'web',
    title: 'The Web Developer Bootcamp 2024',
    category: 'web',
    image: '/images/web.jpg',
    issuer: 'Udemy',
    year: '2024',
    hours: '60+ Hours',
    description:
      'Comprehensive full-stack web development course covering front-end and back-end technologies, databases, and deployment strategies.',
    tech: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
    verify: 'https://www.udemy.com/certificate/UC-a3a88382-d387-4a2e-93e2-c707ea7586d6/',
    download: '/web.pdf',
    accent: '#f0db4f',
  },
  {
    id: 'kotlin',
    title: 'Android & Kotlin Development Masterclass',
    category: 'mobile',
    image: '/images/kotlin.jpg',
    issuer: 'Udemy',
    year: '2024',
    hours: '50+ Hours',
    description:
      'Comprehensive course on Android app development using Kotlin, covering UI design, data persistence, networking, and app deployment.',
    tech: ['Kotlin', 'Android Studio', 'Mobile Development', 'UI/UX'],
    verify: 'https://www.udemy.com/certificate/UC-c05bfd05-f93c-4876-9b84-7fd8f10dc039/',
    download: '/kotlin.pdf',
    accent: '#7f52ff',
  },
];
