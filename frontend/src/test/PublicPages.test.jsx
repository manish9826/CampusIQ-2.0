import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import LandingPage from '../pages/LandingPage';
import CompanyInsightsPage from '../pages/CompanyInsightsPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import AboutPage from '../pages/AboutPage';
import ContactPage from '../pages/ContactPage';
import NotFoundPage from '../pages/NotFoundPage';
import { api } from '../services/api';

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock 3D scene so jsdom doesn't require WebGL context
vi.mock('../three/EmeraldHeroScene', () => ({
  default: () => <div data-testid="mock-3d-scene">3D Scene</div>,
}));

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    getToken: vi.fn(() => null),
    setToken: vi.fn(),
    api: {
      ...actual.api,
      me: vi.fn(),
      getModelMetrics: vi.fn(),
      getInsights: vi.fn(),
      getAnalytics: vi.fn(),
      submitContact: vi.fn(),
    },
  };
});

function renderPage(ui) {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <AuthProvider>{ui}</AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  api.getModelMetrics.mockResolvedValue({
    model_version: 'v2.0-20261219',
    selected_model: 'Gradient Boosting Regressor',
    dataset_stats: { row_count: 1200, avg_package_lpa: 15.74 },
    selected_metrics: { test_metrics: { r2: 0.925, rmse: 1.5121, mae: 1.1862 } },
    model_comparison: [
      {
        model_name: 'Gradient Boosting Regressor',
        is_selected: true,
        test_metrics: { r2: 0.925, rmse: 1.5121, mae: 1.1862 },
      },
    ],
  });
});

describe('CampusIQ Public & Remaining Pages', () => {
  it('LandingPage renders hero, workflow, features, and live model metrics', async () => {
    renderPage(<LandingPage />);
    expect(await screen.findByText(/Your Future Salary Starts With/i)).toBeInTheDocument();
    expect(screen.getByText(/How CampusIQ Works/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Gradient Boosting Regressor/i).length).toBeGreaterThan(0);
  });

  it('CompanyInsightsPage renders honesty disclosure, role categories, and dataset benchmarks', async () => {
    api.getInsights.mockResolvedValue({
      is_synthetic_dataset: true,
      disclosure: 'No company-specific hiring counts or partnerships are fabricated.',
      sample_size: 1200,
      role_categories: [
        {
          category: 'Product Software Engineering',
          roles: ['Software Development Engineer'],
          core_skills: ['DSA', 'SQL'],
          branch_affinity: ['CSE', 'IT'],
          prep_tip: 'Focus on problem-solving.',
        },
      ],
      dataset_benchmarks: [
        { branch: 'CSE', sample_count: 346, avg_lpa: 18.2, median_lpa: 17.5 },
      ],
    });

    renderPage(<CompanyInsightsPage />);
    expect(await screen.findByText(/Product Software Engineering/i)).toBeInTheDocument();
    expect(screen.getByText(/No company-specific hiring counts/i)).toBeInTheDocument();
    expect(screen.getByText(/₹18\.2 LPA/i)).toBeInTheDocument();
  });

  it('AnalyticsPage renders dataset summary and all 8 chart sections', async () => {
    api.getAnalytics.mockResolvedValue({
      sample_size: 1200,
      available_branches: ['CSE', 'IT'],
      is_synthetic_dataset: true,
      summary: { avg_lpa: 15.74, median_lpa: 14.98, min_lpa: 4.39, max_lpa: 36.14, avg_cgpa: 7.4 },
      cgpa_scatter: [{ cgpa: 8.2, package_lpa: 18.0 }],
      internship_vs_salary: [{ label: '1 Intern', avg_lpa: 16.0, median_lpa: 15.5 }],
      projects_vs_salary: [{ projects: '3', avg_lpa: 15.2 }],
      branch_vs_salary: [{ branch: 'CSE', avg_lpa: 18.2, median_lpa: 17.5, max_lpa: 36.1, count: 346 }],
      skills_vs_salary: [{ band: '(65, 75]', avg_lpa: 16.4 }],
      salary_distribution: [{ range: '10-15', count: 300 }],
      model_comparison: [
        { model_name: 'Gradient Boosting Regressor', test_metrics: { rmse: 1.51, mae: 1.18, r2: 0.925 } },
      ],
      feature_importance: [{ label: 'DSA Proficiency', importance: 0.35 }],
    });

    renderPage(<AnalyticsPage />);
    expect(await screen.findByText(/1\. CGPA vs Salary/i)).toBeInTheDocument();
    expect(screen.getByText(/8\. Permutation Feature Importance/i)).toBeInTheDocument();
  });

  it('AboutPage renders ML architecture and current pipeline metadata', async () => {
    renderPage(<AboutPage />);
    expect(await screen.findByText(/Campus Salary and Package Prediction/i)).toBeInTheDocument();
    expect(await screen.findByText(/Gradient Boosting Regressor/i)).toBeInTheDocument();
  });

  it('ContactPage submits validated inquiry and displays acknowledgement', async () => {
    api.submitContact.mockResolvedValueOnce({
      status: 'received',
      message: 'Thank you, Test User. Your inquiry has been validated.',
    });

    renderPage(<ContactPage />);
    const inputs = screen.getAllByRole('textbox');
    fireEvent.change(inputs[0], { target: { value: 'Test User' } });
    fireEvent.change(inputs[1], { target: { value: 'test@example.com' } });
    fireEvent.change(inputs[2], { target: { value: 'Question about ML' } });
    fireEvent.change(inputs[3], { target: { value: 'Testing the contact form submission.' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));

    await waitFor(() => expect(api.submitContact).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/Your inquiry has been validated/i)).toBeInTheDocument();
  });

  it('NotFoundPage renders 404 heading and Return Home link', () => {
    renderPage(<NotFoundPage />);
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Return Home/i })).toHaveAttribute('href', '/');
  });
});
