import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Badge, Button, Card, SliderField, SyntheticDataBanner } from '../components/UI';
import { CHART_COLORS, EmeraldTooltip } from '../charts/ChartTheme';
import { DEFAULT_FEATURES, api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function SimulatorPage() {
  const { profile } = useAuth();
  const { push } = useToast();

  const buildBase = () => ({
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
  });

  const [baseProfile, setBaseProfile] = useState(buildBase);
  const [modProfile, setModProfile] = useState(buildBase);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const b = buildBase();
    setBaseProfile(b);
    setModProfile(b);
  }, [profile]);

  const runSimulation = async (modified = modProfile) => {
    setLoading(true);
    try {
      const normalized = {
        ...modified,
        internship_duration_months:
          modified.internship_count === 0 ? 0 : Math.max(modified.internship_duration_months, modified.internship_count * 2),
      };
      const res = await api.simulateSalary(baseProfile, normalized);
      setResult(res);
    } catch (err) {
      push(err.message || 'Simulation failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSimulation(modProfile);
  }, []);

  const setMod = (k, v) => {
    setModProfile((prev) => {
      const next = { ...prev, [k]: v };
      if (k === 'internship_count' && v === 0) next.internship_duration_months = 0;
      return next;
    });
  };

  const reset = () => {
    setModProfile(baseProfile);
    runSimulation(baseProfile);
  };

  const chartData = result
    ? [
        { name: 'Current Profile', value: result.base_package_lpa },
        { name: 'Hypothetical Profile', value: result.modified_package_lpa },
      ]
    : [];

  return (
    <DashboardLayout
      title="What-If Salary Simulator"
      subtitle="Live hypothetical estimates from the trained ML pipeline"
    >
      <div className="space-y-6">
        <SyntheticDataBanner compact />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls */}
          <Card className="lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-emerald" />
                <h2 className="font-display font-semibold text-lg text-ink">Adjust Hypothetical Inputs</h2>
              </div>
              <Button variant="ghost" size="sm" onClick={reset}>
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </Button>
            </div>

            <div className="space-y-5">
              <SliderField
                label="Graduation CGPA"
                min={4}
                max={10}
                step={0.1}
                value={modProfile.cgpa}
                onChange={(v) => setMod('cgpa', v)}
              />
              <SliderField
                label="DSA Proficiency"
                value={modProfile.dsa_score}
                onChange={(v) => setMod('dsa_score', v)}
                unit="/100"
              />
              <SliderField
                label="Programming Skills"
                value={modProfile.programming_score}
                onChange={(v) => setMod('programming_score', v)}
                unit="/100"
              />
              <SliderField
                label="AI / ML Knowledge"
                value={modProfile.ai_ml_score}
                onChange={(v) => setMod('ai_ml_score', v)}
                unit="/100"
              />
              <SliderField
                label="Internship Count"
                min={0}
                max={5}
                step={1}
                value={modProfile.internship_count}
                onChange={(v) => setMod('internship_count', v)}
              />
              <SliderField
                label="Projects Count"
                min={0}
                max={12}
                step={1}
                value={modProfile.projects_count}
                onChange={(v) => setMod('projects_count', v)}
              />
              <SliderField
                label="Aptitude Score"
                value={modProfile.aptitude_score}
                onChange={(v) => setMod('aptitude_score', v)}
                unit="/100"
              />
              <SliderField
                label="Communication Score"
                value={modProfile.communication_score}
                onChange={(v) => setMod('communication_score', v)}
                unit="/100"
              />
            </div>

            <Button className="w-full" variant="gold" loading={loading} onClick={() => runSimulation(modProfile)}>
              <Sparkles className="w-4 h-4" /> Simulate With Live ML Model
            </Button>
          </Card>

          {/* Results */}
          <div className="lg:col-span-6 space-y-6">
            <Card gold className="p-6 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="font-display font-semibold text-lg text-ink">Hypothetical Comparison</h2>
                <Badge variant="gold">Hypothetical Estimate</Badge>
              </div>

              {result ? (
                <>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3.5 rounded-xl bg-obsidian-secondary/80 border border-glass">
                      <p className="text-[10px] uppercase text-ink-muted">Current</p>
                      <p className="font-display text-lg font-bold text-ink tabular-nums mt-1">
                        ₹{result.base_package_lpa.toFixed(2)}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-obsidian-secondary/80 border border-emerald/35">
                      <p className="text-[10px] uppercase text-emerald-mint">Simulated</p>
                      <p className="font-display text-lg font-bold text-gradient-gold tabular-nums mt-1">
                        ₹{result.modified_package_lpa.toFixed(2)}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-obsidian-secondary/80 border border-glass">
                      <p className="text-[10px] uppercase text-ink-muted">Delta</p>
                      <p
                        className={`font-display text-lg font-bold tabular-nums mt-1 ${
                          result.delta_lpa > 0
                            ? 'text-emerald'
                            : result.delta_lpa < 0
                            ? 'text-rose-300'
                            : 'text-ink-muted'
                        }`}
                      >
                        {result.delta_lpa >= 0 ? '+' : ''}
                        {result.delta_lpa.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="h-60">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                        <XAxis dataKey="name" stroke={CHART_COLORS.muted} fontSize={12} />
                        <YAxis stroke={CHART_COLORS.muted} fontSize={11} unit=" L" />
                        <Tooltip content={<EmeraldTooltip unit=" LPA" />} />
                        <Bar dataKey="value" name="Estimated LPA" radius={[10, 10, 0, 0]}>
                          <Cell fill={CHART_COLORS.forest} />
                          <Cell fill={CHART_COLORS.gold} />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="p-3 rounded-xl bg-white/[0.03] border border-glass text-xs text-ink-muted flex justify-between">
                    <span>Readiness Indicator Change</span>
                    <span className="font-semibold text-emerald-mint tabular-nums">
                      {result.base_readiness} → {result.modified_readiness} ({result.delta_readiness >= 0 ? '+' : ''}{result.delta_readiness})
                    </span>
                  </div>

                  <p className="text-[11px] text-ink-muted leading-relaxed">{result.disclaimer}</p>
                </>
              ) : (
                <p className="text-sm text-ink-muted py-12 text-center">Adjust sliders and run simulation.</p>
              )}
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
