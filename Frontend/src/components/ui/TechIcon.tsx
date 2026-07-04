import { useState } from 'react'

interface TechIconProps {
  id: string
  size?: number
}

interface CustomIconDef {
  bg: string
  fg: string
  label: string
  svg?: string
}

const DEVICON_MAP: Record<string, string> = {
  html: 'html5/html5-original.svg',
  css: 'css3/css3-original.svg',
  javascript: 'javascript/javascript-original.svg',
  typescript: 'typescript/typescript-original.svg',
  react: 'react/react-original.svg',
  nextjs: 'nextjs/nextjs-original.svg',
  vuejs: 'vuejs/vuejs-original.svg',
  angular: 'angular/angular-original.svg',
  nodejs: 'nodejs/nodejs-original.svg',
  nestjs: 'nestjs/nestjs-original.svg',
  python: 'python/python-original.svg',
  fastapi: 'fastapi/fastapi-original.svg',
  django: 'django/django-plain.svg',
  golang: 'go/go-original.svg',
  java: 'java/java-original.svg',
  php: 'php/php-original.svg',
  laravel: 'laravel/laravel-original.svg',
  csharp: 'csharp/csharp-original.svg',
  ruby: 'ruby/ruby-original.svg',
  rails: 'rails/rails-plain.svg',
  cpp: 'cplusplus/cplusplus-original.svg',
  flutter: 'flutter/flutter-original.svg',
  android: 'android/android-original.svg',
  postgresql: 'postgresql/postgresql-original.svg',
  mongodb: 'mongodb/mongodb-original.svg',
  kafka: 'apachekafka/apachekafka-original.svg',
  redis: 'redis/redis-original.svg',
  rabbitmq: 'rabbitmq/rabbitmq-original.svg',
  'docker-k8s': 'docker/docker-original.svg',
  git: 'git/git-original.svg',
  os: 'linux/linux-original.svg',
  career: 'linkedin/linkedin-original.svg',
}

const CUSTOM_ICONS: Record<string, CustomIconDef> = {
  'state-management': { bg: 'rgba(139, 92, 246, 0.2)', fg: '#8B5CF6', label: '⇄' },
  'micro-frontend': { bg: 'rgba(6, 182, 212, 0.2)', fg: '#06B6D4', label: 'μF' },
  'react-native': { bg: 'rgba(97, 218, 251, 0.2)', fg: '#61DAFB', label: 'RN' },
  'system-design': { bg: 'rgba(99, 102, 241, 0.2)', fg: '#6366F1', label: '📐' },
  'design-patterns': { bg: 'rgba(245, 158, 11, 0.2)', fg: '#F59E0B', label: '🎯' },
  dsa: { bg: 'rgba(16, 185, 129, 0.2)', fg: '#10B981', label: '🌲' },
  database: { bg: 'rgba(79, 70, 229, 0.2)', fg: '#4F46E5', label: '💾' },
  'aws-cloud': { bg: 'rgba(255, 153, 0, 0.2)', fg: '#FF9900', label: 'aws' },
  cicd: { bg: 'rgba(34, 197, 94, 0.2)', fg: '#22C55E', label: '♾️' },
  'build-tools': { bg: 'rgba(234, 179, 8, 0.2)', fg: '#EAB308', label: '🔨' },
  network: { bg: 'rgba(14, 165, 233, 0.2)', fg: '#0EA5E9', label: '🌐' },
  'ai-engineering': { bg: 'rgba(139, 92, 246, 0.2)', fg: '#8B5CF6', label: '🧠' },
  testing: { bg: 'rgba(22, 163, 74, 0.2)', fg: '#16A34A', label: '🧪' },
  performance: { bg: 'rgba(249, 115, 22, 0.2)', fg: '#F97316', label: '⚡' },
  seo: { bg: 'rgba(59, 130, 246, 0.2)', fg: '#3B82F6', label: '🔍' },
  security: { bg: 'rgba(234, 179, 8, 0.2)', fg: '#EAB308', label: '🛡️' },
}

const fallback: CustomIconDef = { bg: 'rgba(59, 130, 246, 0.2)', fg: '#3B82F6', label: '?' }

export default function TechIcon({ id, size = 24 }: TechIconProps) {
  const [loadError, setLoadError] = useState(false)
  const deviconPath = DEVICON_MAP[id]

  if (deviconPath && !loadError) {
    const url = `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${deviconPath}`
    return (
      <img
        src={url}
        alt={id}
        width={size}
        height={size}
        className="flex-shrink-0 object-contain select-none rounded"
        style={{ width: size, height: size }}
        onError={() => setLoadError(true)}
      />
    )
  }

  const icon = CUSTOM_ICONS[id] ?? fallback
  return (
    <span
      className="inline-flex items-center justify-center rounded flex-shrink-0 select-none font-bold"
      style={{
        width: size,
        height: size,
        backgroundColor: icon.bg,
        color: icon.fg,
        fontSize: size * 0.5,
        lineHeight: 1,
      }}
    >
      {icon.label}
    </span>
  )
}
