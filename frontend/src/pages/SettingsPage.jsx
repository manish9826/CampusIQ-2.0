import React, { useState } from 'react';
import { Bell, LogOut, ShieldCheck, Sliders } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Badge, Button, Card } from '../components/UI';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function SettingsPage() {
  const { user, profile, updateLocalProfile, logout } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const togglePref = async (key) => {
    if (!profile) return;
    setSaving(true);
    try {
      const updated = await api.updateProfile({ [key]: !profile[key] });
      updateLocalProfile(updated);
      push('Preference updated.', 'success');
    } catch (err) {
      push(err.message || 'Could not update setting.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Settings" subtitle="Account preferences, accessibility & session">
      <div className="max-w-3xl space-y-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-emerald" />
            <h2 className="font-display font-semibold text-lg text-ink">Notifications & Motion</h2>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-glass">
            <div>
              <p className="text-sm font-medium text-ink">Placement Digest Preferences</p>
              <p className="text-xs text-ink-muted">Save preference for reminder emails (when SMTP is configured).</p>
            </div>
            <Button
              size="sm"
              variant={profile?.email_notifications ? 'primary' : 'secondary'}
              disabled={saving}
              onClick={() => togglePref('email_notifications')}
            >
              {profile?.email_notifications ? 'Enabled' : 'Disabled'}
            </Button>
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-ink">Reduced Motion Preference</p>
              <p className="text-xs text-ink-muted">Stored on your account alongside browser reduced-motion support.</p>
            </div>
            <Button
              size="sm"
              variant={profile?.reduced_motion ? 'gold' : 'secondary'}
              disabled={saving}
              onClick={() => togglePref('reduced_motion')}
            >
              <Sliders className="w-3.5 h-3.5" />
              {profile?.reduced_motion ? 'Reduced' : 'Standard'}
            </Button>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-gold" />
            <h2 className="font-display font-semibold text-lg text-ink">Security & Session</h2>
          </div>
          <div className="text-sm text-ink-muted space-y-2">
            <p>Signed in as: <strong className="text-ink">{user?.email}</strong></p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Badge variant="emerald">bcrypt Password Hashing</Badge>
              <Badge variant="gold">JWT Bearer Auth</Badge>
              <Badge variant="muted">User-Scoped SQLite/PostgreSQL</Badge>
            </div>
          </div>
          <div className="pt-2">
            <Button
              variant="danger"
              onClick={() => {
                logout();
                navigate('/');
              }}
            >
              <LogOut className="w-4 h-4" /> Sign Out of Session
            </Button>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
