import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, LogIn } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Badge, Button, Card, Input } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      push('Signed in successfully!', 'success');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
        <Card className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <Badge variant="emerald">
              <Lock className="w-3 h-3" /> Secure JWT Session
            </Badge>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">Welcome Back</h1>
            <p className="text-sm text-ink-muted">
              Sign in to access your CampusIQ 2.0 placement dashboard.
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-500/12 border border-rose-500/35 px-4 py-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              placeholder="student@college.edu"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Password"
              type="password"
              required
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <Button type="submit" className="w-full" size="lg" loading={submitting}>
              <LogIn className="w-4 h-4" />
              Sign In
            </Button>
          </form>

          <p className="text-center text-sm text-ink-muted">
            New to CampusIQ?{' '}
            <Link to="/register" className="text-emerald-mint hover:underline font-medium">
              Create an account
            </Link>
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
}
