import React from 'react';
import { QuestionLibrary } from '../components/shared/QuestionLibrary';
import Badge from '../components/ui/Badge';
import { useLang } from '../context/LanguageContext';

export const QuestionsPage: React.FC = () => {
  const { t } = useLang();

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Floating Code Decorations */}
      <div className="code-decoration code-deco-1 hidden md:block">{"const interview = new AIContext();"}</div>
      <div className="code-decoration code-deco-2 hidden md:block">{"await coach.analyze(code);"}</div>
      <div className="code-decoration code-deco-3 hidden md:block">{"import { useAI } from 'it-coach';"}</div>
      <div className="code-decoration code-deco-4 hidden md:block">{"feedback.score >= 80 ? 'Pass' : 'Fail'"}</div>

      {/* Hero Header */}
      <div className="pt-16 pb-10 text-center max-w-3xl mx-auto px-6 relative z-10">
        <div
          className="inline-flex items-center gap-2 mb-5 rounded-full px-4 py-1.5"
          style={{
            backgroundColor: 'var(--input-bg)',
            border: '1px solid var(--input-border)',
          }}
        >
          <Badge variant="dot" />
          <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            {t.questions.badge}
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold leading-tight tracking-tight mb-4">
          <span style={{ color: 'var(--text-primary)' }}>{t.questions.heading1}</span>
          <br />
          <span style={{ color: 'var(--brand)' }}>{t.questions.heading2}</span>
        </h1>

        <p
          className="max-w-md mx-auto text-sm md:text-base leading-relaxed mb-8"
          style={{ color: 'var(--text-secondary)' }}
        >
          {t.questions.subtitle}
        </p>

        <hr className="max-w-xs mx-auto border-dashed opacity-30" style={{ borderColor: 'var(--border-card)' }} />
      </div>

      {/* Library Section */}
      <div className="max-w-7xl mx-auto px-6 pb-24 relative z-10">
        <QuestionLibrary />
      </div>
    </div>
  );
};
