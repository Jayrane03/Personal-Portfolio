import budget1200 from '../assets/Images/optimized/budget-1200.webp';
import budget640 from '../assets/Images/optimized/budget-640.webp';
import brainBoost1200 from '../assets/Images/optimized/brain-boost-1200.webp';
import brainBoost640 from '../assets/Images/optimized/brain-boost-640.webp';
import crudMern1200 from '../assets/Images/optimized/crud-mern-1200.webp';
import crudMern640 from '../assets/Images/optimized/crud-mern-640.webp';
import trainWithUs1200 from '../assets/Images/optimized/train-with-us-1200.webp';
import trainWithUs640 from '../assets/Images/optimized/train-with-us-640.webp';
import hotelMenu1200 from '../assets/Images/optimized/hotel-menu-1200.webp';
import hotelMenu640 from '../assets/Images/optimized/hotel-menu-640.webp';
import todoList1200 from '../assets/Images/optimized/todo-list-1200.webp';
import todoList640 from '../assets/Images/optimized/todo-list-640.webp';
import snakeGame1200 from '../assets/Images/optimized/snake-game-1200.webp';
import snakeGame640 from '../assets/Images/optimized/snake-game-640.webp';
import jayAvatar from '../assets/Images/optimized/jay-avatar.webp';
import resumePdf from '../assets/Docs/Resume_Jay_04.pdf';
import awsCertIcon from '../assets/Images/certIcons/aws.png';
import reactCertIcon from '../assets/Images/certIcons/react.png';
import javaCertIcon from '../assets/Images/certIcons/java.png';

export const PERSONAL_INFO = {
  name: 'Jay Rane',
  role: 'Full-Stack Developer & Freelance Web Architect',
  shortRole: 'Software Developer',
  location: 'Mumbai, Maharashtra, India',
  email: 'jayrane53@gmail.com',
  phoneDisplay: '+91 91375 32658',
  phoneRaw: '919137532658',
  whatsappBase: 'https://wa.me/919137532658',
  website: 'https://developwithme.netlify.app/',
  formspreeEndpoint: 'https://formspree.io/f/xpzejzwd',
  avatar: jayAvatar,
  resumeUrl: resumePdf,
  bio: 'MCA Computer Science candidate at VESIT Chembur with hands-on full-stack engineering across the MERN ecosystem. I partner with founders, businesses, and product teams to design fast websites, scalable web applications, and custom internal systems.',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Jayrane03', id: 'github' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/jayrane03', id: 'linkedin' },
    { label: 'Instagram', href: 'https://www.instagram.com/__jay__3__5/', id: 'instagram' },
    { label: 'Twitter', href: 'https://twitter.com/JayRane51855268', id: 'twitter' },
  ],
};

export const ARCHITECTURE_LAYERS = [
  {
    id: 'frontend',
    code: 'L01',
    title: 'Frontend Interface',
    subtitle: 'React.js · Tailwind · Responsive UI',
    latency: '< 100ms interaction',
    summary: 'Converts visitor attention into action with semantic markup, fluid layouts across mobile and 4K displays, and fast client routing.',
    businessBenefit: 'Higher visitor retention, stronger brand credibility, and measurable conversion uplift on landing and product pages.',
    stack: ['React.js', 'HTML5 / CSS3', 'Tailwind CSS', 'Bootstrap'],
    responsibilities: [
      'Component-driven UI architecture with predictable state',
      'Accessible forms, validation, and responsive breakpoints',
      'Optimized media loading and minimal main-thread blocking',
    ],
  },
  {
    id: 'auth',
    code: 'L02',
    title: 'Auth & Access Control',
    subtitle: 'JWT · Role-Based Permissions',
    latency: 'Stateless verification',
    summary: 'Protects customer accounts, admin dashboards, and private business workflows with structured role-based access rules.',
    businessBenefit: 'Separates public users, staff, and administrators safely so sensitive operations stay locked down.',
    stack: ['Role-Based Access', 'Session / Token Guard', 'Protected Routes'],
    responsibilities: [
      'Authentication flows for multi-user applications',
      'Role checks before sensitive read/write endpoints',
      'Input sanitization and validation at boundary layers',
    ],
  },
  {
    id: 'api',
    code: 'L03',
    title: 'API & Business Logic',
    subtitle: 'Node.js · Express.js · REST',
    latency: 'Modular endpoints',
    summary: 'Orchestrates application rules, payment/form integrations, and clean REST APIs connecting your frontend to persistent storage.',
    businessBenefit: 'Automates manual workflows and lets web, mobile, and admin tools share a single reliable source of truth.',
    stack: ['Node.js', 'Express.js', 'REST APIs', 'Third-Party Integrations'],
    responsibilities: [
      'Structured CRUD controllers and middleware pipelines',
      'Third-party webhook, email, and analytics integration',
      'Predictable error handling and status responses',
    ],
  },
  {
    id: 'database',
    code: 'L04',
    title: 'Database & Analytics',
    subtitle: 'MongoDB · Structured Schemas',
    latency: 'Indexed queries',
    summary: 'Stores user records, orders, financial transactions, and media references cleanly with aggregations for charts and reporting.',
    businessBenefit: 'Turns raw daily activity into clear financial summaries, customer insights, and searchable records.',
    stack: ['MongoDB', 'Schema Design', 'Aggregations', 'LocalStorage Sync'],
    responsibilities: [
      'Normalized document models for users, tasks, and budgets',
      'Category-wise summaries and dashboard data pipelines',
      'Reliable persistence with image/file reference handling',
    ],
  },
  {
    id: 'deploy',
    code: 'L05',
    title: 'Cloud Deployment & CI',
    subtitle: 'Git · Netlify · Render',
    latency: 'Automated builds',
    summary: 'Ships production builds to edge CDNs and cloud app servers with environment separation and clean version history.',
    businessBenefit: 'Fast global load times, zero-fuss updates when features evolve, and dependable uptime for live customers.',
    stack: ['Git & GitHub', 'Netlify', 'Render', 'Vite Bundling'],
    responsibilities: [
      'Separate frontend edge hosting and backend API deployment',
      'Cache headers, asset optimization, and clean SEO metadata',
      'Versioned releases via GitHub workflows',
    ],
  },
];

export const SERVICES = [
  {
    id: 'business-web',
    tag: 'Commercial Presence',
    title: 'Business Website Development',
    outcome: 'Establish immediate trust with customers and turn local or global visitors into qualified inquiries.',
    deliverables: ['Custom responsive design', 'SEO & Google-ready structure', 'WhatsApp & lead capture'],
    timeline: '1–3 Weeks',
    projectType: 'Business Website',
  },
  {
    id: 'landing-pages',
    tag: 'Campaign Focus',
    title: 'High-Converting Landing Pages',
    outcome: 'Focused single-goal pages engineered for ad campaigns, product launches, and waitlist signups.',
    deliverables: ['Clear messaging hierarchy', 'Fast sub-2s load time', 'Analytics & form tracking'],
    timeline: '5–10 Days',
    projectType: 'Landing Page',
  },
  {
    id: 'fullstack-mern',
    tag: 'Custom Software',
    title: 'Full-Stack Web Applications',
    outcome: 'End-to-end React, Node.js, Express, and MongoDB platforms built around your exact business workflow.',
    deliverables: ['User accounts & roles', 'REST API & database', 'Interactive dashboards'],
    timeline: '3–6 Weeks',
    projectType: 'Full-Stack Web App',
  },
  {
    id: 'ecommerce',
    tag: 'Online Revenue',
    title: 'E-Commerce Websites',
    outcome: 'Clean storefronts with product filtering, cart management, and smooth checkout journeys on mobile and desktop.',
    deliverables: ['Product catalog & filters', 'Cart & order flow', 'Inventory management'],
    timeline: '2–5 Weeks',
    projectType: 'E-Commerce Store',
  },
  {
    id: 'admin-panels',
    tag: 'Operations',
    title: 'Custom Admin Panels',
    outcome: 'Replace messy spreadsheets with tailored internal portals to manage users, content, and daily approvals.',
    deliverables: ['Role-based access control', 'CRUD data tables & uploads', 'Visual KPI charts'],
    timeline: '2–4 Weeks',
    projectType: 'Admin Panel / CRM',
  },
  {
    id: 'crm-erp',
    tag: 'Scale Operations',
    title: 'CRM & ERP Systems',
    outcome: 'Centralize leads, invoices, client pipelines, and team tasks into one custom system built for your staff.',
    deliverables: ['Lead & stage tracking', 'Multi-department views', 'Automated summaries'],
    timeline: '4–8 Weeks',
    projectType: 'Admin Panel / CRM',
  },
  {
    id: 'redesign',
    tag: 'Modernization',
    title: 'Website Redesign & Speedup',
    outcome: 'Transform dated, slow websites into modern, mobile-first digital experiences without losing your brand.',
    deliverables: ['UI/UX overhaul', 'Asset & bundle compression', 'Accessibility & SEO fixes'],
    timeline: '1–2 Weeks',
    projectType: 'Website Redesign',
  },
  {
    id: 'api-integration',
    tag: 'Connectivity',
    title: 'API Integration',
    outcome: 'Connect your site or app cleanly to payment gateways, email services, CRMs, or external data providers.',
    deliverables: ['REST & webhook wiring', 'Error-resilient handlers', 'Clean documentation'],
    timeline: '3–7 Days',
    projectType: 'Full-Stack Web App',
  },
  {
    id: 'maintenance',
    tag: 'Reliability',
    title: 'Website Maintenance',
    outcome: 'Ongoing updates, bug fixes, dependency hygiene, and feature iterations so your business stays online smoothly.',
    deliverables: ['Performance monitoring', 'Content & UI updates', 'Security & backup checks'],
    timeline: 'Monthly Retainer',
    projectType: 'Maintenance & Updates',
  },
];

export const PROJECTS = [
  {
    id: 'budget-ai',
    title: 'BudgetAI',
    subtitle: 'Personal & Multi-Role Finance Tracker',
    category: 'mern',
    categoryLabel: 'MERN Stack App',
    featured: true,
    image1200: budget1200,
    image640: budget640,
    width: 1200,
    height: 579,
    liveUrl: 'https://budget-tracker-frontend-ijfx.onrender.com/',
    githubUrl: 'https://github.com/Jayrane03',
    summary:
      'A full-stack MERN financial tracking platform supporting user authentication, role-based access, and interactive category-wise expense visualizations.',
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Interactive Charts', 'Auth & RBAC'],
    problem:
      'Individuals and small teams often lose visibility into recurring spending when tracking income and expenses across disconnected spreadsheets.',
    solution:
      'Engineered a unified MERN application with authenticated user workspaces, role-based permissions, and category-wise visual summaries.',
    implementation:
      'Built React interactive chart views connected to Express REST endpoints and MongoDB schemas for categorized income/expense tracking, structured for future AI insights.',
    businessValue:
      'Enables clearer cashflow decisions at a glance while keeping financial records isolated and secure per user role.',
  },
  {
    id: 'brain-boost',
    title: 'Brain Boost',
    subtitle: 'MERN Stack Education Platform',
    category: 'mern',
    categoryLabel: 'MERN Stack App',
    featured: true,
    image1200: brainBoost1200,
    image640: brainBoost640,
    width: 1200,
    height: 555,
    liveUrl: 'https://brain-boost-1.onrender.com/',
    githubUrl: 'https://github.com/Jayrane03',
    summary:
      'An online education platform built on the MERN stack to organize structured learning modules, student access, and interactive study workflows.',
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Render'],
    problem:
      'Learners struggle when course materials, topic navigation, and structured learning paths are scattered across static links.',
    solution:
      'Created a centralized full-stack learning hub with structured content organization and responsive access across desktop and mobile devices.',
    implementation:
      'Developed modular React UI views paired with a Node/Express API and MongoDB persistence deployed on Render.',
    businessValue:
      'Demonstrates scalable EdTech architecture capable of supporting course catalogs, student workflows, and future assessment modules.',
  },
  {
    id: 'mern-crud',
    title: 'MERN Stack CRUD Studio',
    subtitle: 'Full-Stack Records & Media Upload App',
    category: 'mern',
    categoryLabel: 'MERN Stack App',
    featured: false,
    image1200: crudMern1200,
    image640: crudMern640,
    width: 1200,
    height: 567,
    liveUrl: null,
    githubUrl: 'https://github.com/Jayrane03',
    summary:
      'Full MERN stack Create-Read-Update-Delete application featuring image upload capability and clean record management.',
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Image Upload'],
    problem:
      'Businesses need fast, dependable internal interfaces to create, edit, and attach media to catalog or customer entries.',
    solution:
      'Implemented a complete CRUD workflow with multipart image uploads and instant UI state updates.',
    implementation:
      'Connected React forms and preview cards to Express upload endpoints and MongoDB document persistence.',
    businessValue:
      'Serves as a proven architectural blueprint for custom admin panels, inventory systems, and directory apps.',
  },
  {
    id: 'train-with-us',
    title: 'Train With Us',
    subtitle: 'Online Fitness Package & Storefront',
    category: 'website',
    categoryLabel: 'Commercial Web',
    featured: true,
    image1200: trainWithUs1200,
    image640: trainWithUs640,
    width: 1200,
    height: 615,
    liveUrl: 'https://fitnesspackage.000webhostapp.com/login2.php',
    githubUrl: 'https://github.com/Jayrane03',
    summary:
      'BCA Final Year Project combining a structured fitness program portal, exercise modules, and integrated storefront features.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Responsive UI', 'E-Commerce Flow'],
    problem:
      'Fitness clients needed one destination to explore guided workout routines while browsing and purchasing fitness gear.',
    solution:
      'Designed and built an integrated fitness portal combining exercise guidance with store and account modules.',
    implementation:
      'Crafted responsive multi-section layouts focused on visual clarity, navigation flow, and core e-commerce user journeys.',
    businessValue:
      'Shows how service brands can pair educational content with direct product sales in one cohesive site.',
  },
  {
    id: 'hotel-menu',
    title: 'Hotel Menu',
    subtitle: 'Interactive React Dining Catalog',
    category: 'website',
    categoryLabel: 'React Web App',
    featured: false,
    image1200: hotelMenu1200,
    image640: hotelMenu640,
    width: 1200,
    height: 590,
    liveUrl: 'https://menuforhotel.netlify.app/',
    githubUrl: 'https://github.com/Jayrane03',
    summary:
      'A fast React application for hospitality menus with instant category filtering and clean dish presentation.',
    stack: ['React.js', 'CSS3', 'State Filtering', 'Netlify'],
    problem:
      'Static PDF restaurant menus are frustrating to pinch-and-zoom on mobile phones and slow down ordering decisions.',
    solution:
      'Built an interactive React digital menu allowing diners to filter meal categories smoothly in a single tap.',
    implementation:
      'Componentized dish cards powered by dynamic React state filtering and deployed via Netlify CDN.',
    businessValue:
      'Improves mobile guest experience and works immediately as a QR-code table menu for cafes and restaurants.',
  },
  {
    id: 'task-manager',
    title: 'Task Manager / My To-Do List',
    subtitle: 'Stage & Priority Productivity App',
    category: 'website',
    categoryLabel: 'Web App',
    featured: false,
    image1200: todoList1200,
    image640: todoList640,
    width: 1200,
    height: 673,
    liveUrl: 'https://add-your-doing.netlify.app/',
    githubUrl: 'https://github.com/Jayrane03',
    summary:
      'Browser-based task manager supporting task stages, priority organization, and instant LocalStorage persistence.',
    stack: ['JavaScript', 'HTML5', 'CSS3', 'LocalStorage', 'Netlify'],
    problem:
      'Quick daily task tracking shouldn’t require creating an account or waiting on slow server roundtrips.',
    solution:
      'Built a responsive JavaScript task workflow that organizes items by stage and priority with zero-latency LocalStorage saving.',
    implementation:
      'Vanilla JS DOM orchestration synchronized with browser LocalStorage so tasks persist across refreshes.',
    businessValue:
      'Delivers instant offline-capable utility with zero backend overhead.',
  },
  {
    id: 'snake-game',
    title: 'Classic Snake Arcade',
    subtitle: 'Desktop & Touch Responsive Game',
    category: 'games',
    categoryLabel: 'Interactive Game',
    featured: false,
    image1200: snakeGame1200,
    image640: snakeGame640,
    width: 1200,
    height: 592,
    liveUrl: 'https://websnakegame2.netlify.app/',
    githubUrl: 'https://github.com/Jayrane03',
    summary:
      'Core JavaScript Snake game supporting keyboard arrow navigation on desktop and touch controls on mobile screens.',
    stack: ['Core JavaScript', 'HTML5', 'CSS Grid', 'Netlify'],
    problem:
      'Many browser arcade clones break on mobile viewports due to keyboard-only event listeners.',
    solution:
      'Engineered dual input handling with keyboard arrow keys and responsive mobile directional controls.',
    implementation:
      'Implemented game-loop timing, collision detection, food spawning, and score tracking in pure JavaScript.',
    businessValue:
      'Demonstrates strong command of core JavaScript timing loops, state management, and cross-device input.',
  },
];

export const SKILL_GROUPS = [
  {
    id: 'frontend',
    label: 'Frontend Architecture',
    accent: 'primary',
    skills: [
      { name: 'React.js', projects: ['budget-ai', 'brain-boost', 'mern-crud', 'hotel-menu'], note: 'Component systems, hooks, filtering, dashboards' },
      { name: 'JavaScript (ES6+)', projects: ['budget-ai', 'brain-boost', 'task-manager', 'snake-game'], note: 'Async APIs, DOM, state & game loops' },
      { name: 'HTML5 & CSS3', projects: ['train-with-us', 'hotel-menu', 'task-manager'], note: 'Semantic markup, responsive Grid & Flexbox' },
      { name: 'Tailwind CSS & Bootstrap', projects: ['budget-ai', 'brain-boost'], note: 'Rapid UI prototyping & design consistency' },
    ],
  },
  {
    id: 'backend',
    label: 'Backend & APIs',
    accent: 'secondary',
    skills: [
      { name: 'Node.js', projects: ['budget-ai', 'brain-boost', 'mern-crud'], note: 'Server runtime & async request handling' },
      { name: 'Express.js', projects: ['budget-ai', 'brain-boost', 'mern-crud'], note: 'REST APIs, auth middleware & file uploads' },
      { name: 'Java', projects: [], note: 'OOP fundamentals & NPTEL certified programming' },
    ],
  },
  {
    id: 'data-cloud',
    label: 'Database & Cloud Delivery',
    accent: 'tertiary',
    skills: [
      { name: 'MongoDB', projects: ['budget-ai', 'brain-boost', 'mern-crud'], note: 'Document schemas, aggregations & user data' },
      { name: 'Git & GitHub', projects: ['budget-ai', 'brain-boost', 'hotel-menu'], note: 'Version control & clean branch history' },
      { name: 'Netlify & Render', projects: ['budget-ai', 'brain-boost', 'hotel-menu', 'task-manager', 'snake-game'], note: 'Frontend edge CDN & backend cloud hosting' },
    ],
  },
];

export const EDUCATION_TIMELINE = [
  {
    period: '2024 – Present',
    degree: 'MCA — Computer Science',
    institution: "Vivekanand Education Society's Institute of Technology (VESIT), Chembur",
    detail: 'Advancing software architecture, full-stack systems engineering, and AI-assisted web applications.',
    score: 'Pursuing',
  },
  {
    period: '2020 – 2023',
    degree: 'BCA — Computer Science',
    institution: 'Tilak Maharashtra Vidyapeeth, Pune',
    detail: 'Core computer science foundations, database management, web technologies, and Train With Us final-year project.',
    score: 'CGPA: 7.7',
  },
  {
    period: '2018 – 2020',
    degree: 'HSC — Commerce',
    institution: 'Rizvi College, Mumbai (Maharashtra State Board)',
    detail: 'Business & accounting fundamentals supporting real-world e-commerce and FinTech product understanding.',
    score: '70.77%',
  },
  {
    period: '2018',
    degree: 'SSC — Secondary School',
    institution: 'K.E.S High School, Maharashtra Board',
    detail: 'Strong academic foundation in mathematics and sciences.',
    score: '81.40%',
  },
];

export const CERTIFICATIONS = [
  {
    title: 'Advanced React.js',
    issuer: 'Meta via Coursera',
    date: 'May 22, 2024',
    icon: reactCertIcon,
    alt: 'Meta React Certification',
    verifyUrl: 'https://www.coursera.org/account/accomplishments/verify/HNNGPASES94R',
    focus: 'Advanced component patterns, hooks, rendering performance, and testing.',
  },
  {
    title: 'AWS Academy Machine Learning Foundations',
    issuer: 'Amazon Web Services Training & Certification',
    date: 'April 15, 2025',
    icon: awsCertIcon,
    alt: 'AWS Academy Certification',
    verifyUrl: 'https://www.credly.com/badges/a79bccbe-9266-48ac-a000-54b1131e4413/public_url',
    focus: 'Cloud ML concepts, model workflows, and AI integration readiness.',
  },
  {
    title: 'Programming in Java',
    issuer: 'NPTEL — IIT Kharagpur',
    date: 'Jan – Apr 2025',
    icon: javaCertIcon,
    alt: 'NPTEL Java Certification',
    verifyUrl: 'https://drive.google.com/file/d/1roq9ZsmSFb1S_Kx3822ObUtczj8jq3Xd/view',
    focus: 'Object-oriented design, data structures, and robust backend logic.',
  },
];

/* Configurable Pricing Rules for "Build Your Project" Estimator — Affordable Solo Freelancer Rates */
export const SERVICE_PACKAGES = [
  {
    id: 'basic-starter',
    tier: 'Basic Package',
    title: 'Starter Website / Landing Page',
    priceInr: '₹2,500 – ₹4,000',
    priceUsd: '$30 – $50',
    delivery: '4–6 Days',
    summary: 'Ideal for individuals, local shops, and startups launching an affordable online presence.',
    features: [
      '1–3 responsive pages (Mobile + Desktop)',
      'WhatsApp & contact form lead capture',
      'Clean SEO metadata & fast loading',
    ],
    preset: {
      projectType: 'landing',
      pageScale: 'small',
      modules: ['api'],
      timeline: 'standard',
    },
  },
  {
    id: 'medium-growth',
    tier: 'Medium Package (Popular)',
    title: 'Business Website / Storefront',
    priceInr: '₹5,500 – ₹8,500',
    priceUsd: '$65 – $100',
    delivery: '7–14 Days',
    summary: 'Built for growing businesses needing multi-page presence, database records, or basic admin.',
    features: [
      '4–7 custom pages or dynamic menu/catalog',
      'Database + inquiry / order management',
      'Dark/Light UI, animations & speed tuning',
    ],
    preset: {
      projectType: 'business',
      pageScale: 'medium',
      modules: ['database', 'api'],
      timeline: 'standard',
    },
  },
  {
    id: 'pro-fullstack',
    tier: 'Custom Full-Stack',
    title: 'MERN App / Admin & CRM',
    priceInr: '₹10,000 – ₹15,000',
    priceUsd: '$120 – $180',
    delivery: '2–3 Weeks',
    summary: 'Complete web application with user login, role-based access, dashboards, and MongoDB API.',
    features: [
      'React frontend + Node/Express + MongoDB',
      'User authentication & admin portal',
      'Charts, CRUD workflows & cloud deploy',
    ],
    preset: {
      projectType: 'webapp',
      pageScale: 'medium',
      modules: ['admin', 'database', 'auth'],
      timeline: 'flexible',
    },
  },
];

export const PROJECT_TYPES = [
  { id: 'landing', label: 'Basic Landing Page', baseInr: 2000, desc: 'Single-goal conversion page' },
  { id: 'business', label: 'Medium Business Site', baseInr: 4500, desc: 'Multi-page brand presence' },
  { id: 'ecommerce', label: 'E-Commerce Store', baseInr: 7500, desc: 'Catalog, cart & checkout' },
  { id: 'webapp', label: 'Full-Stack Web App', baseInr: 9500, desc: 'Custom MERN application' },
  { id: 'crm', label: 'Admin Panel / CRM', baseInr: 10500, desc: 'Internal business portal' },
];

export const PAGE_SCALES = [
  { id: 'small', label: '1–3 Pages (Basic)', addInr: 0 },
  { id: 'medium', label: '4–7 Pages (Medium)', addInr: 1500 },
  { id: 'large', label: '8+ Pages / Multi-Module', addInr: 3500 },
];

export const PROJECT_MODULES = [
  { id: 'admin', label: 'Basic Admin Panel', addInr: 2500, layer: 'Dashboard UI' },
  { id: 'database', label: 'Database & REST API', addInr: 2000, layer: 'MongoDB + Express' },
  { id: 'auth', label: 'User Auth & Roles', addInr: 1500, layer: 'JWT / RBAC' },
  { id: 'ecommerce', label: 'Cart & Payment Flow', addInr: 2500, layer: 'Checkout Flow' },
  { id: 'api', label: 'WhatsApp / 3rd-Party API', addInr: 800, layer: 'External Hooks' },
  { id: 'ai', label: 'Analytics / Charts', addInr: 1800, layer: 'Insights Engine' },
];

export const TIMELINES = [
  { id: 'flexible', label: 'Flexible (2–3 Weeks)', multiplier: 1.0 },
  { id: 'standard', label: 'Standard (7–12 Days)', multiplier: 1.05 },
  { id: 'express', label: 'Priority Express (3–5 Days)', multiplier: 1.15 },
];

export const DEFAULT_DOCUMENTS = [
  {
    id: 'resume-primary',
    title: 'Jay Rane — Full-Stack Developer Resume',
    category: 'Resume',
    url: resumePdf,
    fileName: 'Jay_Rane_Resume.pdf',
    isPrimaryResume: true,
    updatedAt: '2026-12-07',
  },
];
