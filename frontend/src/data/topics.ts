import type { Topic } from '../types/topic'

const topics: Topic[] = [
  // FRONTEND (10)
  { id: 'html', name: 'HTML', slug: 'html', emoji: '🌐', count: 50, category: 'frontend' },
  { id: 'css', name: 'CSS', slug: 'css', emoji: '🎨', count: 89, category: 'frontend' },
  { id: 'javascript', name: 'JavaScript', slug: 'javascript', emoji: '⚡', count: 118, category: 'frontend' },
  { id: 'typescript', name: 'TypeScript', slug: 'typescript', emoji: '🔷', count: 59, category: 'frontend' },
  { id: 'react', name: 'React', slug: 'react', emoji: '⚛️', count: 152, category: 'frontend' },
  { id: 'nextjs', name: 'Next.js', slug: 'nextjs', emoji: '▲', count: 66, category: 'frontend' },
  { id: 'vuejs', name: 'Vue.js', slug: 'vuejs', emoji: '💚', count: 56, category: 'frontend' },
  { id: 'angular', name: 'Angular', slug: 'angular', emoji: '🅰️', count: 60, category: 'frontend' },
  { id: 'state-management', name: 'State Management', slug: 'state-management', emoji: '🔄', count: 63, category: 'frontend' },
  { id: 'micro-frontend', name: 'Micro-frontend', slug: 'micro-frontend', emoji: '🧩', count: 22, category: 'frontend' },

  // BACKEND (13)
  { id: 'nodejs', name: 'Node.js', slug: 'nodejs', emoji: '🟢', count: 64, category: 'backend' },
  { id: 'nestjs', name: 'NestJS', slug: 'nestjs', emoji: '🐱', count: 51, category: 'backend' },
  { id: 'python', name: 'Python', slug: 'python', emoji: '🐍', count: 56, category: 'backend' },
  { id: 'fastapi', name: 'FastAPI', slug: 'fastapi', emoji: '⚡', count: 40, category: 'backend' },
  { id: 'django', name: 'Django', slug: 'django', emoji: '🎸', count: 62, category: 'backend' },
  { id: 'golang', name: 'Golang', slug: 'golang', emoji: '🐹', count: 58, category: 'backend' },
  { id: 'java', name: 'Java', slug: 'java', emoji: '☕', count: 93, category: 'backend' },
  { id: 'php', name: 'PHP', slug: 'php', emoji: '🐘', count: 34, category: 'backend' },
  { id: 'laravel', name: 'Laravel', slug: 'laravel', emoji: '🔴', count: 37, category: 'backend' },
  { id: 'csharp', name: 'C#', slug: 'csharp', emoji: '💜', count: 63, category: 'backend' },
  { id: 'ruby', name: 'Ruby', slug: 'ruby', emoji: '💎', count: 58, category: 'backend' },
  { id: 'rails', name: 'Rails', slug: 'rails', emoji: '🚂', count: 53, category: 'backend' },
  { id: 'cpp', name: 'C++', slug: 'cpp', emoji: '⚙️', count: 50, category: 'backend' },

  // MOBILE (3)
  { id: 'flutter', name: 'Flutter', slug: 'flutter', emoji: '💙', count: 76, category: 'mobile' },
  { id: 'android', name: 'Android', slug: 'android', emoji: '🤖', count: 67, category: 'mobile' },
  { id: 'react-native', name: 'React Native', slug: 'react-native', emoji: '📱', count: 74, category: 'mobile' },

  // ARCHITECTURE (3)
  { id: 'system-design', name: 'System Design', slug: 'system-design', emoji: '🏗️', count: 58, category: 'architecture', isLarge: true },
  { id: 'design-patterns', name: 'Design Patterns', slug: 'design-patterns', emoji: '🎯', count: 35, category: 'architecture' },
  { id: 'dsa', name: 'DSA', slug: 'dsa', emoji: '🧮', count: 0, category: 'architecture' },

  // DATABASE (3)
  { id: 'database', name: 'Cơ sở dữ liệu', slug: 'database', emoji: '🗄️', count: 51, category: 'database' },
  { id: 'postgresql', name: 'PostgreSQL', slug: 'postgresql', emoji: '🐘', count: 40, category: 'database' },
  { id: 'mongodb', name: 'MongoDB', slug: 'mongodb', emoji: '🍃', count: 40, category: 'database' },

  // MESSAGING (3)
  { id: 'kafka', name: 'Kafka', slug: 'kafka', emoji: '📨', count: 31, category: 'messaging' },
  { id: 'redis', name: 'Redis', slug: 'redis', emoji: '🔴', count: 27, category: 'messaging' },
  { id: 'rabbitmq', name: 'RabbitMQ', slug: 'rabbitmq', emoji: '🐇', count: 49, category: 'messaging' },

  // DEVOPS (7)
  { id: 'aws-cloud', name: 'Cloud & AWS', slug: 'aws-cloud', emoji: '☁️', count: 32, category: 'devops' },
  { id: 'docker-k8s', name: 'Docker & Kubernetes', slug: 'docker-kubernetes', emoji: '🐳', count: 44, category: 'devops' },
  { id: 'cicd', name: 'CI/CD', slug: 'cicd', emoji: '🔁', count: 12, category: 'devops' },
  { id: 'git', name: 'Git', slug: 'git', emoji: '🌿', count: 49, category: 'devops' },
  { id: 'build-tools', name: 'Build Tools', slug: 'build-tools', emoji: '🔨', count: 16, category: 'devops' },
  { id: 'network', name: 'Mạng máy tính', slug: 'network', emoji: '🌐', count: 28, category: 'devops' },
  { id: 'os', name: 'Linux & OS', slug: 'os', emoji: '🐧', count: 28, category: 'devops' },

  // AI (1)
  { id: 'ai-engineering', name: 'AI Engineering', slug: 'ai-engineering', emoji: '🤖', count: 82, category: 'ai', isLarge: true },

  // SKILLS (5)
  { id: 'testing', name: 'Testing', slug: 'testing', emoji: '🧪', count: 29, category: 'skills' },
  { id: 'performance', name: 'Performance', slug: 'performance', emoji: '⚡', count: 14, category: 'skills' },
  { id: 'seo', name: 'SEO', slug: 'seo', emoji: '🔍', count: 22, category: 'skills' },
  { id: 'security', name: 'Bảo Mật', slug: 'bao-mat', emoji: '🔐', count: 19, category: 'skills' },
  { id: 'career', name: 'Career & Non-Tech', slug: 'career-non-tech', emoji: '💼', count: 60, category: 'skills' },
]

export default topics
