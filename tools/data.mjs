// Single source of truth for the profile README visuals.
// Edit copy here, then run:  npm run build   (from tools/)

export const profile = {
  name: 'Divya Javiya',
  handle: 'DivyaJaviya01',
  role: 'Creative Developer',
  tagline: 'from the first sketch to the final launch.',
  motto: 'curious by nature · coder by choice · engineer by vision',
  portfolio: 'https://divya-javiya.divyajaviya.workers.dev/',
  email: 'divya.javiya01@gmail.com',
  linkedin: 'https://www.linkedin.com/in/divya-javiya-b22b6b3a6',
  github: 'https://github.com/DivyaJaviya01',
  year: '2026',
};

export const ACCENTS = {
  orange: '#ff6a2b',
  amber: '#ffc23d',
  cyan: '#3dd9ff',
  lime: '#c6ff3d',
};

// Six featured projects (2-col portfolio "poster rows", 1200×260 each).
export const projects = [
  {
    slug: 'farlane', index: '01', title: 'FARLANE', type: '3D BROWSER GAME', tag: 'IN PROGRESS', accent: 'orange', art: 'drive',
    tagline: 'A city to drive, day and night.',
    desc: 'An open-world harbour city in the browser — full day/night cycle, drift handling, real-time shadows and reflections on WebGPU.',
    tech: ['TypeScript', 'Three.js', 'WebGPU'],
    repo: 'https://github.com/DivyaJaviya01/FARLANE', repoTxt: 'github.com/DivyaJaviya01/FARLANE',
  },
  {
    slug: 'transitops', index: '02', title: 'TRANSITOPS', type: 'FULL-STACK PLATFORM', tag: 'HACKATHON 2026', accent: 'amber', art: 'route',
    tagline: 'The whole fleet, one screen.',
    desc: 'Fleet, drivers, trip dispatch, maintenance and expenses with live operational insights. Built for Odoo Hackathon 2026.',
    tech: ['React', 'Node.js', 'Prisma', 'MySQL'],
    repo: 'https://github.com/DivyaJaviya01/transitops', repoTxt: 'github.com/DivyaJaviya01/transitops',
  },
  {
    slug: 'intervio', index: '03', title: 'INTERVIO', type: 'WEB PLATFORM', tag: 'FEATURED', accent: 'cyan', art: 'portal',
    tagline: 'Every student deserves a shot.',
    desc: "RK University's placement portal — drives, applications, aptitude prep and results in one clean dashboard for students.",
    tech: ['PHP', 'MySQL', 'Bootstrap'],
    repo: 'https://github.com/DivyaJaviya01/Intervio', repoTxt: 'github.com/DivyaJaviya01/Intervio',
  },
  {
    slug: 'hotspot-chat', index: '04', title: 'HOTSPOT CHAT', type: 'MOBILE APP', tag: 'POPULAR', accent: 'lime', art: 'chat',
    tagline: 'No internet. No problem.',
    desc: 'Offline peer-to-peer chat over a local hotspot. React Native app with a native Android WebSocket server — no internet needed.',
    tech: ['React Native', 'WebSockets', 'TypeScript'],
    repo: 'https://github.com/DivyaJaviya01/HotspotChat', repoTxt: 'github.com/DivyaJaviya01/HotspotChat',
  },
  {
    slug: 'pitch-crucible', index: '05', title: 'PITCH CRUCIBLE', type: 'AI SAAS', tag: null, accent: 'orange', art: 'crucible',
    tagline: 'Your idea. On trial.',
    desc: "An adversarial AI boardroom that cross-examines your idea's feasibility, UX and security before you spend a dime on code.",
    tech: ['Next.js', 'TypeScript', 'AI'],
    repo: 'https://github.com/DivyaJaviya01/Pitch-Crucible', repoTxt: 'github.com/DivyaJaviya01/Pitch-Crucible',
  },
  {
    slug: 'quantum-logistics', index: '06', title: 'QUANTUM LOGISTICS', type: 'RESEARCH', tag: null, accent: 'cyan', art: 'atom',
    tagline: 'Every route, raced.',
    desc: 'Quantum-inspired route optimisation — five solvers, from brute force to genetic algorithms to QAOA, raced fairly on 195 maps.',
    tech: ['Python', 'NumPy', 'Streamlit', 'QAOA'],
    repo: 'https://github.com/DivyaJaviya01/quantum-logistics', repoTxt: 'github.com/DivyaJaviya01/quantum-logistics',
  },
];

// Toolkit rows for assets/stack.svg — [label, simple-icons slug]
export const stack = [
  { label: 'LANGUAGES', accent: 'orange', items: [['C', 'c'], ['Java', 'openjdk'], ['Python', 'python'], ['JavaScript', 'javascript'], ['TypeScript', 'typescript'], ['PHP', 'php'], ['Dart', 'dart'], ['Kotlin', 'kotlin']] },
  { label: 'FRONTEND', accent: 'amber', items: [['React', 'react'], ['Next.js', 'nextdotjs'], ['Tailwind CSS', 'tailwindcss'], ['Bootstrap', 'bootstrap'], ['jQuery', 'jquery'], ['Vite', 'vite'], ['HTML5', 'html5'], ['CSS3', 'css']] },
  { label: 'MOBILE', accent: 'lime', items: [['React Native', 'react'], ['Expo', 'expo'], ['Flutter', 'flutter'], ['Android', 'android']] },
  { label: 'BACKEND & DATA', accent: 'cyan', items: [['Node.js', 'nodedotjs'], ['.NET', 'dotnet'], ['Prisma', 'prisma'], ['MySQL', 'mysql'], ['Streamlit', 'streamlit'], ['Jupyter', 'jupyter']] },
  { label: 'AI · 3D · TOOLS', accent: 'orange', items: [['NumPy', 'numpy'], ['Three.js', 'threedotjs'], ['WebGPU', 'webgpu'], ['Unity', 'unity'], ['Git', 'git'], ['GitHub', 'github'], ['Postman', 'postman'], ['Figma', 'figma']] },
];

export const journey = [
  { year: '2024', title: 'Spawned', text: 'First lines of HTML and CSS. Hooked on building things for the web.', state: 'done' },
  { year: '2024–25', title: 'Full-stack unlocked', text: 'JavaScript, PHP and databases. First complete applications.', state: 'done' },
  { year: '2025–26', title: 'Real-world missions', text: 'RK University Placement Portal and client applications.', state: 'done' },
  { year: 'NOW', title: 'Leveling up', text: 'AI tools, 3D on the web, mobile apps and game development.', state: 'now' },
];

export const moreRepos = [
  ['Mentoria', 'https://github.com/DivyaJaviya01/Mentoria'],
  ['BuildEx', 'https://github.com/DivyaJaviya01/BuildEx_app'],
  ['ScanPay', 'https://github.com/DivyaJaviya01/ScanPay'],
  ['Context Finder', 'https://github.com/DivyaJaviya01/ctx--context-finder'],
  ['ARISE', 'https://github.com/DivyaJaviya01/Arise-Releases'],
  ['Tic-Tac-Toe', 'https://github.com/DivyaJaviya01/tic-tac-toe'],
];
