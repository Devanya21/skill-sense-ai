/**
 * Predefined skill map per role.
 * Keys are normalized lowercase for matching.
 */
export const ROLE_SKILL_MAP = {
  "backend developer": [
    "Node.js", "Express", "MongoDB", "PostgreSQL", "REST API Design",
    "Authentication", "JWT", "Docker", "Git", "SQL"
  ],
  "frontend developer": [
    "React", "JavaScript", "TypeScript", "HTML", "CSS", "Tailwind CSS",
    "Redux", "Webpack", "Vite", "Git"
  ],
  "full stack developer": [
    "React", "Node.js", "Express", "MongoDB", "PostgreSQL", "REST API Design",
    "TypeScript", "Docker", "Git", "Authentication"
  ],
  "data scientist": [
    "Python", "Pandas", "NumPy", "Scikit-learn", "TensorFlow", "SQL",
    "Data Visualization", "Statistics", "Machine Learning", "Jupyter"
  ],
  "machine learning engineer": [
    "Python", "TensorFlow", "PyTorch", "Scikit-learn", "MLOps", "Docker",
    "REST API Design", "SQL", "Statistics", "Git"
  ],
  "devops engineer": [
    "Docker", "Kubernetes", "CI/CD", "AWS", "Linux", "Terraform",
    "Ansible", "Git", "Monitoring", "Bash Scripting"
  ],
  "mobile developer": [
    "React Native", "JavaScript", "TypeScript", "iOS", "Android",
    "REST API Design", "Git", "Redux", "Firebase", "App Store Deployment"
  ],
  "cloud architect": [
    "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform",
    "Networking", "Security", "CI/CD", "Cost Optimization"
  ]
};

export const ROLE_ALIASES = {
  "backend": "backend developer",
  "frontend": "frontend developer",
  "fullstack": "full stack developer",
  "full-stack": "full stack developer",
  "data science": "data scientist",
  "ml engineer": "machine learning engineer",
  "devops": "devops engineer",
  "mobile": "mobile developer",
  "cloud": "cloud architect"
};
