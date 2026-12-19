import React, { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, Circle, Compass, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Badge, Button, Card, EmptyState, PageLoader, ProgressBar } from '../components/UI';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PHASE_INFO = {
  30: { title: '30-Day Foundation Plan', desc: 'Core DSA, SQL, resume audit, and project architecture.' },
  60: { title: '60-Day Builder Plan', desc: 'Intermediate algorithms, flagship project, and internships/OSS.' },
  90: { title: '90-Day Interview Sprint', desc: 'Dynamic programming, mock interviews, and communication.' },
};

export default function RoadmapPage() {
  const { profile } = useAuth();
  const { push } = useToast();
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activePhase, setActivePhase] = useState(30);

  useEffect(() => {
    api
      .getRoadmap()
      .then((res) => setRoadmap(res.roadmap))
      .finally(() => setLoading(false));
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await api.generateRoadmap({ target_role: profile?.target_role });
      setRoadmap(res.roadmap);
      push('Personalized 30/60/90-day roadmap generated!', 'success');
    } catch (err) {
      push(err.message || 'Could not generate roadmap.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const toggleTask = async (task) => {
    try {
      const res = await api.updateRoadmapTask(task.id, !task.is_completed);
      setRoadmap(res.roadmap);
    } catch (err) {
      push(err.message || 'Could not update task.', 'error');
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Career Roadmap">
        <PageLoader label="Loading your roadmap..." />
      </DashboardLayout>
    );
  }

  const phaseTasks = roadmap ? roadmap.tasks.filter((t) => t.phase_days === activePhase) : [];

  return (
    <DashboardLayout
      title="Career Roadmap Generator"
      subtitle="Persisted 30 / 60 / 90-day preparation plan"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink">
              {roadmap ? roadmap.title : 'Build Your Placement Roadmap'}
            </h1>
            {roadmap && <p className="text-sm text-ink-muted mt-1">{roadmap.summary}</p>}
          </div>
          <Button onClick={handleGenerate} loading={generating} variant={roadmap ? 'secondary' : 'gold'}>
            <RefreshCw className="w-4 h-4" />
            {roadmap ? 'Regenerate Plan' : 'Generate 90-Day Roadmap'}
          </Button>
        </div>

        {!roadmap ? (
          <EmptyState
            icon={Compass}
            title="No active roadmap yet"
            description="Generate a personalized 30/60/90-day placement roadmap tailored to your weakest skill benchmarks and target role."
            action={
              <Button variant="gold" loading={generating} onClick={handleGenerate}>
                Generate My Roadmap
              </Button>
            }
          />
        ) : (
          <>
            {/* Overall & Phase Progress */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card gold className="p-5 space-y-2">
                <p className="text-xs text-ink-muted uppercase tracking-wider">Overall Progress</p>
                <p className="font-display text-3xl font-bold text-gradient-gold tabular-nums">
                  {roadmap.completion_pct}%
                </p>
                <ProgressBar value={roadmap.completion_pct} color="gold" />
                <p className="text-[11px] text-ink-muted">
                  {roadmap.completed_tasks} of {roadmap.total_tasks} tasks completed
                </p>
              </Card>
              {[30, 60, 90].map((phase) => {
                const st = roadmap.phase_stats?.[String(phase)] || { completed: 0, total: 0, percent: 0 };
                const active = activePhase === phase;
                return (
                  <button
                    key={phase}
                    onClick={() => setActivePhase(phase)}
                    className={`text-left rounded-2xl p-5 border transition-all ${
                      active
                        ? 'glass-panel border-emerald/55 shadow-emerald-sm'
                        : 'glass-panel border-glass hover:border-emerald/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Badge variant={active ? 'emerald' : 'muted'}>{phase}-Day Plan</Badge>
                      <span className="text-sm font-bold text-ink tabular-nums">{st.percent}%</span>
                    </div>
                    <p className="text-xs text-ink-muted mt-1">{PHASE_INFO[phase].desc}</p>
                    <div className="mt-3">
                      <ProgressBar value={st.percent} color="emerald" height="h-1.5" />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Phase Task List */}
            <Card className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-glass">
                <div>
                  <h2 className="font-display text-xl font-bold text-ink">
                    {PHASE_INFO[activePhase].title}
                  </h2>
                  <p className="text-xs text-ink-muted">{PHASE_INFO[activePhase].desc}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {roadmap.focus_areas.map((fa) => (
                    <Badge key={fa} variant="gold">{fa}</Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {phaseTasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => toggleTask(task)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                      task.is_completed
                        ? 'bg-emerald/10 border-emerald/30'
                        : 'bg-obsidian-secondary/80 border-glass hover:border-emerald/35'
                    }`}
                  >
                    {task.is_completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-ink-muted shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p
                          className={`text-sm font-semibold ${
                            task.is_completed ? 'line-through text-ink-muted' : 'text-ink'
                          }`}
                        >
                          Week {task.week_number}: {task.title}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge variant={task.priority === 'High' ? 'danger' : task.priority === 'Medium' ? 'gold' : 'muted'}>
                            {task.priority}
                          </Badge>
                          <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted tabular-nums">
                            <CalendarDays className="w-3 h-3" /> {task.due_date}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-ink-muted mt-1 leading-relaxed">{task.description}</p>
                      <span className="inline-block text-[10px] uppercase tracking-wider text-emerald-mint mt-2">
                        {task.category}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
