import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Custom geometric CampusIQ emblem: faceted obsidian hexagon, emerald orbital arc,
 * ascending signal bar, and champagne-gold apex marker.
 */
export function BrandLogo({ size = 'md', showTagline = false }) {
  const dim = size === 'sm' ? 28 : size === 'lg' ? 40 : 34;
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M20 2.5L35 11.16V28.84L20 37.5L5 28.84V11.16L20 2.5Z"
          fill="#0E1712"
          stroke="url(#ciqHexStroke)"
          strokeWidth="1.6"
        />
        <path
          d="M12.5 26L18 19.5L22.5 22.8L28.5 13.5"
          stroke="#00C897"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="28.5" cy="13.5" r="2.6" fill="#D6B779" />
        <path
          d="M20 7.2L20 10.2"
          stroke="rgba(214,183,121,0.7)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="ciqHexStroke" x1="5" y1="2.5" x2="35" y2="37.5" gradientUnits="userSpaceOnUse">
            <stop stopColor="#00C897" />
            <stop offset="0.65" stopColor="#123B2C" />
            <stop offset="1" stopColor="#D6B779" />
          </linearGradient>
        </defs>
      </svg>
      <div className="leading-none">
        <span className="font-display font-bold tracking-[0.04em] text-ink text-[15px] uppercase">
          Campus<span className="text-emerald">IQ</span>
          <span className="font-mono text-[10px] font-medium text-gold ml-1.5 tracking-normal">
            v2.0
          </span>
        </span>
        {showTagline && (
          <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-muted mt-1">
            Placement Intel
          </p>
        )}
      </div>
    </div>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald/70 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]';
  const sizes = {
    sm: 'px-3.5 py-2 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  };
  const variants = {
    primary:
      'bg-gradient-to-r from-emerald to-[#06A77D] text-obsidian shadow-emerald-sm hover:shadow-emerald hover:brightness-110',
    gold: 'bg-gold-gradient text-obsidian shadow-gold hover:brightness-105',
    secondary:
      'bg-card/80 text-ink border border-glass hover:border-emerald/45 hover:bg-emerald-deep/40',
    ghost: 'text-ink-muted hover:text-ink hover:bg-white/5',
    danger:
      'bg-rose-500/15 text-rose-200 border border-rose-500/35 hover:bg-rose-500/25',
  };

  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Card({ children, className = '', gold = false, hover = false, ...props }) {
  return (
    <div
      className={`${gold ? 'glass-panel-gold' : 'glass-panel'} rounded-2xl p-6 ${
        hover
          ? 'transition-all duration-300 hover:border-emerald/40 hover:-translate-y-0.5 hover:shadow-emerald-sm'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({ children, variant = 'emerald', className = '' }) {
  const styles = {
    emerald: 'bg-emerald/12 text-emerald-mint border-emerald/30',
    gold: 'bg-gold/12 text-gold border-gold/30',
    muted: 'bg-white/5 text-ink-muted border-white/10',
    danger: 'bg-rose-500/12 text-rose-200 border-rose-500/30',
    warning: 'bg-amber-500/12 text-amber-200 border-amber-500/30',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Input({ label, error, hint, className = '', id, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-ink-muted uppercase tracking-wider">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full rounded-xl bg-obsidian-secondary/90 border ${
          error ? 'border-rose-500/60 focus:border-rose-400' : 'border-glass focus:border-emerald/60'
        } px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/55 focus:outline-none focus:ring-2 focus:ring-emerald/20 transition-colors ${className}`}
        {...props}
      />
      {hint && !error && <p className="text-xs text-ink-muted/80">{hint}</p>}
      {error && <p className="text-xs text-rose-300">{error}</p>}
    </div>
  );
}

export function Select({ label, options = [], error, className = '', id, ...props }) {
  const selectId = id || label?.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-medium text-ink-muted uppercase tracking-wider">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full rounded-xl bg-obsidian-secondary border ${
          error ? 'border-rose-500/60' : 'border-glass focus:border-emerald/60'
        } px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-emerald/20 transition-colors ${className}`}
        {...props}
      >
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={val} value={val} className="bg-obsidian-secondary text-ink">
              {lbl}
            </option>
          );
        })}
      </select>
      {error && <p className="text-xs text-rose-300">{error}</p>}
    </div>
  );
}

export function SliderField({ label, value, min = 0, max = 100, step = 1, unit = '', onChange }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-ink-muted font-medium uppercase tracking-wider">{label}</span>
        <span className="text-gold font-semibold tabular-nums">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full ciq-slider"
      />
    </div>
  );
}

export function ProgressBar({ value = 0, max = 100, color = 'emerald', height = 'h-2' }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const fill =
    color === 'gold'
      ? 'bg-gradient-to-r from-[#B5924C] to-gold'
      : color === 'danger'
      ? 'bg-gradient-to-r from-rose-600 to-rose-400'
      : 'bg-gradient-to-r from-emerald-deep via-emerald to-emerald-mint';
  return (
    <div className={`w-full ${height} rounded-full bg-white/5 overflow-hidden border border-white/5`}>
      <div
        className={`${height} rounded-full ${fill} transition-all duration-500 ease-out`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-xl' }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={`glass-panel rounded-2xl w-full ${maxWidth} max-h-[90vh] overflow-y-auto p-6 border border-emerald/25`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-glass">
          <h3 className="text-lg font-display font-semibold text-ink">{title}</h3>
          <button
            onClick={onClose}
            className="text-ink-muted hover:text-ink text-sm px-2 py-1 rounded-lg hover:bg-white/5"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PageLoader({ label = 'Loading intelligence...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3 text-ink-muted">
      <div className="w-10 h-10 rounded-full border-2 border-emerald/25 border-t-emerald animate-spin" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="glass-panel rounded-2xl p-10 text-center flex flex-col items-center gap-3">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-emerald/10 border border-emerald/25 flex items-center justify-center text-emerald">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-lg font-display font-semibold text-ink">{title}</h3>
      <p className="text-sm text-ink-muted max-w-md">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function CircularGauge({ value = 0, max = 100, label = '', sublabel = '', size = 180 }) {
  const stroke = 12;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / max));
  const offset = circ * (1 - pct);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ciqGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00C897" />
            <stop offset="65%" stopColor="#A5F3D0" />
            <stop offset="100%" stopColor="#D6B779" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ciqGaugeGrad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span className="text-3xl font-display font-bold text-gradient-gold tabular-nums">
          {label}
        </span>
        {sublabel && <span className="text-xs text-ink-muted mt-0.5">{sublabel}</span>}
      </div>
    </div>
  );
}

export function SyntheticDataBanner({ compact = false }) {
  return (
    <div
      className={`rounded-xl border border-gold/25 bg-gold/[0.06] text-xs text-gold/95 ${
        compact ? 'px-3 py-2' : 'px-4 py-3'
      } flex items-start gap-2.5`}
    >
      <span className="inline-block w-2 h-2 rounded-full bg-gold mt-1 shrink-0" />
      <p className="leading-relaxed">
        <strong>Demonstration Disclosure:</strong> Model metrics and dataset benchmarks currently use a{' '}
        <strong>synthetic demonstration dataset</strong> generated for educational development — not real
        university placement outcomes or guaranteed salary offers.
      </p>
    </div>
  );
}

export function InfoTooltip({ text, children }) {
  return (
    <span className="relative group inline-flex items-center cursor-help">
      {children}
      <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 rounded-lg bg-obsidian border border-emerald/30 px-3 py-2 text-[11px] text-ink shadow-card z-40">
        {text}
      </span>
    </span>
  );
}
