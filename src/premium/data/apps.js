/**
 * Downloadable applications, mirroring the original My Apps page.
 *
 * `href` values are already percent-encoded because the files live in
 * directories with spaces in their names under /public.
 */

export const apps = [
  {
    id: 'framex',
    title: 'FrameX Media Player',
    platform: 'Windows',
    platformIcon: 'fas fa-desktop',
    type: 'ZIP',
    version: '1.0.0',
    size: '95.5 MB',
    image: '/images/framex.webp',
    description:
      'Portable build of the Tauri media player — no installer needed. Unzip and run tauri-appframe-x.exe. Bundles libmpv for playback; AI subtitle generation additionally needs Python, FFmpeg and openai-whisper on your PATH.',
    features: ['Portable', 'libmpv Playback', 'Local AI Subtitles', 'TMDB Posters'],
    href: '/installers/FrameX.zip',
    accent: '#a06bff',
  },
  {
    id: 'dockeep',
    title: 'DocKeep',
    platform: 'Android',
    platformIcon: 'fas fa-mobile-alt',
    type: 'APK',
    version: '1.0.0',
    size: '9.4 MB',
    image: '/images/DocKeep.png',
    description:
      'Android application built with Kotlin for storing and organizing personal documents locally. Features Material Design and dark/light themes.',
    features: ['Document Storage', 'Material Design', 'Dark/Light Themes', 'Local Storage'],
    href: '/installers/app%20installer/DocKeep.apk',
    accent: '#f472b6',
  },
  {
    id: 'fileorganizer',
    title: 'FileOrganizer',
    platform: 'Windows',
    platformIcon: 'fas fa-desktop',
    type: 'EXE',
    version: '1.0.0',
    size: '34.6 MB',
    image: '/images/FileOrganizer.png',
    description:
      'Desktop application built with Python for organizing and managing files on Windows systems. Features file browsing and advanced sorting.',
    features: ['File Management', 'Advanced Sorting', 'File Browsing', 'Windows Integration'],
    href: '/installers/windows%20installer/FileOrganizer.exe',
    accent: '#818cf8',
  },
  {
    id: 'projecttodo',
    title: 'Project To-Do Manager',
    platform: 'Windows',
    platformIcon: 'fas fa-desktop',
    type: 'EXE',
    version: '1.0.0',
    size: '72.5 MB',
    image: '/images/Project-To-Do-Manager.png',
    description:
      'Desktop application built with Electron.js for organizing tasks within different projects. Features drag-and-drop functionality and dark/light themes.',
    features: ['Task Management', 'Drag & Drop', 'Project Organization', 'Dark/Light Themes'],
    href: '/installers/windows%20installer/Project%20To-Do%20Manager%20Setup%201.0.0.exe',
    accent: '#34d399',
  },
];
