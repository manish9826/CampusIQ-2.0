import React, { useState } from 'react';
import { Mail, Send, CheckCircle2 } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Badge, Button, Card, Input } from '../components/UI';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ContactPage() {
  const { push } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [responseMsg, setResponseMsg] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResponseMsg('');
    setLoading(true);
    try {
      const res = await api.submitContact(form);
      setResponseMsg(res.message);
      setForm({ name: '', email: '', subject: '', message: '' });
      push('Message submitted', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="text-center space-y-3">
          <Badge variant="emerald">
            <Mail className="w-3 h-3" /> Contact
          </Badge>
          <h1 className="font-display text-4xl font-bold text-ink">Get In Touch</h1>
          <p className="text-ink-muted text-sm sm:text-base">
            Questions about the CampusIQ 2.0 ML pipeline, dataset replacement, or deployment?
          </p>
        </div>

        <Card className="p-8 space-y-5">
          {responseMsg && (
            <div className="rounded-xl bg-emerald/12 border border-emerald/35 px-4 py-3 text-sm text-emerald-mint flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{responseMsg}</span>
            </div>
          )}
          {error && (
            <div className="rounded-xl bg-rose-500/12 border border-rose-500/35 px-4 py-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Your Name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <Input
                label="Email Address"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <Input
              label="Subject"
              required
              minLength={3}
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-ink-muted uppercase tracking-wider">
                Message
              </label>
              <textarea
                rows={5}
                required
                minLength={10}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Write your question or feedback..."
                className="w-full rounded-xl bg-obsidian-secondary/90 border border-glass px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/55 focus:outline-none focus:border-emerald/60"
              />
            </div>
            <Button type="submit" loading={loading} size="lg" className="w-full sm:w-auto">
              <Send className="w-4 h-4" /> Send Message
            </Button>
          </form>
        </Card>
      </div>
    </PublicLayout>
  );
}
