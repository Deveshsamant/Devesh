/**
 * Project catalogue for the Premium Themes module.
 *
 * Mirrors the data in the original Projects component, plus a few fields the
 * premium themes need that the original markup had hard-coded or implied:
 *   - `categoryLabel`  the human label the original derived with a ternary
 *   - `year` / `blurb` short-form copy for cramped layouts (game cards, chests,
 *                      memory nodes) where the full description will not fit
 *   - `accent`         a per-project hue so themes can tint per card
 *
 * `github`/`demo` of '#' means "not published yet" — themes must route those
 * through the coming-soon affordance rather than linking out, exactly as the
 * original did.
 */

export const categories = [
  { id: 'all', label: 'All Projects', icon: 'fas fa-th' },
  { id: 'ml', label: 'Machine Learning', icon: 'fas fa-brain' },
  { id: 'web', label: 'Web Development', icon: 'fas fa-laptop-code' },
  { id: 'mobile', label: 'Mobile Apps', icon: 'fas fa-mobile-alt' },
  { id: 'ai', label: 'AI & Automation', icon: 'fas fa-robot' },
];

export const categoryMeta = {
  ml: { label: 'Machine Learning', icon: 'fas fa-brain' },
  web: { label: 'Web Development', icon: 'fas fa-laptop-code' },
  mobile: { label: 'Mobile App', icon: 'fas fa-mobile-alt' },
  ai: { label: 'AI & Computer Vision', icon: 'fas fa-brain' },
};

export const projects = [
  {
    id: 'leetsync',
    title: 'LeetSync',
    category: 'web',
    categoryLabel: 'Chrome Extension',
    year: '2026',
    image: '/images/leetsync.webp',
    blurb: 'Chrome extension that auto-pushes accepted LeetCode solutions to GitHub.',
    description:
      'Chrome extension (Manifest V3) that watches LeetCode submissions in the background and, the moment one is accepted, pushes the code and full problem description to GitHub. It organises everything into a clean folder structure, generates a per-problem README with difficulty and runtime badges, and maintains a live progress dashboard — zero clicks, no copy-paste. Supports 15+ languages, and the GitHub token never leaves Chrome sync storage.',
    tech: ['JavaScript', 'Chrome MV3', 'GitHub API', 'GraphQL'],
    stats: [
      { icon: 'fas fa-bolt', text: 'Fully automatic' },
      { icon: 'fas fa-code', text: '15+ languages' },
    ],
    github: 'https://github.com/Deveshsamant/LeetSync',
    demo: 'https://chromewebstore.google.com/detail/leetsync-auto-push-leetco/neghhaodkpiafoalaeldhbnboncnalec',
    accent: '#ffa116',
  },
  {
    id: 'framex',
    title: 'FrameX',
    category: 'web',
    categoryLabel: 'Desktop App',
    year: '2026',
    image: '/images/framex.webp',
    blurb: 'Tauri and Rust media player with locally generated AI subtitles.',
    description:
      'Desktop media player built with Tauri, React and Vite, pairing a Rust backend with a glassmorphic dark UI. Playback runs on libmpv for professional-grade decoding. It generates English subtitles locally with OpenAI Whisper — no cloud keys, nothing leaves the machine — builds thumbnails for every file via FFmpeg, and fetches posters from TMDB only for Movies and Anime folders so personal recordings stay untouched. Remembers playback positions across a nested library.',
    tech: ['Tauri', 'Rust', 'TypeScript', 'React', 'libmpv'],
    stats: [
      { icon: 'fas fa-closed-captioning', text: 'Local AI subtitles' },
      { icon: 'fas fa-gauge-high', text: 'Native performance' },
    ],
    github: 'https://github.com/Deveshsamant/FrameX---Media-Player',
    // Portable Windows build rather than a hosted demo — a native media player
    // has nothing to run in a browser. Themes treat it as a live action.
    demo: '/installers/FrameX.zip',
    accent: '#a06bff',
  },
  {
    id: 'medical-chatbot',
    title: 'AI Medical Chatbot',
    category: 'ml',
    categoryLabel: 'Machine Learning',
    year: '2025',
    image: '/images/medical-chatbot.webp',
    blurb: 'Llama 2 7B fine-tuned on 120k medical Q&A pairs with QLoRA on a 6GB GPU.',
    description:
      'End-to-end QLoRA pipeline fine-tuning Llama 2 7B on roughly 120,000 medical Q&A pairs drawn from HealthCareMagic-100k, iCliniq and a custom set. 4-bit quantisation, gradient checkpointing and a paged 8-bit optimiser bring a ~14GB model down to about 4GB so it trains on a 6GB RTX 3050. Includes preprocessing, checkpointing, TensorBoard monitoring and both interactive and batch inference, with a local TinyLlama path for GPU-accelerated chat that needs no API keys. The dataset is published on Kaggle.',
    tech: ['Python', 'PyTorch', 'QLoRA', 'PEFT', 'Transformers'],
    stats: [
      { icon: 'fas fa-database', text: '120k Q&A pairs' },
      { icon: 'fas fa-microchip', text: 'Trains on 6GB VRAM' },
    ],
    github: 'https://github.com/Deveshsamant/Ai-Medical-Chatbot',
    demo: 'https://www.kaggle.com/datasets/deveshsamant/chat-medic',
    accent: '#34d399',
  },
  {
    id: 'mobile',
    title: 'Mobile Price Prediction',
    category: 'ml',
    categoryLabel: 'Machine Learning',
    year: '2024',
    image: '/images/mobile.jpg',
    blurb: 'Random Forest regressor that prices handsets from their spec sheet.',
    description:
      'Developed a machine learning model using Random Forest algorithm to predict mobile phone prices with 92% accuracy. The model analyzes various features like RAM, storage, camera specs, and brand.',
    tech: ['Python', 'Scikit-learn', 'Pandas', 'Streamlit'],
    stats: [
      { icon: 'fas fa-chart-line', text: '92% Accuracy' },
      { icon: 'fas fa-database', text: '10K+ Records' },
    ],
    github: 'https://github.com/Deveshsamant/Mobile-range-Prediction-using-Random-Forest',
    demo: 'https://mobile-price.streamlit.app/',
    accent: '#22d3ee',
  },
  {
    id: 'hand',
    title: 'Hand Gesture Recognition',
    category: 'ai',
    categoryLabel: 'AI & Computer Vision',
    year: '2024',
    image: '/images/hand.jpg',
    blurb: 'Real-time gesture classification over a webcam feed.',
    description:
      'Real-time hand gesture recognition system using OpenCV and MediaPipe. The system can detect and classify various hand gestures for interactive applications and accessibility features.',
    tech: ['Python', 'OpenCV', 'MediaPipe', 'NumPy'],
    stats: [
      { icon: 'fas fa-clock', text: 'Real-time' },
      { icon: 'fas fa-hand-paper', text: '10+ Gestures' },
    ],
    github: '#',
    demo: '#',
    accent: '#a855f7',
  },
  {
    id: 'movie',
    title: 'Movie Recommendation System',
    category: 'ml',
    categoryLabel: 'Machine Learning',
    year: '2023',
    image: '/images/movie.jpg',
    blurb: 'Content-based recommender ranking 5,000+ titles by cosine similarity.',
    description:
      'Content-based filtering recommendation system using cosine similarity. The system analyzes movie features and user preferences to suggest personalized movie recommendations.',
    tech: ['Python', 'Pandas', 'Scikit-learn', 'Flask'],
    stats: [
      { icon: 'fas fa-film', text: '5000+ Movies' },
      { icon: 'fas fa-star', text: 'High Accuracy' },
    ],
    github: '#',
    demo: '#',
    accent: '#f59e0b',
  },
  {
    id: 'portfolio',
    title: 'Space-Themed Portfolio',
    category: 'web',
    categoryLabel: 'Web Development',
    year: '2024',
    image: '/images/myphoto.jpg',
    blurb: 'This site — 30 themes, custom animations, and a robot assistant.',
    description:
      'A responsive, interactive portfolio website with space/gaming theme. Features custom animations, dark/light mode, and a robot assistant. Built with modern web technologies and best practices.',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Node.js'],
    stats: [
      { icon: 'fas fa-mobile-alt', text: 'Responsive' },
      { icon: 'fas fa-palette', text: 'Custom Theme' },
    ],
    github: 'https://github.com/Deveshsamant',
    demo: '/',
    accent: '#38bdf8',
  },
  {
    id: 'todo',
    title: 'Project-To-Do-Manager',
    category: 'web',
    categoryLabel: 'Web Development',
    year: '2023',
    image: '/images/Project-To-Do-Manager.png',
    blurb: 'Electron desktop app for per-project task boards with drag & drop.',
    description:
      'Desktop application built with Electron.js for organizing tasks within different projects. Features drag-and-drop functionality and dark/light themes.',
    tech: ['Electron.js', 'JavaScript', 'HTML', 'CSS'],
    stats: [
      { icon: 'fas fa-tasks', text: 'Task Management' },
      { icon: 'fas fa-sync', text: 'Drag & Drop' },
    ],
    github: 'https://github.com/Deveshsamant/Project-To-Do-Manager',
    demo: '#',
    accent: '#34d399',
  },
  {
    id: 'dockeep',
    title: 'DocKeep',
    category: 'mobile',
    categoryLabel: 'Mobile App',
    year: '2024',
    image: '/images/DocKeep.png',
    blurb: 'Offline-first Android vault for personal documents, built in Kotlin.',
    description:
      'Android application built with Kotlin for storing and organizing personal documents locally. Features Material Design and dark/light themes.',
    tech: ['Kotlin', 'XML', 'Room Database', 'Glide'],
    stats: [
      { icon: 'fas fa-file-alt', text: 'Document Storage' },
      { icon: 'fas fa-mobile-alt', text: 'Android App' },
    ],
    github: 'https://github.com/Deveshsamant/DocKeep',
    demo: '#',
    accent: '#f472b6',
  },
  {
    id: 'fileorganizer',
    title: 'FileOrganizer',
    category: 'web',
    categoryLabel: 'Web Development',
    year: '2023',
    image: '/images/FileOrganizer.png',
    blurb: 'Threaded Python/Tkinter tool that sorts a Windows drive for you.',
    description:
      'Desktop application built with Python for organizing and managing files on Windows systems. Features file browsing and advanced sorting.',
    tech: ['Python', 'Tkinter', 'FFmpeg', 'Threading'],
    stats: [
      { icon: 'fas fa-folder-open', text: 'File Management' },
      { icon: 'fas fa-sort', text: 'Advanced Sorting' },
    ],
    github: 'https://github.com/Deveshsamant/FileOrganizer',
    accent: '#818cf8',
    demo: '#',
  },
];

/** True when a link points at real, published content. */
export const isLive = (href) => Boolean(href) && href !== '#';

export const filterProjects = (categoryId) =>
  categoryId === 'all' ? projects : projects.filter((p) => p.category === categoryId);
