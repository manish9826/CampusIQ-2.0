import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Badge, Button, Card, Input, Select } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BRANCH_OPTIONS } from '../services/api';

export default function RegisterPage() {
  const { register } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    college_name: '',
    degree: 'B.Tech',
    branch: 'CSE',
    graduation_year: 2026,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    setSubmitting(true);
    try {
      await register({ ...form, graduation_year: Number(form.graduation_year) });
      push('Account created! Welcome to CampusIQ 2.0.', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-xl mx-auto px-4 py-12 sm:py-16">
        <Card className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="gold">Student Onboarding</Badge>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Create Your Account
            </h1>
            <p className="text-sm text-ink-muted">
              Start predicting salary estimates, analyzing skills, and building your 90-day roadmap.
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-500/12 border border-rose-500/35 px-4 py-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                required
                placeholder="Aarav Sharma"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
              <Input
                label="Email Address"
                type="email"
                required
                placeholder="aarav@college.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <Input
              label="Password"
              type="password"
              required
              minLength={8}
              hint="Minimum 8 characters. Stored using bcrypt hashing."
              placeholder="Create a strong password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />

            <Input
              label="College / University Name"
              required
              placeholder="Institute of Engineering & Technology"
              value={form.college_name}
              onChange={(e) => setForm({ ...form, college_name: e.target.value })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Degree"
                required
                placeholder="B.Tech"
                value={form.degree}
                onChange={(e) => setForm({ ...form, degree: e.target.value })}
              />
              <Select
                label="Branch"
                options={BRANCH_OPTIONS}
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
              />
              <Input
                label="Graduation Year"
                type="number"
                min={2020}
                max={2032}
                required
                value={form.graduation_year}
                onChange={(e) => setForm({ ...form, graduation_year: e.target.value })}
              />
            </div>

            <Button type="submit" variant="gold" className="w-full mt-2" size="lg" loading={submitting}>
              <UserPlus className="w-4 h-4" />
              Create Student Account
            </Button>
          </form>

          <p className="text-center text-sm text-ink-muted">
            Already registered?{' '}
            <Link to="/login" className="text-emerald-mint hover:underline font-medium">
              Sign in here
            </Link>
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
}
