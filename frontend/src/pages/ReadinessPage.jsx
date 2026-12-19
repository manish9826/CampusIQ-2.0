import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Target } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Badge, Card, CircularGauge, PageLoader, ProgressBar } from '../components/UI';
import { DEFAULT_FEATURES, api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ReadinessPage() {
  const { profile } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const features = {
      tenth_percentage: profile?.tenth_percentage ?? DEFAULT_FEATURES.tenth_percentage,
      twelfth_percentage: profile?.twelfth_percentage ?? DEFAULT_FEATURES.twelfth_percentage,
      cgpa: profile?.cgpa ?? DEFAULT_FEATURES.cgpa,
      branch: profile?.branch ?? DEFAULT_FEATURES.branch,
      graduation_year: profile?.graduation_year ?? DEFAULT_FEATURES.graduation_year,
      programming_score: profile?.programming_score ?? DEFAULT_FEATURES.programming_score,
      dsa_score: profile?.dsa_score ?? DEFAULT_FEATURES.dsa_score,
      db_score: profile?.db_score ?? DEFAULT_FEATURES.db_score,
      web_dev_score: profile?.web_dev_score ?? DEFAULT_FEATURES.web_dev_score,
      ai_ml_score: profile?.ai_ml_score ?? DEFAULT_FEATURES.ai_ml_score,
      projects_count: profile?.projects_count ?? DEFAULT_FEATURES.projects_count,
      certifications_count: profile?.certifications_count ?? DEFAULT_FEATURES.certifications_count,
      internship_count: profile?.internship_count ?? DEFAULT_FEATURES.internship_count,
      internship_duration_months:
        profile?.internship_count === 0
          ? 0
          : profile?.internship_duration_months ?? DEFAULT_FEATURES.internship_duration_months,
      aptitude_score: profile?.aptitude_score ?? DEFAULT_FEATURES.aptitude_score,
      communication_score: profile?.communication_score ?? DEFAULT_FEATURES.communication_score,
      extracurricular_score: profile?.extracurricular_score ?? DEFAULT_FEATURES.extracurricular_score,
    };
    api
      .analyzeReadiness(features)
      .then(setData)
      .finally(() => setLoading(false));
  }, [profile]);

  if (loading || !data) {
    return (
      <DashboardLayout title="Placement Readiness">
        <PageLoader label="Computing readiness indicator..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Placement Readiness Analyzer"
      subtitle="Transparent weighted indicator (0–100)"
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-gold/25 bg-gold/[0.06] px-4 py-3 text-xs text-gold">
          <strong>Indicator Notice:</strong> {data.disclaimer}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card gold className="lg:col-span-4 flex flex-col items-center justify-center text-center gap-4 p-8">
            <Badge variant="gold">{data.tier}</Badge>
            <CircularGauge
              value={data.overall_score}
              max={100}
              label={`${data.overall_score}`}
              sublabel="Out of 100"
              size={210}
            />
            <p className="text-xs text-ink-muted leading-relaxed">
              Computed as a weighted sum across academics, technical skills, DSA, projects,
              internships, communication, and aptitude.
            </p>
          </Card>

          <Card className="lg:col-span-8 space-y-4">
            <h2 className="font-display font-semibold text-lg text-ink">Category-Wise Breakdown</h2>
            <div className="space-y-4">
              {data.categories.map((cat) => (
                <div key={cat.key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-ink">
                      {cat.label}{' '}
                      <span className="text-xs text-ink-muted">({cat.weight_pct}% weight)</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gold tabular-nums">
                        {cat.score}/100
                      </span>
                      <Badge
                        variant={
                          cat.status === 'Strong'
                            ? 'emerald'
                            : cat.status === 'Developing'
                            ? 'gold'
                            : 'danger'
                        }
                      >
                        {cat.status}
                      </Badge>
                    </div>
                  </div>
                  <ProgressBar
                    value={cat.score}
                    color={
                      cat.status === 'Strong'
                        ? 'emerald'
                        : cat.status === 'Developing'
                        ? 'gold'
                        : 'danger'
                    }
                  />
                  <p className="text-[11px] text-ink-muted">{cat.guidance}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="space-y-3">
            <div className="flex items-center gap-2 text-emerald-mint">
              <CheckCircle2 className="w-5 h-5" />
              <h3 className="font-display font-semibold text-base text-ink">Strengths</h3>
            </div>
            {data.strengths.length ? (
              <ul className="space-y-2 text-xs text-ink-muted">
                {data.strengths.map((s, i) => (
                  <li key={i} className="p-2.5 rounded-lg bg-emerald/10 border border-emerald/20 text-ink">
                    {s}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-ink-muted">Update your profile skills to highlight strengths.</p>
            )}
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center gap-2 text-gold">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-display font-semibold text-base text-ink">Areas to Strengthen</h3>
            </div>
            {data.weaknesses.length ? (
              <ul className="space-y-2 text-xs">
                {data.weaknesses.map((w, i) => (
                  <li key={i} className="p-2.5 rounded-lg bg-gold/10 border border-gold/25 text-ink">
                    {w}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-emerald-mint">All categories meet or exceed the 68+ mark!</p>
            )}
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center gap-2 text-emerald">
              <Target className="w-5 h-5" />
              <h3 className="font-display font-semibold text-base text-ink">Top Priority Focus</h3>
            </div>
            <div className="space-y-2.5">
              {data.priority_areas.map((p) => (
                <div key={p.area} className="p-3 rounded-xl bg-obsidian-secondary/80 border border-glass">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-ink">{p.area}</span>
                    <span className="text-gold">{p.score}/100</span>
                  </div>
                  <p className="text-[11px] text-ink-muted mt-1">{p.action}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
