import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrainCircuit, Database, ShieldCheck, Sparkles } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Badge, Button, Card, SyntheticDataBanner } from '../components/UI';
import { api } from '../services/api';

export default function AboutPage() {
  const [meta, setMeta] = useState(null);

  useEffect(() => {
    api.getModelMetrics().then(setMeta).catch(() => {});
  }, []);

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="space-y-4">
          <Badge variant="emerald">About CampusIQ 2.0</Badge>
          <h1 className="font-display text-4xl font-bold text-ink">
            Campus Salary and Package Prediction <span className="text-gradient-gold">Using Machine Learning</span>
          </h1>
          <p className="text-ink-muted text-base leading-relaxed max-w-3xl">
            CampusIQ 2.0 is a full-stack academic and portfolio project combining supervised Machine
            Learning, interactive 3D web graphics, REST API engineering, and student-centric career
            analytics under the Obsidian Emerald design system.
          </p>
        </div>

        <SyntheticDataBanner />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="space-y-3">
            <BrainCircuit className="w-6 h-6 text-emerald" />
            <h3 className="font-display font-semibold text-lg text-ink">ML Architecture</h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              Scikit-learn Pipeline with custom feature engineering, median imputation, scaling,
              one-hot encoding, and 5-fold cross-validation across Linear Regression, Random Forest,
              and Gradient Boosting.
            </p>
          </Card>
          <Card className="space-y-3">
            <Database className="w-6 h-6 text-gold" />
            <h3 className="font-display font-semibold text-lg text-ink">Relational Backend</h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              FastAPI + SQLAlchemy ORM storing users, student profiles, predictions, prediction
              history, roadmaps, and roadmap tasks. SQLite locally with seamless PostgreSQL upgrade.
            </p>
          </Card>
          <Card className="space-y-3">
            <ShieldCheck className="w-6 h-6 text-emerald-mint" />
            <h3 className="font-display font-semibold text-lg text-ink">Honest Analytics</h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              Zero fabricated testimonials, zero invented company partnerships, and transparent
              residual-based intervals clearly labelled as educational estimates.
            </p>
          </Card>
        </div>

        {meta && (
          <Card gold className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="font-display text-xl font-bold text-ink">Current Trained Pipeline</h2>
              <Badge variant="gold">{meta.model_version}</Badge>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-xs text-ink-muted">Selected Model</p>
                <p className="font-semibold text-emerald-mint mt-0.5">{meta.selected_model}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Cleaned Rows</p>
                <p className="font-semibold text-ink mt-0.5">{meta.dataset_stats?.row_count}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Test R²</p>
                <p className="font-semibold text-gold mt-0.5">{meta.selected_metrics?.test_metrics?.r2}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Test RMSE</p>
                <p className="font-semibold text-ink mt-0.5">
                  {meta.selected_metrics?.test_metrics?.rmse} LPA
                </p>
              </div>
            </div>
          </Card>
        )}

        <div className="flex gap-4">
          <Link to="/register">
            <Button>
              <Sparkles className="w-4 h-4" /> Get Started
            </Button>
          </Link>
          <Link to="/contact">
            <Button variant="secondary">Contact Team</Button>
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
