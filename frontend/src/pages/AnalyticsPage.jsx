import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Sliders } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Badge, Button, Card, PageLoader, Select, SyntheticDataBanner } from '../components/UI';
import { CHART_COLORS, EmeraldTooltip } from '../charts/ChartTheme';
import { api } from '../services/api';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [branch, setBranch] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getAnalytics(branch)
      .then(setData)
      .finally(() => setLoading(false));
  }, [branch]);

  const exportSummaryCsv = () => {
    if (!data) return;
    const rows = [
      ['Branch', 'Sample Count', 'Avg LPA', 'Median LPA', 'Max LPA'],
      ...data.branch_vs_salary.map((r) => [r.branch, r.count, r.avg_lpa, r.median_lpa, r.max_lpa]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campusiq_branch_analytics_${branch}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !data) {
    return (
      <DashboardLayout title="Analytics Center">
        <PageLoader label="Computing real dataset analytics..." />
      </DashboardLayout>
    );
  }

  const branchOpts = ['All', ...(data.available_branches || [])];
  const modelChartData = (data.model_comparison || []).map((m) => ({
    model: m.model_name.replace(' Regressor', ''),
    RMSE: m.test_metrics.rmse,
    MAE: m.test_metrics.mae,
    R2: Number((m.test_metrics.r2 * 100).toFixed(1)),
  }));
  const topImportance = (data.feature_importance || []).slice(0, 10);

  return (
    <DashboardLayout
      title="Analytics Center"
      subtitle={`Live aggregations • n = ${data.sample_size} rows`}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-44">
              <Select
                options={branchOpts}
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                aria-label="Filter by branch"
              />
            </div>
            <Badge variant="emerald">Sample n = {data.sample_size}</Badge>
            {data.summary?.avg_lpa !== undefined && (
              <Badge variant="gold">Mean: ₹{data.summary.avg_lpa} LPA</Badge>
            )}
          </div>
          <div className="flex gap-2.5">
            <Link to="/simulator">
              <Button variant="secondary" size="sm">
                <Sliders className="w-4 h-4" /> What-If Simulator
              </Button>
            </Link>
            <Button size="sm" onClick={exportSummaryCsv}>
              <Download className="w-4 h-4" /> Export CSV
            </Button>
          </div>
        </div>

        {data.is_synthetic_dataset && <SyntheticDataBanner compact />}

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="p-4">
            <p className="text-[11px] text-ink-muted uppercase">Average Package</p>
            <p className="text-xl font-display font-bold text-gold mt-1">₹{data.summary.avg_lpa} LPA</p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] text-ink-muted uppercase">Median Package</p>
            <p className="text-xl font-display font-bold text-emerald-mint mt-1">₹{data.summary.median_lpa} LPA</p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] text-ink-muted uppercase">Min Package</p>
            <p className="text-xl font-display font-bold text-ink mt-1">₹{data.summary.min_lpa} LPA</p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] text-ink-muted uppercase">Max Package</p>
            <p className="text-xl font-display font-bold text-emerald mt-1">₹{data.summary.max_lpa} LPA</p>
          </Card>
          <Card className="p-4">
            <p className="text-[11px] text-ink-muted uppercase">Avg CGPA</p>
            <p className="text-xl font-display font-bold text-ink mt-1">{data.summary.avg_cgpa}</p>
          </Card>
        </div>

        {/* 8 Interactive Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 1. CGPA vs Salary */}
          <Card className="space-y-3">
            <div>
              <h2 className="font-display font-semibold text-base text-ink">1. CGPA vs Salary (Scatter Sample)</h2>
              <p className="text-xs text-ink-muted">Up to 180 sampled records from filtered dataset</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis type="number" dataKey="cgpa" name="CGPA" domain={[4.5, 10]} stroke={CHART_COLORS.muted} fontSize={11} />
                  <YAxis type="number" dataKey="package_lpa" name="Package" stroke={CHART_COLORS.muted} fontSize={11} unit=" L" />
                  <Tooltip content={<EmeraldTooltip />} />
                  <Scatter name="Student" data={data.cgpa_scatter} fill={CHART_COLORS.emerald} fillOpacity={0.65} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 2. Internship vs Salary */}
          <Card className="space-y-3">
            <div>
              <h2 className="font-display font-semibold text-base text-ink">2. Internship Count vs Avg Salary</h2>
              <p className="text-xs text-ink-muted">Mean & median package grouped by internship count</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.internship_vs_salary}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis dataKey="label" stroke={CHART_COLORS.muted} fontSize={11} />
                  <YAxis stroke={CHART_COLORS.muted} fontSize={11} unit=" L" />
                  <Tooltip content={<EmeraldTooltip unit=" LPA" />} />
                  <Bar dataKey="avg_lpa" name="Avg LPA" fill={CHART_COLORS.emerald} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="median_lpa" name="Median LPA" fill={CHART_COLORS.gold} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 3. Projects vs Salary */}
          <Card className="space-y-3">
            <div>
              <h2 className="font-display font-semibold text-base text-ink">3. Projects Count vs Avg Salary</h2>
              <p className="text-xs text-ink-muted">Average package trend across completed project counts</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.projects_vs_salary}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis dataKey="projects" stroke={CHART_COLORS.muted} fontSize={11} />
                  <YAxis stroke={CHART_COLORS.muted} fontSize={11} unit=" L" />
                  <Tooltip content={<EmeraldTooltip unit=" LPA" />} />
                  <Line type="monotone" dataKey="avg_lpa" name="Avg LPA" stroke={CHART_COLORS.gold} strokeWidth={2.5} dot={{ r: 4, fill: CHART_COLORS.gold }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 4. Branch vs Salary */}
          <Card className="space-y-3">
            <div>
              <h2 className="font-display font-semibold text-base text-ink">4. Branch vs Avg Salary (All Branches)</h2>
              <p className="text-xs text-ink-muted">Comparison across all branches in the dataset</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.branch_vs_salary}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis dataKey="branch" stroke={CHART_COLORS.muted} fontSize={11} />
                  <YAxis stroke={CHART_COLORS.muted} fontSize={11} unit=" L" />
                  <Tooltip content={<EmeraldTooltip unit=" LPA" />} />
                  <Bar dataKey="avg_lpa" name="Avg LPA" radius={[6, 6, 0, 0]}>
                    {data.branch_vs_salary.map((entry, idx) => (
                      <Cell key={idx} fill={entry.branch === branch ? CHART_COLORS.gold : CHART_COLORS.emerald} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 5. Technical Skills vs Salary */}
          <Card className="space-y-3">
            <div>
              <h2 className="font-display font-semibold text-base text-ink">5. Technical Skill Band vs Salary</h2>
              <p className="text-xs text-ink-muted">Composite tech skill index (0–100) vs average LPA</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.skills_vs_salary}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis dataKey="band" stroke={CHART_COLORS.muted} fontSize={10} />
                  <YAxis stroke={CHART_COLORS.muted} fontSize={11} unit=" L" />
                  <Tooltip content={<EmeraldTooltip unit=" LPA" />} />
                  <Line type="monotone" dataKey="avg_lpa" name="Avg LPA" stroke={CHART_COLORS.emerald} strokeWidth={2.5} dot={{ r: 4, fill: CHART_COLORS.mint }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 6. Salary Distribution */}
          <Card className="space-y-3">
            <div>
              <h2 className="font-display font-semibold text-base text-ink">6. Salary Package Distribution</h2>
              <p className="text-xs text-ink-muted">Histogram of annual package values (LPA)</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.salary_distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis dataKey="range" stroke={CHART_COLORS.muted} fontSize={9} interval={1} />
                  <YAxis stroke={CHART_COLORS.muted} fontSize={11} />
                  <Tooltip content={<EmeraldTooltip unit=" students" />} />
                  <Bar dataKey="count" name="Students" fill={CHART_COLORS.mint} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 7. Model Evaluation Comparison */}
          <Card className="space-y-3">
            <div>
              <h2 className="font-display font-semibold text-base text-ink">7. Model Evaluation Comparison</h2>
              <p className="text-xs text-ink-muted">Held-out test RMSE & MAE (lower is better)</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={modelChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis dataKey="model" stroke={CHART_COLORS.muted} fontSize={11} />
                  <YAxis stroke={CHART_COLORS.muted} fontSize={11} unit=" L" />
                  <Tooltip content={<EmeraldTooltip unit=" LPA" />} />
                  <Bar dataKey="RMSE" name="RMSE" fill={CHART_COLORS.gold} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="MAE" name="MAE" fill={CHART_COLORS.emerald} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 8. Feature Importance */}
          <Card className="space-y-3">
            <div>
              <h2 className="font-display font-semibold text-base text-ink">8. Permutation Feature Importance</h2>
              <p className="text-xs text-ink-muted">Top 10 raw inputs ranked by held-out R² drop share</p>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topImportance} layout="vertical" margin={{ left: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} horizontal={false} />
                  <XAxis type="number" stroke={CHART_COLORS.muted} fontSize={10} />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={125}
                    stroke={CHART_COLORS.muted}
                    fontSize={10}
                    tickFormatter={(v) => (v.length > 18 ? `${v.slice(0, 17)}…` : v)}
                  />
                  <Tooltip content={<EmeraldTooltip />} />
                  <Bar dataKey="importance" name="Normalized Weight" fill={CHART_COLORS.emerald} radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
