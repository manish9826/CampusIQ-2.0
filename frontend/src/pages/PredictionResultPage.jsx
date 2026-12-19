import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowLeft, Download, GitCompare, Sparkles } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  CircularGauge,
  EmptyState,
  PageLoader,
  SyntheticDataBanner,
} from '../components/UI';
import { AnimatedCounter } from '../animations/AnimatedCounter';
import { CHART_COLORS, EmeraldTooltip } from '../charts/ChartTheme';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function PredictionResultPage() {
  const { id } = useParams();
  const location = useLocation();
  const { push } = useToast();

  const [pred, setPred] = useState(location.state?.prediction || null);
  const [loading, setLoading] = useState(!pred);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (pred && String(pred.id) === String(id)) return;
    setLoading(true);
    api
      .getPredictionById(id)
      .then(setPred)
      .catch(() => setPred(null))
      .finally(() => setLoading(false));
  }, [id, pred]);

  const handleDownloadPdf = async () => {
    if (!pred) return;
    setDownloading(true);
    try {
      const blob = await api.downloadReportPdf(pred.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CampusIQ_Report_${pred.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      push('PDF report downloaded!', 'success');
    } catch (err) {
      push(err.message || 'Failed to download PDF.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Prediction Result">
        <PageLoader label="Loading prediction breakdown..." />
      </DashboardLayout>
    );
  }

  if (!pred) {
    return (
      <DashboardLayout title="Prediction Result">
        <EmptyState
          icon={Sparkles}
          title="Prediction not found"
          description="We could not locate this prediction record under your account."
          action={
            <Link to="/predict">
              <Button>Run New Prediction</Button>
            </Link>
          }
        />
      </DashboardLayout>
    );
  }

  const features = pred.input_features || {};
  const acadData = [
    { name: '10th %', value: Number(features.tenth_percentage || 0) },
    { name: '12th %', value: Number(features.twelfth_percentage || 0) },
    { name: 'CGPA ×10', value: Number(features.cgpa || 0) * 10 },
  ];
  const skillData = [
    { name: 'Prog', value: Number(features.programming_score || 0) },
    { name: 'DSA', value: Number(features.dsa_score || 0) },
    { name: 'DB', value: Number(features.db_score || 0) },
    { name: 'Web', value: Number(features.web_dev_score || 0) },
    { name: 'AI/ML', value: Number(features.ai_ml_score || 0) },
    { name: 'Apt', value: Number(features.aptitude_score || 0) },
    { name: 'Comm', value: Number(features.communication_score || 0) },
  ];

  const comparisonData = [
    { name: 'Dataset Avg', value: pred.dataset_avg_lpa },
    { name: 'Your Estimate', value: pred.predicted_package_lpa },
  ];

  return (
    <DashboardLayout
      title={`Prediction Report #${pred.id}`}
      subtitle={`Model: ${pred.model_name} (${pred.model_version})`}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Button>
          </Link>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/history">
              <Button variant="secondary" size="sm">
                <GitCompare className="w-4 h-4" /> Compare History
              </Button>
            </Link>
            <Button variant="gold" size="sm" loading={downloading} onClick={handleDownloadPdf}>
              <Download className="w-4 h-4" /> Download PDF Report
            </Button>
          </div>
        </div>

        {pred.is_synthetic_dataset && <SyntheticDataBanner compact />}

        {/* Hero Result Card */}
        <Card gold className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="emerald">{pred.model_name}</Badge>
                <Badge variant="gold">{pred.model_version}</Badge>
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-ink-muted">
                  Estimated Annual Campus Package
                </p>
                <h1 className="font-display text-5xl sm:text-6xl font-extrabold text-gradient-gold mt-1">
                  <AnimatedCounter value={pred.predicted_package_lpa} prefix="₹" suffix=" LPA" />
                </h1>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-3.5 rounded-xl bg-obsidian-secondary/80 border border-glass">
                  <p className="text-[11px] text-ink-muted">Monthly Equivalent</p>
                  <p className="text-lg font-bold text-ink tabular-nums">
                    ₹<AnimatedCounter value={pred.monthly_equivalent_inr} decimals={0} />
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-obsidian-secondary/80 border border-glass">
                  <p className="text-[11px] text-ink-muted">Approx. Residual Band</p>
                  <p className="text-base font-bold text-emerald-mint tabular-nums">
                    ₹{pred.interval_low_lpa.toFixed(2)} – ₹{pred.interval_high_lpa.toFixed(2)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-obsidian-secondary/80 border border-glass">
                  <p className="text-[11px] text-ink-muted">vs. Dataset Average</p>
                  <p
                    className={`text-lg font-bold tabular-nums ${
                      pred.vs_dataset_avg_lpa >= 0 ? 'text-emerald' : 'text-gold'
                    }`}
                  >
                    {pred.vs_dataset_avg_lpa >= 0 ? '+' : ''}
                    {pred.vs_dataset_avg_lpa.toFixed(2)} LPA
                  </p>
                </div>
              </div>

              <p className="text-xs text-ink-muted leading-relaxed">
                {pred.interval_method} {pred.disclaimer}
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col items-center gap-3">
              <CircularGauge
                value={pred.readiness_score}
                max={100}
                label={`${pred.readiness_score}`}
                sublabel="Readiness / 100"
                size={200}
              />
              <p className="text-xs text-ink-muted text-center max-w-xs">
                Application-defined readiness indicator — not a verified placement probability.
              </p>
              {pred.model_metrics && (
                <div className="flex gap-4 text-xs text-ink-muted pt-1 tabular-nums">
                  <span>R² <strong className="text-emerald-mint">{pred.model_metrics.r2}</strong></span>
                  <span>RMSE <strong className="text-gold">{pred.model_metrics.rmse}</strong></span>
                  <span>MAE <strong className="text-ink">{pred.model_metrics.mae}</strong></span>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Feature Contributions & Historical Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-8 space-y-4">
            <div>
              <h2 className="font-display font-semibold text-lg text-ink">
                Contributing Feature Shifts (vs. Median Baseline)
              </h2>
              <p className="text-xs text-ink-muted">
                Exact model delta (LPA) when replacing each feature with the training-set median.
              </p>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pred.contributions} layout="vertical" margin={{ left: 30, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} horizontal={false} />
                  <XAxis type="number" stroke={CHART_COLORS.muted} fontSize={11} unit=" L" />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={130}
                    stroke={CHART_COLORS.muted}
                    fontSize={11}
                  />
                  <ReferenceLine x={0} stroke={CHART_COLORS.muted} />
                  <Tooltip content={<EmeraldTooltip unit=" LPA" />} />
                  <Bar dataKey="impact_lpa" name="Impact" radius={[0, 6, 6, 0]}>
                    {pred.contributions.map((entry, idx) => (
                      <Cell
                        key={idx}
                        fill={entry.impact_lpa >= 0 ? CHART_COLORS.emerald : CHART_COLORS.gold}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="lg:col-span-4 space-y-4">
            <div>
              <h2 className="font-display font-semibold text-lg text-ink">Dataset Comparison</h2>
              <p className="text-xs text-ink-muted">Your estimate vs demonstration dataset mean</p>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis dataKey="name" stroke={CHART_COLORS.muted} fontSize={11} />
                  <YAxis stroke={CHART_COLORS.muted} fontSize={11} unit=" L" />
                  <Tooltip content={<EmeraldTooltip unit=" LPA" />} />
                  <Bar dataKey="value" name="Package" radius={[8, 8, 0, 0]}>
                    <Cell fill={CHART_COLORS.forest} />
                    <Cell fill={CHART_COLORS.gold} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Academic, Technical & Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-4 space-y-3">
            <h2 className="font-display font-semibold text-lg text-ink">Academic Profile</h2>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={acadData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis dataKey="name" stroke={CHART_COLORS.muted} fontSize={11} />
                  <YAxis domain={[0, 100]} stroke={CHART_COLORS.muted} fontSize={11} />
                  <Tooltip content={<EmeraldTooltip unit="/100" />} />
                  <Bar dataKey="value" name="Score" fill={CHART_COLORS.mint} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="lg:col-span-4 space-y-3">
            <h2 className="font-display font-semibold text-lg text-ink">Skill Snapshot</h2>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis dataKey="name" stroke={CHART_COLORS.muted} fontSize={10} />
                  <YAxis domain={[0, 100]} stroke={CHART_COLORS.muted} fontSize={11} />
                  <Tooltip content={<EmeraldTooltip unit="/100" />} />
                  <Bar dataKey="value" name="Score" fill={CHART_COLORS.emerald} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="lg:col-span-4 space-y-3">
            <h2 className="font-display font-semibold text-lg text-ink">Recommendations</h2>
            <div className="space-y-2.5">
              {pred.recommendations.map((rec, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-obsidian-secondary/80 border border-glass text-xs text-ink leading-relaxed"
                >
                  {rec}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
