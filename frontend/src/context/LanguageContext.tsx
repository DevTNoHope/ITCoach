import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

type Lang = 'vi' | 'en'

interface Translations {
  nav: {
    brand1: string
    brand2: string
    roadmap: string
    library: string
    pricing: string
    search: string
    signIn: string
  }
  hero: {
    badge: string
    heading1: string
    heading2: string
    subtitle: string
    cta1: string
    cta2: string
  }
  stats: {
    questions: string
    topics: string
    devs: string
  }
  topics: {
    sectionLabel: string
    heading: string
    subtitle: string
    showMore: string
    collapse: string
    footerNote: string
    searchPlaceholder: string
    filters: Record<string, string>
  }
  footer: {
    desc: string
    explore: string
    support: string
    info: string
    exploreLinks: string[]
    supportLinks: string[]
    infoLinks: string[]
    copyright: string
  }
  topicNames: Record<string, string>
  questions: {
    badge: string
    heading1: string
    heading2: string
    subtitle: string
    title: string
    desc: string
    all: string
    loading: string
    tryAgain: string
    noQuestions: string
    seconds: string
    topic: string
    startPractice: string
    alertLogin: string
    alertApiError: string
    alertSessionError: string
  }
}

const vi: Translations = {
  nav: {
    brand1: 'Luyện Phỏng Vấn',
    brand2: 'IT ONLINE',
    roadmap: 'Lộ trình',
    library: 'Thư viện',
    pricing: 'Pricing',
    search: 'Tìm kiếm…',
    signIn: 'Đăng nhập',
  },
  hero: {
    badge: 'Luyện phỏng vấn IT · dành cho dev Việt',
    heading1: 'Ôn đúng trọng tâm,',
    heading2: 'nhớ lâu hơn',
    subtitle:
      '2000+ câu hỏi chuyên sâu, flashcards, tự động lưu tiến độ. Frontend, Backend, System Design, AI... Updated 2026.',
    cta1: 'Xem câu hỏi',
    cta2: 'Xem gói',
  },
  stats: { questions: 'Câu hỏi', topics: 'Chủ đề', devs: 'Dev tin dùng' },
  topics: {
    sectionLabel: 'CHỦ ĐỀ LUYỆN',
    heading: 'Chọn stack, luyện đúng trọng tâm',
    subtitle: 'Lọc theo cấp độ, ôn bằng flashcards. Tiến độ được lưu tự động.',
    showMore: 'Hiển thị thêm',
    collapse: 'Thu gọn',
    footerNote: '2,484+ câu hỏi · cập nhật hàng tuần',
    searchPlaceholder: 'Tìm tech...',
    filters: {
      all: 'Tất cả',
      frontend: 'Frontend',
      backend: 'Backend',
      mobile: 'Mobile',
      architecture: 'Kiến trúc',
      database: 'Database',
      messaging: 'Messaging',
      devops: 'DevOps',
      ai: 'AI & ML',
      skills: 'Kỹ năng',
    },
  },
  footer: {
    desc: 'Nền tảng ôn luyện kỹ thuật chuyên sâu cho Developers. Chuẩn bị tốt nhất cho mọi kỳ phỏng vấn.',
    explore: 'KHÁM PHÁ',
    support: 'HỖ TRỢ',
    info: 'THÔNG TIN',
    exploreLinks: ['Tất cả chủ đề', 'Mock Interviews', 'Bảng xếp hạng', 'Pricing'],
    supportLinks: ['Trung tâm trợ giúp', 'Báo lỗi', 'Yêu cầu tính năng', 'Liên hệ'],
    infoLinks: ['Về chúng tôi', 'Blog', 'Điều khoản sử dụng', 'Chính sách bảo mật'],
    copyright: '© 2026 Luyện Phỏng Vấn IT · v1.16.0',
  },
  topicNames: {
    html: 'HTML', css: 'CSS', javascript: 'JavaScript', typescript: 'TypeScript',
    react: 'React', nextjs: 'Next.js', vuejs: 'Vue.js', angular: 'Angular',
    'state-management': 'State Management', 'micro-frontend': 'Micro-frontend',
    nodejs: 'Node.js', nestjs: 'NestJS', python: 'Python', fastapi: 'FastAPI',
    django: 'Django', golang: 'Golang', java: 'Java', php: 'PHP',
    laravel: 'Laravel', csharp: 'C#', ruby: 'Ruby', rails: 'Rails', cpp: 'C++',
    flutter: 'Flutter', android: 'Android', 'react-native': 'React Native',
    'system-design': 'System Design', 'design-patterns': 'Design Patterns', dsa: 'DSA',
    database: 'Cơ sở dữ liệu', postgresql: 'PostgreSQL', mongodb: 'MongoDB',
    kafka: 'Kafka', redis: 'Redis', rabbitmq: 'RabbitMQ',
    'aws-cloud': 'Cloud & AWS', 'docker-k8s': 'Docker & Kubernetes',
    cicd: 'CI/CD', git: 'Git', 'build-tools': 'Build Tools',
    network: 'Mạng máy tính', os: 'Linux & OS',
    'ai-engineering': 'AI Engineering',
    testing: 'Testing', performance: 'Performance', seo: 'SEO',
    security: 'Bảo Mật', career: 'Career & Non-Tech',
  },
  questions: {
    badge: 'HỆ THỐNG LUYỆN TẬP',
    heading1: 'Rèn Luyện Bản Lĩnh',
    heading2: 'Phỏng Vấn Công Nghệ',
    subtitle: 'Lựa chọn các câu hỏi thực tế theo chủ đề để bắt đầu buổi phỏng vấn giả lập cùng AI Coach.',
    title: 'Thư Viện Câu Hỏi',
    desc: 'Chọn câu hỏi theo chủ đề để bắt đầu luyện tập phỏng vấn',
    all: 'Tất Cả',
    loading: 'Đang tải danh sách câu hỏi...',
    tryAgain: 'Thử lại',
    noQuestions: 'Không tìm thấy câu hỏi nào thuộc danh mục này.',
    seconds: 'giây',
    topic: 'Chủ đề:',
    startPractice: 'Bắt đầu luyện tập',
    alertLogin: 'Vui lòng đăng nhập để bắt đầu phỏng vấn AI!',
    alertApiError: 'Lỗi cấu hình API. Không thể bắt đầu phỏng vấn.',
    alertSessionError: 'Không thể khởi tạo phiên phỏng vấn'
  }
}

const en: Translations = {
  nav: {
    brand1: 'Interview Prep',
    brand2: 'IT ONLINE',
    roadmap: 'Roadmap',
    library: 'Library',
    pricing: 'Pricing',
    search: 'Search…',
    signIn: 'Sign in',
  },
  hero: {
    badge: 'IT Interview Prep · for Vietnamese devs',
    heading1: 'Study what matters,',
    heading2: 'remember longer',
    subtitle:
      '2000+ in-depth questions, flashcards, auto-save progress. Frontend, Backend, System Design, AI... Updated 2026.',
    cta1: 'View questions',
    cta2: 'View plans',
  },
  stats: { questions: 'Questions', topics: 'Topics', devs: 'Devs trust us' },
  topics: {
    sectionLabel: 'PRACTICE TOPICS',
    heading: 'Pick your stack, study smart',
    subtitle: 'Filter by level, study with flashcards. Progress saved automatically.',
    showMore: 'Show more',
    collapse: 'Collapse',
    footerNote: '2,484+ questions · updated weekly',
    searchPlaceholder: 'Search tech...',
    filters: {
      all: 'All',
      frontend: 'Frontend',
      backend: 'Backend',
      mobile: 'Mobile',
      architecture: 'Architecture',
      database: 'Database',
      messaging: 'Messaging',
      devops: 'DevOps',
      ai: 'AI & ML',
      skills: 'Skills',
    },
  },
  footer: {
    desc: 'In-depth technical training platform for Developers. Best preparation for every interview.',
    explore: 'EXPLORE',
    support: 'SUPPORT',
    info: 'INFORMATION',
    exploreLinks: ['All topics', 'Mock Interviews', 'Leaderboard', 'Pricing'],
    supportLinks: ['Help Center', 'Report Bug', 'Feature Request', 'Contact'],
    infoLinks: ['About us', 'Blog', 'Terms of Service', 'Privacy Policy'],
    copyright: '© 2026 IT Interview Prep · v1.16.0',
  },
  topicNames: {
    html: 'HTML', css: 'CSS', javascript: 'JavaScript', typescript: 'TypeScript',
    react: 'React', nextjs: 'Next.js', vuejs: 'Vue.js', angular: 'Angular',
    'state-management': 'State Management', 'micro-frontend': 'Micro-frontend',
    nodejs: 'Node.js', nestjs: 'NestJS', python: 'Python', fastapi: 'FastAPI',
    django: 'Django', golang: 'Golang', java: 'Java', php: 'PHP',
    laravel: 'Laravel', csharp: 'C#', ruby: 'Ruby', rails: 'Rails', cpp: 'C++',
    flutter: 'Flutter', android: 'Android', 'react-native': 'React Native',
    'system-design': 'System Design', 'design-patterns': 'Design Patterns', dsa: 'DSA',
    database: 'Database', postgresql: 'PostgreSQL', mongodb: 'MongoDB',
    kafka: 'Kafka', redis: 'Redis', rabbitmq: 'RabbitMQ',
    'aws-cloud': 'Cloud & AWS', 'docker-k8s': 'Docker & Kubernetes',
    cicd: 'CI/CD', git: 'Git', 'build-tools': 'Build Tools',
    network: 'Networking', os: 'Linux & OS',
    'ai-engineering': 'AI Engineering',
    testing: 'Testing', performance: 'Performance', seo: 'SEO',
    security: 'Security', career: 'Career & Non-Tech',
  },
  questions: {
    badge: 'PRACTICE SYSTEM',
    heading1: 'Master Your Skills',
    heading2: 'In Tech Interviews',
    subtitle: 'Select real-world questions by topic to start a mock interview with AI Coach.',
    title: 'Question Library',
    desc: 'Select questions by topic to start practicing interviews',
    all: 'All',
    loading: 'Loading question list...',
    tryAgain: 'Try again',
    noQuestions: 'No questions found in this category.',
    seconds: 'seconds',
    topic: 'Topic:',
    startPractice: 'Start practice',
    alertLogin: 'Please sign in to start AI interview!',
    alertApiError: 'API configuration error. Cannot start interview.',
    alertSessionError: 'Cannot initialize interview session'
  }
}

const data: Record<Lang, Translations> = { vi, en }

interface LanguageContextValue {
  lang: Lang
  t: Translations
  toggleLang: () => void
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'vi',
  t: vi,
  toggleLang: () => {},
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('vi')
  const toggleLang = useCallback(() => setLang((l) => (l === 'vi' ? 'en' : 'vi')), [])
  return (
    <LanguageContext.Provider value={{ lang, t: data[lang], toggleLang }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLang() {
  return useContext(LanguageContext)
}
