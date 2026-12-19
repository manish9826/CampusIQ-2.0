import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Badge, Button, Card, Input, Select, SliderField, SyntheticDataBanner } from '../components/UI';
import { BRANCH_OPTIONS, DEFAULT_FEATURES, api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const STEPS = [
  { id: 1, title: 'Personal & Academic', desc: 'Degree, branch, and scores' },
  { id: 2, title: 'Technical Skills', desc: 'Core CS, projects & certs' },
  { id: 3, title: 'Professional Profile', desc: 'Internships, aptitude & soft skills' },
  { id: 4, title: 'Review & Predict', desc: 'Verify before ML inference' },
];

export default function PredictPage() {
  const { user, profile, updateLocalProfile } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    college_name: profile?.college_name || '',
    degree: profile?.degree || 'B.Tech',
    programming_languages: profile?.programming_languages || 'Python, JavaScript',
    extracurricular_notes: profile?.extracurricular_notes || '',
    label: 'Profile Prediction',
    save_to_profile: true,
    ...DEFAULT_FEATURES,
  });

  useEffect(() => {
    if (profile) {
      setForm((prev) => ({
        ...prev,
        full_name: user?.full_name || prev.full_name,
        college_name: profile.college_name || prev.college_name,
        degree: profile.degree || prev.degree,
        branch: profile.branch || prev.branch,
        graduation_year: profile.graduation_year || prev.graduation_year,
        tenth_percentage: profile.tenth_percentage ?? prev.tenth_percentage,
        twelfth_percentage: profile.twelfth_percentage ?? prev.twelfth_percentage,
        cgpa: profile.cgpa ?? prev.cgpa,
        programming_languages: profile.programming_languages || prev.programming_languages,
        programming_score: profile.programming_score ?? prev.programming_score,
        dsa_score: profile.dsa_score ?? prev.dsa_score,
        db_score: profile.db_score ?? prev.db_score,
        web_dev_score: profile.web_dev_score ?? prev.web_dev_score,
        ai_ml_score: profile.ai_ml_score ?? prev.ai_ml_score,
        projects_count: profile.projects_count ?? prev.projects_count,
        certifications_count: profile.certifications_count ?? prev.certifications_count,
        internship_count: profile.internship_count ?? prev.internship_count,
        internship_duration_months:
          profile.internship_count === 0 ? 0 : profile.internship_duration_months ?? prev.internship_duration_months,
        aptitude_score: profile.aptitude_score ?? prev.aptitude_score,
        communication_score: profile.communication_score ?? prev.communication_score,
        extracurricular_score: profile.extracurricular_score ?? prev.extracurricular_score,
        extracurricular_notes: profile.extracurricular_notes || prev.extracurricular_notes,
      }));
    }
  }, [profile, user]);

  const setField = (k, v) => {
    setForm((prev) => {
      const next = { ...prev, [k]: v };
      if (k === 'internship_count' && Number(v) === 0) {
        next.internship_duration_months = 0;
      }
      return next;
    });
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validateStep = (s) => {
    const e = {};
    if (s === 1) {
      if (!form.full_name.trim()) e.full_name = 'Full name is required.';
      if (form.graduation_year < 2020 || form.graduation_year > 2032)
        e.graduation_year = 'Enter a year between 2020 and 2032.';
      if (form.tenth_percentage < 0 || form.tenth_percentage > 100)
        e.tenth_percentage = 'Must be between 0 and 100.';
      if (form.twelfth_percentage < 0 || form.twelfth_percentage > 100)
        e.twelfth_percentage = 'Must be between 0 and 100.';
      if (form.cgpa < 0 || form.cgpa > 10) e.cgpa = 'CGPA must be between 0 and 10.';
    }
    if (s === 2) {
      if (form.projects_count < 0 || form.projects_count > 25)
        e.projects_count = 'Must be between 0 and 25.';
      if (form.certifications_count < 0 || form.certifications_count > 25)
        e.certifications_count = 'Must be between 0 and 25.';
    }
    if (s === 3) {
      if (form.internship_count < 0 || form.internship_count > 10)
        e.internship_count = 'Must be between 0 and 10.';
      if (form.internship_duration_months < 0 || form.internship_duration_months > 36)
        e.internship_duration_months = 'Must be between 0 and 36 months.';
      if (Number(form.internship_count) === 0 && Number(form.internship_duration_months) > 0)
        e.internship_duration_months = 'Duration must be 0 when internship count is 0.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      push('Please fix invalid values before predicting.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        graduation_year: Number(form.graduation_year),
        tenth_percentage: Number(form.tenth_percentage),
        twelfth_percentage: Number(form.twelfth_percentage),
        cgpa: Number(form.cgpa),
        programming_score: Number(form.programming_score),
        dsa_score: Number(form.dsa_score),
        db_score: Number(form.db_score),
        web_dev_score: Number(form.web_dev_score),
        ai_ml_score: Number(form.ai_ml_score),
        projects_count: Number(form.projects_count),
        certifications_count: Number(form.certifications_count),
        internship_count: Number(form.internship_count),
        internship_duration_months:
          Number(form.internship_count) === 0 ? 0 : Number(form.internship_duration_months),
        aptitude_score: Number(form.aptitude_score),
        communication_score: Number(form.communication_score),
        extracurricular_score: Number(form.extracurricular_score),
      };
      const result = await api.predict(payload);
      if (payload.save_to_profile) {
        api.getProfile().then(updateLocalProfile).catch(() => {});
      }
      push('ML salary prediction generated!', 'success');
      navigate(`/results/${result.id}`, { state: { prediction: result } });
    } catch (err) {
      push(err.message || 'Prediction failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Salary Prediction Engine" subtitle="4-Step Validated ML Input Form">
      <div className="max-w-4xl mx-auto space-y-6">
        <SyntheticDataBanner compact />

        {/* Step Indicator */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {STEPS.map((s) => {
            const active = s.id === step;
            const done = s.id < step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => (s.id < step ? setStep(s.id) : validateStep(step) && setStep(s.id))}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  active
                    ? 'bg-emerald/15 border-emerald/50 shadow-emerald-sm'
                    : done
                    ? 'bg-card border-emerald/25 text-emerald-mint'
                    : 'bg-card/50 border-glass text-ink-muted'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gold">
                    Step {s.id}
                  </span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald" />}
                </div>
                <p className="text-sm font-semibold text-ink">{s.title}</p>
                <p className="text-[11px] text-ink-muted truncate">{s.desc}</p>
              </button>
            );
          })}
        </div>

        <Card className="p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-ink">
                  Personal & Academic Information
                </h2>
                <p className="text-xs text-ink-muted mt-1">
                  CGPA must be between 0–10; percentages between 0–100.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={form.full_name}
                  error={errors.full_name}
                  onChange={(e) => setField('full_name', e.target.value)}
                />
                <Input
                  label="College / University"
                  value={form.college_name}
                  onChange={(e) => setField('college_name', e.target.value)}
                />
                <Input
                  label="Degree"
                  value={form.degree}
                  onChange={(e) => setField('degree', e.target.value)}
                />
                <Select
                  label="Engineering Branch"
                  options={BRANCH_OPTIONS}
                  value={form.branch}
                  onChange={(e) => setField('branch', e.target.value)}
                />
                <Input
                  label="Graduation Year"
                  type="number"
                  min={2020}
                  max={2032}
                  value={form.graduation_year}
                  error={errors.graduation_year}
                  onChange={(e) => setField('graduation_year', e.target.value)}
                />
                <Input
                  label="Graduation CGPA (0 - 10)"
                  type="number"
                  step="0.01"
                  min={0}
                  max={10}
                  value={form.cgpa}
                  error={errors.cgpa}
                  onChange={(e) => setField('cgpa', e.target.value)}
                />
                <Input
                  label="10th Percentage (%)"
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  value={form.tenth_percentage}
                  error={errors.tenth_percentage}
                  onChange={(e) => setField('tenth_percentage', e.target.value)}
                />
                <Input
                  label="12th Percentage (%)"
                  type="number"
                  step="0.1"
                  min={0}
                  max={100}
                  value={form.twelfth_percentage}
                  error={errors.twelfth_percentage}
                  onChange={(e) => setField('twelfth_percentage', e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-ink">Technical Information</h2>
                <p className="text-xs text-ink-muted mt-1">
                  Rate your honest self-assessed proficiency from 0 to 100.
                </p>
              </div>
              <Input
                label="Programming Languages"
                placeholder="e.g., Python, C++, JavaScript, SQL"
                value={form.programming_languages}
                onChange={(e) => setField('programming_languages', e.target.value)}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SliderField
                  label="Core Programming"
                  value={form.programming_score}
                  onChange={(v) => setField('programming_score', v)}
                  unit="/100"
                />
                <SliderField
                  label="DSA Proficiency"
                  value={form.dsa_score}
                  onChange={(v) => setField('dsa_score', v)}
                  unit="/100"
                />
                <SliderField
                  label="Database & SQL"
                  value={form.db_score}
                  onChange={(v) => setField('db_score', v)}
                  unit="/100"
                />
                <SliderField
                  label="Web Development"
                  value={form.web_dev_score}
                  onChange={(v) => setField('web_dev_score', v)}
                  unit="/100"
                />
                <SliderField
                  label="AI / ML Knowledge"
                  value={form.ai_ml_score}
                  onChange={(v) => setField('ai_ml_score', v)}
                  unit="/100"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <Input
                  label="Number of Completed Projects"
                  type="number"
                  min={0}
                  max={25}
                  value={form.projects_count}
                  error={errors.projects_count}
                  onChange={(e) => setField('projects_count', e.target.value)}
                />
                <Input
                  label="Number of Certifications"
                  type="number"
                  min={0}
                  max={25}
                  value={form.certifications_count}
                  error={errors.certifications_count}
                  onChange={(e) => setField('certifications_count', e.target.value)}
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-ink">Professional Information</h2>
                <p className="text-xs text-ink-muted mt-1">
                  Internship duration automatically sets to 0 when internship count is 0.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Internship Count"
                  type="number"
                  min={0}
                  max={10}
                  value={form.internship_count}
                  error={errors.internship_count}
                  onChange={(e) => setField('internship_count', e.target.value)}
                />
                <Input
                  label="Total Internship Duration (Months)"
                  type="number"
                  step="0.5"
                  min={0}
                  max={36}
                  disabled={Number(form.internship_count) === 0}
                  value={form.internship_duration_months}
                  error={errors.internship_duration_months}
                  onChange={(e) => setField('internship_duration_months', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SliderField
                  label="Aptitude Score"
                  value={form.aptitude_score}
                  onChange={(v) => setField('aptitude_score', v)}
                  unit="/100"
                />
                <SliderField
                  label="Communication Score"
                  value={form.communication_score}
                  onChange={(v) => setField('communication_score', v)}
                  unit="/100"
                />
                <SliderField
                  label="Extracurricular Score"
                  value={form.extracurricular_score}
                  onChange={(v) => setField('extracurricular_score', v)}
                  unit="/100"
                />
              </div>
              <Input
                label="Extracurricular Highlights (Optional)"
                placeholder="Hackathons, coding club lead, sports, open-source..."
                value={form.extracurricular_notes}
                onChange={(e) => setField('extracurricular_notes', e.target.value)}
              />
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h2 className="font-display text-xl font-bold text-ink">Review Before Prediction</h2>
                  <p className="text-xs text-ink-muted mt-1">
                    Click any step above to edit values before running the ML pipeline.
                  </p>
                </div>
                <Badge variant="gold">Ready for Inference</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-obsidian-secondary/80 border border-glass space-y-1.5">
                  <p className="font-semibold text-gold uppercase tracking-wider mb-2">Academic</p>
                  <p><span className="text-ink-muted">Name:</span> {form.full_name}</p>
                  <p><span className="text-ink-muted">Branch:</span> {form.branch} ({form.graduation_year})</p>
                  <p><span className="text-ink-muted">CGPA:</span> {form.cgpa} / 10</p>
                  <p><span className="text-ink-muted">10th / 12th:</span> {form.tenth_percentage}% / {form.twelfth_percentage}%</p>
                </div>
                <div className="p-4 rounded-xl bg-obsidian-secondary/80 border border-glass space-y-1.5">
                  <p className="font-semibold text-emerald-mint uppercase tracking-wider mb-2">Technical</p>
                  <p><span className="text-ink-muted">Programming:</span> {form.programming_score}</p>
                  <p><span className="text-ink-muted">DSA:</span> {form.dsa_score}</p>
                  <p><span className="text-ink-muted">DB / Web / AI:</span> {form.db_score} / {form.web_dev_score} / {form.ai_ml_score}</p>
                  <p><span className="text-ink-muted">Projects / Certs:</span> {form.projects_count} / {form.certifications_count}</p>
                </div>
                <div className="p-4 rounded-xl bg-obsidian-secondary/80 border border-glass space-y-1.5">
                  <p className="font-semibold text-gold uppercase tracking-wider mb-2">Professional</p>
                  <p><span className="text-ink-muted">Internships:</span> {form.internship_count} ({form.internship_duration_months} mo)</p>
                  <p><span className="text-ink-muted">Aptitude:</span> {form.aptitude_score}</p>
                  <p><span className="text-ink-muted">Communication:</span> {form.communication_score}</p>
                  <p><span className="text-ink-muted">Extracurricular:</span> {form.extracurricular_score}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <Input
                  label="Prediction Label"
                  placeholder="e.g., Pre-Placement Baseline"
                  value={form.label}
                  onChange={(e) => setField('label', e.target.value)}
                />
                <label className="flex items-center gap-2.5 text-sm text-ink-muted pb-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.save_to_profile}
                    onChange={(e) => setField('save_to_profile', e.target.checked)}
                    className="accent-emerald w-4 h-4 rounded"
                  />
                  Update my saved student profile with these values
                </label>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-glass">
            <Button
              variant="secondary"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </Button>

            {step < 4 ? (
              <Button onClick={nextStep}>
                Next Step <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button variant="gold" size="lg" loading={submitting} onClick={handleSubmit}>
                <Sparkles className="w-4 h-4" /> Predict My Package
              </Button>
            )}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
