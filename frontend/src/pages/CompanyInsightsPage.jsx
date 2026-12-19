import React, { useEffect, useState } from 'react';
import { Briefcase, Building2, CheckCircle2, Layers } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Badge, Card, PageLoader, SyntheticDataBanner } from '../components/UI';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CompanyInsightsPage() {
  const { profile } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getInsights()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <DashboardLayout title="Company & Career Insights">
        <PageLoader label="Loading career & branch insights..." />
      </DashboardLayout>
    );
  }

  const userBranch = profile?.branch || 'CSE';

  return (
    <DashboardLayout
      title="Company & Industry Insights"
      subtitle="Role categories, skill requirements & dataset branch benchmarks"
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-gold/25 bg-gold/[0.06] px-4 py-3 text-xs text-gold">
          <strong>Honesty Disclosure:</strong> {data.disclosure}
        </div>

        {/* Role Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.role_categories.map((cat) => {
            const aligned = cat.branch_affinity.includes(userBranch);
            return (
              <Card key={cat.category} hover className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald/12 border border-emerald/30 flex items-center justify-center text-emerald">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display font-semibold text-base text-ink">
                        {cat.category}
                      </h2>
                      <p className="text-[11px] text-ink-muted">
                        Common affinity: {cat.branch_affinity.join(', ')}
                      </p>
                    </div>
                  </div>
                  {aligned && (
                    <Badge variant="emerald">
                      <CheckCircle2 className="w-3 h-3" /> {userBranch} Fit
                    </Badge>
                  )}
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-wider text-ink-muted mb-1.5 flex items-center gap-1.5">
                    <Briefcase className="w-3 h-3 text-gold" /> Suggested Job Roles
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.roles.map((r) => (
                      <Badge key={r} variant="muted">{r}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
                    Core Technical Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.core_skills.map((s) => (
                      <Badge key={s} variant="gold">{s}</Badge>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-ink-muted leading-relaxed pt-2 border-t border-glass">
                  <strong className="text-emerald-mint">Preparation Tip:</strong> {cat.prep_tip}
                </p>
              </Card>
            );
          })}
        </div>

        {/* Dataset Branch Benchmarks */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-emerald" />
              <div>
                <h2 className="font-display font-semibold text-lg text-ink">
                  Branch-Level Benchmarks (Synthetic Dataset Only)
                </h2>
                <p className="text-xs text-ink-muted">
                  Aggregated strictly from n = {data.sample_size} demonstration rows — not real company offers.
                </p>
              </div>
            </div>
            <Badge variant="gold">Synthetic Demo Data</Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-ink-muted border-b border-glass">
                  <th className="pb-2.5 font-medium">Engineering Branch</th>
                  <th className="pb-2.5 font-medium">Sample Size (n)</th>
                  <th className="pb-2.5 font-medium">Avg Package (LPA)</th>
                  <th className="pb-2.5 font-medium">Median Package (LPA)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-glass/60">
                {data.dataset_benchmarks.map((b) => (
                  <tr
                    key={b.branch}
                    className={b.branch === userBranch ? 'bg-emerald/10' : 'hover:bg-white/[0.02]'}
                  >
                    <td className="py-3 font-medium text-ink">
                      {b.branch}{' '}
                      {b.branch === userBranch && (
                        <Badge variant="emerald" className="ml-2 text-[10px]">Your Branch</Badge>
                      )}
                    </td>
                    <td className="py-3 text-ink-muted tabular-nums">{b.sample_count}</td>
                    <td className="py-3 text-gold font-semibold tabular-nums">₹{b.avg_lpa} LPA</td>
                    <td className="py-3 text-emerald-mint tabular-nums">₹{b.median_lpa} LPA</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {data.is_synthetic_dataset && <SyntheticDataBanner compact />}
      </div>
    </DashboardLayout>
  );
}
