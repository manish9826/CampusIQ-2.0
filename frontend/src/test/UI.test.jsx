import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrandLogo, CircularGauge, ProgressBar } from '../components/UI';
import { AnimatedCounter } from '../animations/AnimatedCounter';

// Basic unit/component smoke tests
describe('CampusIQ UI Primitives', () => {
  it('renders CampusIQ brand logo', () => {
    render(<BrandLogo showTagline />);
    expect(screen.getByText(/Campus/i)).toBeInTheDocument();
    expect(screen.getByText(/v2\.0/i)).toBeInTheDocument();
    expect(screen.getByText(/Placement Intel/i)).toBeInTheDocument();
  });

  it('renders circular gauge label and sublabel', () => {
    render(<CircularGauge value={78} max={100} label="78" sublabel="Readiness / 100" />);
    expect(screen.getByText('78')).toBeInTheDocument();
    expect(screen.getByText('Readiness / 100')).toBeInTheDocument();
  });

  it('renders progress bar with bounded width', () => {
    const { container } = render(<ProgressBar value={120} max={100} />);
    const inner = container.querySelector('[style]');
    expect(inner?.getAttribute('style')).toContain('100%');
  });

  it('renders animated counter prefix and suffix', () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 0);
    render(<AnimatedCounter value={14.5} prefix="₹" suffix=" LPA" />);
    expect(screen.getByText(/₹0\.00 LPA/)).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
