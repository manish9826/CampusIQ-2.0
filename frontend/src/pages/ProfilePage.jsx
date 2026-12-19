import React, { useEffect, useState } from 'react';
import { Save, UserCircle } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Button, Card, Input, Select, SliderField } from '../components/UI';
import { BRANCH_OPTIONS, api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { profile, updateLocalProfile } = useAuth();
  const { push } = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) setForm({ ...profile });
  }, [profile]);

  if (!form) return null;

  const setField = (k, v) => {
    setForm((prev) => {
      const next = { ...prev, [k]: v };
      if (k === 'internship_count' && Number(v) === 0) next.internship_duration_months = 0;
      return next;
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateProfile({
        full_name: form.full_name,
        college_name: form.college_name,
        degree: form.degree,
        branch: form.branch,
        graduation_year: Number(form.graduation_year),
        tenth_percentage: Number(form.tenth_percentage),
        twelfth_percentage: Number(form.twelfth_percentage),
        cgpa: Number(form.cgpa),
        programming_languages: form.programming_languages,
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
        extracurricular_notes: form.extracurricular_notes,
        target_role: form.target_role,
      });
      updateLocalProfile(updated);
      push('Student profile saved!', 'success');
    } catch (err) {
      push(err.message || 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="My Student Profile" subtitle="Keep your baseline metrics up to date">
      <form onSubmit={handleSave} className="max-w-4xl space-y-6">
        <Card className="p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald to-gold flex items-center justify-center text-obsidian font-display font-bold text-2xl">
            {(form.full_name || 'S').charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-ink flex items-center gap-2">
              <UserCircle className="w-5 h-5 text-emerald" /> {form.full_name}
            </h1>
            <p className="text-xs text-ink-muted">{form.email} • {form.college_name}</p>
          </div>
        </Card>

        <Card className="p-6 space-y-5">
          <h2 className="font-display font-semibold text-lg text-ink">Academic Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Input label="Full Name" value={form.full_name} onChange={(e) => setField('full_name', e.target.value)} />
            <Input label="College" value={form.college_name} onChange={(e) => setField('college_name', e.target.value)} />
            <Input label="Target Role" value={form.target_role} onChange={(e) => setField('target_role', e.target.value)} />
            <Input label="Degree" value={form.degree} onChange={(e) => setField('degree', e.target.value)} />
            <Select label="Branch" options={BRANCH_OPTIONS} value={form.branch} onChange={(e) => setField('branch', e.target.value)} />
            <Input label="Graduation Year" type="number" value={form.graduation_year} onChange={(e) => setField('graduation_year', e.target.value)} />
            <Input label="10th %" type="number" step="0.1" min={0} max={100} value={form.tenth_percentage} onChange={(e) => setField('tenth_percentage', e.target.value)} />
            <Input label="12th %" type="number" step="0.1" min={0} max={100} value={form.twelfth_percentage} onChange={(e) => setField('twelfth_percentage', e.target.value)} />
            <Input label="CGPA" type="number" step="0.01" min={0} max={10} value={form.cgpa} onChange={(e) => setField('cgpa', e.target.value)} />
          </div>
        </Card>

        <Card className="p-6 space-y-5">
          <h2 className="font-display font-semibold text-lg text-ink">Skills & Experience</h2>
          <Input
            label="Programming Languages"
            value={form.programming_languages}
            onChange={(e) => setField('programming_languages', e.target.value)}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <SliderField label="Programming" value={form.programming_score} onChange={(v) => setField('programming_score', v)} unit="/100" />
            <SliderField label="DSA" value={form.dsa_score} onChange={(v) => setField('dsa_score', v)} unit="/100" />
            <SliderField label="Databases" value={form.db_score} onChange={(v) => setField('db_score', v)} unit="/100" />
            <SliderField label="Web Dev" value={form.web_dev_score} onChange={(v) => setField('web_dev_score', v)} unit="/100" />
            <SliderField label="AI / ML" value={form.ai_ml_score} onChange={(v) => setField('ai_ml_score', v)} unit="/100" />
            <SliderField label="Aptitude" value={form.aptitude_score} onChange={(v) => setField('aptitude_score', v)} unit="/100" />
            <SliderField label="Communication" value={form.communication_score} onChange={(v) => setField('communication_score', v)} unit="/100" />
            <SliderField label="Extracurriculars" value={form.extracurricular_score} onChange={(v) => setField('extracurricular_score', v)} unit="/100" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Input label="Projects" type="number" min={0} max={25} value={form.projects_count} onChange={(e) => setField('projects_count', e.target.value)} />
            <Input label="Certifications" type="number" min={0} max={25} value={form.certifications_count} onChange={(e) => setField('certifications_count', e.target.value)} />
            <Input label="Internships" type="number" min={0} max={10} value={form.internship_count} onChange={(e) => setField('internship_count', e.target.value)} />
            <Input label="Intern Months" type="number" step="0.5" min={0} max={36} disabled={Number(form.internship_count) === 0} value={form.internship_duration_months} onChange={(e) => setField('internship_duration_months', e.target.value)} />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" size="lg" loading={saving}>
            <Save className="w-4 h-4" /> Save Profile Changes
          </Button>
        </div>
      </form>
    </DashboardLayout>
  );
}
