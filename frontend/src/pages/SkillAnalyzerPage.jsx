import React, { useEffect, useState } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Lightbulb, Sparkles, Target } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Badge, Card, PageLoader, ProgressBar } from '../components/UI';
import { CHART_COLORS, EmeraldTooltip } from '../charts/ChartTheme';
import { DEFAULT_FEATURES, api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SkillAnalyzerPage() {
  const { profile } = useAuth();
  const [analysis, setAnalysis] = useState(null);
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
      .analyzeSkills(features)
      .then(setAnalysis)
      .finally(() => setLoading(false));
  }, [profile]);

  if (loading || !analysis) {
    return (
      <DashboardLayout title="Skill Gap Analyzer">
        <PageLoader label="Analyzing skill benchmarks..." />
      </DashboardLayout>
    );
  }

  const radarData = analysis.skills.map((s) => ({
    subject: s.label.split(' ')[0],
    Score: s.score,
    Target: s.target,
  }));

  return (
    <DashboardLayout
      title="Skill Gap Analyzer"
      subtitle="Transparent rule-based benchmark comparison"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card gold className="p-5">
            <p className="text-xs text-ink-muted uppercase tracking-wider">Avg Skill Score</p>
            <p className="font-display text-3xl font-bold text-gradient-gold mt-1">
              {analysis.average_skill_score}/100
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-ink-muted uppercase tracking-wider">Strong Skills</p>
            <p className="font-display text-3xl font-bold text-emerald mt-1">
              {analysis.strong_skills.length}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-ink-muted uppercase tracking-wider">Intermediate</p>
            <p className="font-display text-3xl font-bold text-emerald-mint mt-1">
              {analysis.intermediate_skills.length}
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-ink-muted uppercase tracking-wider">Needs Improvement</p>
            <p className="font-display text-3xl font-bold text-gold mt-1">
              {analysis.needs_improvement.length}
            </p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5 space-y-4">
            <h2 className="font-display font-semibold text-lg text-ink">Skill Radar Comparison</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke={CHART_COLORS.grid} />
                  <PolarAngleAxis dataKey="subject" stroke={CHART_COLORS.ink} fontSize={11} />
                  <PolarRadiusAxis domain={[0, 100]} stroke={CHART_COLORS.muted} fontSize={10} />
                  <Tooltip content={<EmeraldTooltip unit="/100" />} />
                  <Radar
                    name="Your Score"
                    dataKey="Score"
                    stroke={CHART_COLORS.emerald}
                    fill={CHART_COLORS.emerald}
                    fillOpacity={0.35}
                  />
                  <Radar
                    name="Target"
                    dataKey="Target"
                    stroke={CHART_COLORS.gold}
                    fill={CHART_COLORS.gold}
                    fillOpacity={0.12}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="lg:col-span-7 space-y-4">
            <h2 className="font-display font-semibold text-lg text-ink">Detailed Gap Breakdown</h2>
            <div className="space-y-4">
              {analysis.skills.map((s) => (
                <div key={s.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink">{s.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-ink-muted tabular-nums">
                        {s.score} / {s.target}
                      </span>
                      <Badge
                        variant={
                          s.level === 'Strong'
                            ? 'emerald'
                            : s.level === 'Intermediate'
                            ? 'gold'
                            : 'danger'
                        }
                      >
                        {s.level}
                      </Badge>
                    </div>
                  </div>
                  <ProgressBar
                    value={s.score}
                    color={s.level === 'Strong' ? 'emerald' : s.level === 'Intermediate' ? 'gold' : 'danger'}
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-gold" />
              <h2 className="font-display font-semibold text-lg text-ink">Recommended Technologies</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {analysis.recommended_technologies.map((t) => (
                <Badge key={t.name} variant={t.priority === 'High' ? 'gold' : 'emerald'}>
                  {t.name}
                </Badge>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-emerald" />
              <h2 className="font-display font-semibold text-lg text-ink">Suggested Practical Projects</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {analysis.recommended_projects.map((p) => (
                <div
                  key={p.skill}
                  className="p-4 rounded-xl bg-obsidian-secondary/80 border border-glass space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-emerald-mint">{p.skill}</span>
                    <Badge variant={p.priority === 'High' ? 'danger' : 'gold'}>
                      <Target className="w-3 h-3" /> {p.priority}
                    </Badge>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">{p.idea}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
