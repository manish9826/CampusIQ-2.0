import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Button } from '../components/UI';

export default function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="max-w-xl mx-auto px-4 py-28 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-emerald/12 border border-emerald/30 flex items-center justify-center text-emerald mx-auto">
          <Compass className="w-8 h-8" />
        </div>
        <h1 className="font-display text-6xl font-extrabold text-gradient-gold">404</h1>
        <h2 className="font-display text-2xl font-bold text-ink">Route Not Found</h2>
        <p className="text-sm text-ink-muted">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="pt-2">
          <Link to="/">
            <Button>
              <ArrowLeft className="w-4 h-4" /> Return Home
            </Button>
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
