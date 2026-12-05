export const skillsData = [
  {
    category: "Languages",
    icon: "fas fa-code",
    accentClass: "lang-accent",
    skills: [
      { name: "Python", icon: "fab fa-python", color: "#3776AB" },
      { name: "Java", icon: "fab fa-java", color: "#ED8B00" },
      { name: "C++", icon: "fas fa-code", color: "#00599C" },
      { name: "C#", icon: "fas fa-hashtag", color: "#239120" },
      { name: "JavaScript", icon: "fab fa-js", color: "#F7DF1E", bg: "#000" },
      { name: "TypeScript", icon: "fas fa-code", color: "#3178C6" }
    ]
  },
  {
    category: "Backend",
    icon: "fas fa-server",
    accentClass: "backend-accent",
    skills: [
      { name: "Flask", icon: "fas fa-flask", color: "#008080" },
      { name: "Spring Boot", icon: "fas fa-leaf", color: "#6DB33F" },
      { name: "SQLAlchemy", icon: "fas fa-database", color: "#D7001E" },
      { name: "Node.js", icon: "fab fa-node-js", color: "#339933" }
    ]
  },
  {
    category: "Frontend",
    icon: "fas fa-laptop-code",
    accentClass: "frontend-accent",
    skills: [
      { name: "React.js", icon: "fab fa-react", color: "#61DAFB" },
      { name: "Next.js", icon: "fas fa-bolt", color: "#0070F3" },
      { name: "HTML", icon: "fab fa-html5", color: "#E34F26" },
      { name: "CSS", icon: "fab fa-css3-alt", color: "#1572B6" },
      { name: "WordPress", icon: "fab fa-wordpress", color: "#21759B" }
    ]
  },
  {
    category: "Databases",
    icon: "fas fa-database",
    accentClass: "db-accent",
    skills: [
      { name: "MongoDB", icon: "fas fa-leaf", color: "#47A248" },
      { name: "PostgreSQL", icon: "fas fa-database", color: "#4169E1" },
      { name: "SQLite", icon: "fas fa-file-code", color: "#003B57" },
      { name: "Google BigQuery", icon: "fas fa-magnifying-glass-chart", color: "#669DF6" }
    ]
  },
  {
    category: "AI / ML",
    icon: "fas fa-brain",
    accentClass: "ai-accent",
    featured: true,
    skills: [
      { name: "PyTorch", icon: "fas fa-fire", color: "#EE4C2C" },
      { name: "Hugging Face", icon: "fas fa-smile-beam", color: "#FFD21E" },
      { name: "RAG", icon: "fas fa-project-diagram", color: "#6C63FF" },
      { name: "OpenCV", icon: "fas fa-eye", color: "#5C3EE8" },
      { name: "YOLO", icon: "fas fa-bullseye", color: "#00FFFF" },
      { name: "MediaPipe", icon: "fas fa-hand-paper", color: "#00C7B7" },
      { name: "LLM Fine-Tuning", icon: "fas fa-sliders-h", color: "#FF4081" },
      { name: "FAISS - Vector Search", icon: "fas fa-search-plus", color: "#43CEA2" }
    ]
  },
  {
    category: "DevOps & CI/CD",
    icon: "fas fa-infinity",
    accentClass: "devops-accent",
    skills: [
      { name: "Docker", icon: "fab fa-docker", color: "#2496ED" },
      { name: "Docker Compose", icon: "fas fa-layer-group", color: "#2496ED" },
      { name: "Git", icon: "fab fa-git-alt", color: "#F05032" },
      { name: "GitHub", icon: "fab fa-github", color: "#E6EDF3" },
      { name: "GitHub Actions (CI/CD)", icon: "fas fa-gears", color: "#2088FF" },
      { name: "Vercel", icon: "fas fa-caret-up", color: "#FFFFFF" }
    ]
  },
  {
    category: "Analytics & Growth",
    icon: "fas fa-chart-line",
    accentClass: "growth-accent",
    skills: [
      { name: "Google Analytics 4 (GA4)", icon: "fas fa-chart-column", color: "#F9AB00" },
      { name: "Google Search Console", icon: "fab fa-google", color: "#4285F4" },
      { name: "PostHog", icon: "fas fa-chart-line", color: "#F54E00" },
      { name: "Langfuse (LLM traces)", icon: "fas fa-timeline", color: "#A78BFA" },
      { name: "Semrush", icon: "fas fa-magnifying-glass", color: "#FF642D" },
      { name: "HubSpot", icon: "fab fa-hubspot", color: "#FF7A59" },
      { name: "Customer.io", icon: "fas fa-envelope-open-text", color: "#34D399" }
    ]
  },
  {
    category: "Workflow & AI Dev",
    icon: "fas fa-people-group",
    accentClass: "workflow-accent",
    skills: [
      { name: "Claude Code", icon: "fas fa-terminal", color: "#D97757" },
      { name: "AI-Assisted Development", icon: "fas fa-wand-magic-sparkles", color: "#C084FC" },
      { name: "Linear", icon: "fas fa-list-check", color: "#5E6AD2" },
      { name: "Slack", icon: "fab fa-slack", color: "#E01E5A" },
      { name: "Notion", icon: "fas fa-book-open", color: "#E5E7EB" }
    ]
  },
  {
    category: "Tools",
    icon: "fas fa-tools",
    accentClass: "tools-accent",
    skills: [
      { name: "Linux", icon: "fab fa-linux", color: "#FCC624" },
      { name: "n8n", icon: "fas fa-network-wired", color: "#FF6584" },
      { name: "Figma", icon: "fab fa-figma", color: "#F24E1E" },
      { name: "Canva", icon: "fas fa-palette", color: "#00C4CC" },
      { name: "Gradio", icon: "fas fa-cubes", color: "#FF7C00" },
      { name: "Google Colab", icon: "fab fa-google", color: "#F9AB00" },
      { name: "Firebase", icon: "fas fa-fire", color: "#FFCA28" },
      { name: "Supabase", icon: "fas fa-bolt", color: "#3ECF8E" }
    ]
  }
];

export const softSkills = [
  { icon: 'fas fa-brain', title: 'Problem Solving', desc: 'Formulating efficient algorithmic strategies for complex problems.' },
  { icon: 'fas fa-users', title: 'Team Leadership', desc: 'Directing development teams, managing student societies, and mentoring.' },
  { icon: 'fas fa-comments', title: 'Technical Communication', desc: 'Translating deep AI concepts into clear executive presentations.' },
  { icon: 'fas fa-clock', title: 'Project Management', desc: 'Prioritizing deliverables, agile sprints, and operational efficiency.' }
];
