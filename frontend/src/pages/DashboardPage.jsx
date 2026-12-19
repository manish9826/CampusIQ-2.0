import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Calculator,
  Compass,
  Gauge,
  History,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageLoader,
  ProgressBar,
  SyntheticDataBanner,
} from '../components/UI';
import { CHART_COLORS, EmeraldTooltip } from '../charts/ChartTheme';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getDashboardSummary()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Student Dashboard">
        <PageLoader label="Loading dashboard intelligence..." />
      </DashboardLayout>
    );
  }

  if (error || !data) {
    return (
      <DashboardLayout title="Student Dashboard">
        <EmptyState
          icon={Sparkles}
          title="Could not load dashboard"
          description={error || 'Please ensure the FastAPI backend is running.'}
          action={<Button onClick={() => window.location.reload()}>Retry</Button>}
        />
      </DashboardLayout>
    );
  }

  const statCards = [
    {
      label: 'Latest Predicted Package',
      value: data.latest_predicted_lpa ? `₹${data.latest_predicted_lpa.toFixed(2)} LPA` : 'Not Yet Run',
      sub: data.latest_predicted_lpa ? 'ML estimate (educational)' : 'Run your first prediction',
      icon: Sparkles,
      gold: true,
    },
    {
      label: 'Dataset Average Package',
      value: `₹${data.dataset_avg_lpa.toFixed(2)} LPA`,
      sub: `n = ${data.dataset_row_count} ${data.is_synthetic_dataset ? 'synthetic' : 'cleaned'} rows`,
      icon: TrendingUp,
    },
    {
      label: 'Total Predictions',
      value: String(data.total_predictions),
      sub: 'Saved to database',
      icon: History,
    },
    {
      label: 'Placement Readiness',
      value: `${data.readiness_score}/100`,
      sub: data.readiness_tier,
      icon: Gauge,
    },
    {
      label: 'Technical Skill Progress',
      value: `${data.technical_skill_progress}%`,
      sub: 'Avg across 7 benchmarks',
      icon: SlidersHorizontal,
    },
  ];

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.full_name?.split(' ')[0] || 'Student'}`}
      subtitle={`Active model: ${data.model_name || 'ML Pipeline'}`}
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Placement Intelligence Overview
            </h1>
            <p className="text-sm text-ink-muted mt-1">
              Live metrics computed from your saved profile, predictions, and active roadmap.
            </p>
          </div>
          <Link to="/predict">
            <Button size="md">
              <Calculator className="w-4 h-4" /> Quick Prediction
            </Button>
          </Link>
        </div>

        {data.is_synthetic_dataset && <SyntheticDataBanner compact />}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.label} gold={card.gold} className="p-5 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                    {card.label}
                  </span>
                  <Icon className={`w-4 h-4 ${card.gold ? 'text-gold' : 'text-emerald'}`} />
                </div>
                <div>
                  <p
                    className={`font-display text-xl font-bold tabular-nums ${
                      card.gold ? 'text-gradient-gold' : 'text-ink'
                    }`}
                  >
                    {card.value}
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5">{card.sub}</p>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-semibold text-lg text-ink">Salary Prediction Trend</h2>
                <p className="text-xs text-ink-muted">Your recent ML estimates over time</p>
              </div>
              <Badge variant="emerald">{data.prediction_trend.length} runs</Badge>
            </div>
            {data.prediction_trend.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.prediction_trend}>
                    <defs>
                      <linearGradient id="dashSalaryGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={CHART_COLORS.emerald} stopOpacity={0.35} />
                        <stop offset="95%" stopColor={CHART_COLORS.emerald} stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                    <XAxis dataKey="date" stroke={CHART_COLORS.muted} fontSize={11} />
                    <YAxis stroke={CHART_COLORS.muted} fontSize={11} unit=" L" />
                    <Tooltip content={<EmeraldTooltip unit=" LPA" />} />
                    <Area
                      type="monotone"
                      dataKey="package_lpa"
                      name="Predicted"
                      stroke={CHART_COLORS.emerald}
                      strokeWidth={2.5}
                      fill="url(#dashSalaryGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center gap-3">
                <p className="text-sm text-ink-muted">No salary predictions recorded yet.</p>
                <Link to="/predict">
                  <Button size="sm" variant="secondary">Run Your First Prediction</Button>
                </Link>
              </div>
            )}
          </Card>

          <Card className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-semibold text-lg text-ink">Skill Distribution</h2>
                <p className="text-xs text-ink-muted">Current score vs benchmark</p>
              </div>
              <Link to="/skills" className="text-xs text-emerald-mint hover:underline">
                Analyze →
              </Link>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.skill_distribution} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} stroke={CHART_COLORS.muted} fontSize={11} />
                  <YAxis
                    type="category"
                    dataKey="skill"
                    width={110}
                    stroke={CHART_COLORS.muted}
                    fontSize={10}
                    tickFormatter={(v) => (v.length > 15 ? `${v.slice(0, 14)}…` : v)}
                  />
                  <Tooltip content={<EmeraldTooltip unit="/100" />} />
                  <Bar dataKey="score" name="Score" fill={CHART_COLORS.emerald} radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-lg text-ink">Recent Predictions</h2>
              <Link to="/history" className="text-xs text-emerald-mint hover:underline">
                View All →
              </Link>
            </div>
            {data.recent_predictions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-ink-muted border-b border-glass">
                      <th className="pb-2.5 font-medium">ID</th>
                      <th className="pb-2.5 font-medium">Branch</th>
                      <th className="pb-2.5 font-medium">CGPA</th>
                      <th className="pb-2.5 font-medium">Package</th>
                      <th className="pb-2.5 font-medium">Readiness</th>
                      <th className="pb-2.5 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-glass/60">
                    {data.recent_predictions.map((p) => (
                      <tr key={p.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 text-ink-muted tabular-nums">#{p.id}</td>
                        <td className="py-3 text-ink">{p.branch}</td>
                        <td className="py-3 text-ink tabular-nums">{p.cgpa}</td>
                        <td className="py-3 text-gold font-semibold tabular-nums">
                          ₹{p.predicted_package_lpa.toFixed(2)} LPA
                        </td>
                        <td className="py-3 text-emerald-mint tabular-nums">{p.readiness_score}/100</td>
                        <td className="py-3 text-right">
                          <Link
                            to={`/results/${p.id}`}
                            className="text-xs text-emerald-mint hover:underline"
                          >
                            View →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-ink-muted py-6 text-center">
                Run a salary prediction to populate your history table.
              </p>
            )}
          </Card>

          <Card className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-semibold text-lg text-ink">Career Progress</h2>
                <span className="text-sm font-semibold text-gold tabular-nums">
                  {data.roadmap_progress_pct}%
                </span>
              </div>
              <ProgressBar value={data.roadmap_progress_pct} color="gold" />
              <p className="text-xs text-ink-muted">Active 30/60/90-day roadmap completion</p>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gold">
                Recommended Next Actions
              </h3>
              {data.recommended_actions.map((act, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-obsidian-secondary/80 border border-glass text-xs text-ink leading-relaxed"
                >
                  {act}
                </div>
              ))}
            </div>

            <Link to="/roadmap" className="block">
              <Button variant="secondary" className="w-full">
                <Compass className="w-4 h-4" /> Open Career Roadmap
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
