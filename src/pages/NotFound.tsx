import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { RouteMeta } from '../components/RouteMeta';

export const NotFound: React.FC = () => {
  const { pathname } = useLocation();

  return (
    <main className="min-h-screen w-full bg-bg-dark text-white relative overflow-hidden flex items-center justify-center px-6">
      <RouteMeta
        title="404 — Route Not Found | Aryan Khandare"
        description="The requested portfolio route could not be found."
        canonicalPath={pathname}
        noIndex
      />

      <div className="absolute inset-0 bg-grid-pattern opacity-[0.08] pointer-events-none" />
      <div className="glow-blob w-[420px] h-[420px] bg-purple-accent/10 top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      <div className="relative z-10 max-w-xl w-full text-center flex flex-col items-center gap-6 border border-white/10 bg-[#0d0d10]/80 rounded-3xl p-8 sm:p-12">
        <span className="font-mono text-xs uppercase tracking-[0.3em] text-purple-accent">
          Error 404 // Route Not Found
        </span>

        <h1 className="text-4xl sm:text-6xl font-bold font-heading tracking-tight text-white">
          Lost in Space
        </h1>

        <p className="text-sm sm:text-base text-gray-400 font-light leading-relaxed">
          No section or case study matches{' '}
          <code className="px-2 py-0.5 rounded bg-white/5 text-purple-accent font-mono text-xs">
            {pathname}
          </code>
          .
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-purple-accent to-pink-accent text-white font-mono text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
          >
            <ArrowLeft size={14} />
            Return Home
          </Link>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/15 bg-white/5 text-white font-mono text-xs font-bold uppercase tracking-wider hover:border-purple-accent/50 transition-colors"
          >
            <Compass size={14} />
            View Projects
          </Link>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
