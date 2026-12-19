import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, GitCompare, History, Search, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  PageLoader,
  Select,
} from '../components/UI';
import { BRANCH_OPTIONS, api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function HistoryPage() {
  const [searchParams] = useSearchParams();
  const { push } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [branch, setBranch] = useState('All');
  const [sort, setSort] = useState('newest');
  const [selectedIds, setSelectedIds] = useState([]);
  const [compareModal, setCompareModal] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .getPredictionHistory({ search, branch, sort })
      .then(setItems)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [branch, sort]);

  const handleDelete = async (predictionId) => {
    if (!window.confirm(`Delete prediction #${predictionId}?`)) return;
    try {
      await api.deletePrediction(predictionId);
      setItems((prev) => prev.filter((i) => i.prediction_id !== predictionId));
      setSelectedIds((prev) => prev.filter((id) => id !== predictionId));
      push('Prediction removed from history.', 'success');
    } catch (err) {
      push(err.message || 'Delete failed.', 'error');
    }
  };

  const toggleSelect = (pid) => {
    setSelectedIds((prev) =>
      prev.includes(pid) ? prev.filter((id) => id !== pid) : prev.length < 2 ? [...prev, pid] : [prev[1], pid]
    );
  };

  const comparedItems = items.filter((i) => selectedIds.includes(i.prediction_id));

  return (
    <DashboardLayout title="Prediction History" subtitle="Search, filter, compare & manage runs">
      <div className="space-y-6">
        <Card className="p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-end justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                load();
              }}
              className="flex-1 flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by student, branch, or label..."
                  className="w-full rounded-xl bg-obsidian-secondary border border-glass pl-9 pr-3 py-2.5 text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-emerald/50"
                />
              </div>
              <Button type="submit" variant="secondary" size="sm">Search</Button>
            </form>
            <div className="w-full sm:w-40">
              <Select options={['All', ...BRANCH_OPTIONS]} value={branch} onChange={(e) => setBranch(e.target.value)} />
            </div>
            <div className="w-full sm:w-40">
              <Select
                options={[
                  { value: 'newest', label: 'Newest First' },
                  { value: 'oldest', label: 'Oldest First' },
                  { value: 'highest', label: 'Highest LPA' },
                  { value: 'lowest', label: 'Lowest LPA' },
                ]}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              />
            </div>
          </div>
          {selectedIds.length === 2 && (
            <Button variant="gold" size="sm" onClick={() => setCompareModal(true)}>
              <GitCompare className="w-4 h-4" /> Compare Selected (2)
            </Button>
          )}
        </Card>

        {loading ? (
          <PageLoader label="Loading prediction history..." />
        ) : items.length === 0 ? (
          <EmptyState
            icon={History}
            title="No predictions found"
            description="Run your first salary prediction or adjust your search/filter criteria."
            action={
              <Link to="/predict">
                <Button>Predict My Package</Button>
              </Link>
            }
          />
        ) : (
          <Card className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-ink-muted border-b border-glass bg-obsidian-secondary/50">
                  <th className="p-4 w-10">Cmp</th>
                  <th className="p-4">ID</th>
                  <th className="p-4">Student / Label</th>
                  <th className="p-4">Branch</th>
                  <th className="p-4">CGPA</th>
                  <th className="p-4">Predicted Package</th>
                  <th className="p-4">Readiness</th>
                  <th className="p-4">Model</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-glass/60">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.prediction_id)}
                        onChange={() => toggleSelect(item.prediction_id)}
                        className="accent-emerald w-4 h-4"
                        aria-label={`Select prediction ${item.prediction_id}`}
                      />
                    </td>
                    <td className="p-4 text-ink-muted tabular-nums">#{item.prediction_id}</td>
                    <td className="p-4">
                      <p className="font-medium text-ink">{item.student_name}</p>
                      <p className="text-xs text-ink-muted">{item.label}</p>
                    </td>
                    <td className="p-4"><Badge variant="emerald">{item.branch}</Badge></td>
                    <td className="p-4 tabular-nums">{item.cgpa}</td>
                    <td className="p-4 font-bold text-gold tabular-nums">
                      ₹{item.predicted_package_lpa.toFixed(2)} LPA
                    </td>
                    <td className="p-4 text-emerald-mint tabular-nums">{item.readiness_score}/100</td>
                    <td className="p-4 text-xs text-ink-muted">{item.model_version}</td>
                    <td className="p-4 text-xs text-ink-muted tabular-nums">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link to={`/results/${item.prediction_id}`}>
                          <Button variant="ghost" size="sm" aria-label="View details">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-300 hover:bg-rose-500/10"
                          onClick={() => handleDelete(item.prediction_id)}
                          aria-label="Delete prediction"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        <Modal open={compareModal} onClose={() => setCompareModal(false)} title="Side-by-Side Prediction Comparison">
          {comparedItems.length === 2 && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              {comparedItems.map((c) => (
                <div key={c.prediction_id} className="p-4 rounded-xl bg-obsidian-secondary border border-glass space-y-2">
                  <Badge variant="emerald">#{c.prediction_id} • {c.label}</Badge>
                  <p className="font-display text-2xl font-bold text-gradient-gold tabular-nums">
                    ₹{c.predicted_package_lpa.toFixed(2)} LPA
                  </p>
                  <p className="text-xs text-ink-muted">Branch: <strong className="text-ink">{c.branch}</strong></p>
                  <p className="text-xs text-ink-muted">CGPA: <strong className="text-ink">{c.cgpa}</strong></p>
                  <p className="text-xs text-ink-muted">Readiness: <strong className="text-emerald-mint">{c.readiness_score}/100</strong></p>
                  <p className="text-xs text-ink-muted">Date: {new Date(c.created_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
