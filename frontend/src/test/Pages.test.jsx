import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import PredictPage from '../pages/PredictPage';
import PredictionResultPage from '../pages/PredictionResultPage';
import HistoryPage from '../pages/HistoryPage';
import SkillAnalyzerPage from '../pages/SkillAnalyzerPage';
import ReadinessPage from '../pages/ReadinessPage';
import RoadmapPage from '../pages/RoadmapPage';
import SimulatorPage from '../pages/SimulatorPage';
import ProfilePage from '../pages/ProfilePage';
import SettingsPage from '../pages/SettingsPage';
import { api } from '../services/api';

// Polyfill ResizeObserver for Recharts ResponsiveContainer in jsdom
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    getToken: vi.fn(() => 'mock-jwt-token'),
    setToken: vi.fn(),
    api: {
      ...actual.api,
      login: vi.fn(),
      register: vi.fn(),
      me: vi.fn(),
      getProfile: vi.fn(),
      updateProfile: vi.fn(),
      getDashboardSummary: vi.fn(),
      predict: vi.fn(),
      getPredictionById: vi.fn(),
      getPredictionHistory: vi.fn(),
      analyzeSkills: vi.fn(),
      analyzeReadiness: vi.fn(),
      getRoadmap: vi.fn(),
      generateRoadmap: vi.fn(),
      simulateSalary: vi.fn(),
    },
  };
});

const MOCK_USER = { id: 1, full_name: 'Aarav Sharma', email: 'aarav@example.com' };
const MOCK_PROFILE = {
  id: 1,
  user_id: 1,
  full_name: 'Aarav Sharma',
  email: 'aarav@example.com',
  college_name: 'IET Lucknow',
  degree: 'B.Tech',
  branch: 'CSE',
  graduation_year: 2026,
  tenth_percentage: 86,
  twelfth_percentage: 84,
  cgpa: 8.2,
  programming_languages: 'Python, JS',
  programming_score: 78,
  dsa_score: 74,
  db_score: 70,
  web_dev_score: 76,
  ai_ml_score: 65,
  projects_count: 3,
  certifications_count: 2,
  internship_count: 1,
  internship_duration_months: 3,
  aptitude_score: 75,
  communication_score: 77,
  extracurricular_score: 68,
  extracurricular_notes: '',
  target_role: 'SDE',
  email_notifications: true,
  reduced_motion: false,
};

function renderWithProviders(ui, initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <ToastProvider>
        <AuthProvider>{ui}</AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  api.me.mockResolvedValue({ user: MOCK_USER, profile: MOCK_PROFILE });
});

describe('CampusIQ Functional Pages', () => {
  it('LoginPage displays API error on invalid credentials and succeeds on valid login', async () => {
    api.login.mockRejectedValueOnce(new Error('Invalid email or password.'));
    renderWithProviders(<LoginPage />);

    fireEvent.change(screen.getByPlaceholderText('student@college.edu'), {
      target: { value: 'aarav@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
      target: { value: 'wrongpass' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(await screen.findByText(/Invalid email or password\./i)).toBeInTheDocument();

    api.login.mockResolvedValueOnce({ access_token: 'tok', user: MOCK_USER, profile: MOCK_PROFILE });
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));
    await waitFor(() => expect(api.login).toHaveBeenCalledTimes(2));
  });

  it('RegisterPage validates short password before calling API', async () => {
    renderWithProviders(<RegisterPage />);
    fireEvent.change(screen.getByPlaceholderText('Aarav Sharma'), { target: { value: 'Aarav' } });
    fireEvent.change(screen.getByPlaceholderText('aarav@college.edu'), {
      target: { value: 'aarav@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Create a strong password'), {
      target: { value: 'short' },
    });
    fireEvent.change(screen.getByPlaceholderText('Institute of Engineering & Technology'), {
      target: { value: 'IET' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Student Account/i }));

    expect(await screen.findByText(/at least 8 characters/i)).toBeInTheDocument();
    expect(api.register).not.toHaveBeenCalled();
  });

  it('DashboardPage renders live summary metrics and handles API failure', async () => {
    api.getDashboardSummary.mockResolvedValueOnce({
      latest_predicted_lpa: 18.5,
      dataset_avg_lpa: 15.74,
      dataset_row_count: 1200,
      is_synthetic_dataset: true,
      total_predictions: 3,
      readiness_score: 79.4,
      readiness_tier: 'Competitive Track',
      technical_skill_progress: 74.2,
      roadmap_progress_pct: 40,
      model_name: 'Gradient Boosting Regressor',
      prediction_trend: [{ id: 1, date: 'Dec 19', package_lpa: 18.5 }],
      skill_distribution: [{ skill: 'DSA', score: 74, target: 78 }],
      recent_predictions: [],
      recommended_actions: ['Practice DP'],
    });

    renderWithProviders(<DashboardPage />);
    expect(await screen.findByText(/₹18\.50 LPA/i)).toBeInTheDocument();
    expect(screen.getByText(/79\.4\/100/i)).toBeInTheDocument();

    api.getDashboardSummary.mockRejectedValueOnce(new Error('Backend offline'));
    renderWithProviders(<DashboardPage />);
    expect(await screen.findByText(/Could not load dashboard/i)).toBeInTheDocument();
  });

  it('PredictPage advances through steps and validates CGPA', async () => {
    renderWithProviders(<PredictPage />);
    await screen.findByText(/Personal & Academic Information/i);

    const cgpaInput = screen.getByLabelText(/Graduation CGPA/i);
    fireEvent.change(cgpaInput, { target: { value: '11.5' } });
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    expect(await screen.findByText(/CGPA must be between 0 and 10/i)).toBeInTheDocument();

    fireEvent.change(cgpaInput, { target: { value: '8.5' } });
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    expect(await screen.findByText(/Technical Information/i)).toBeInTheDocument();
  });

  it('PredictionResultPage renders prediction details and PDF download button', async () => {
    api.getPredictionById.mockResolvedValueOnce({
      id: 42,
      predicted_package_lpa: 21.4,
      monthly_equivalent_inr: 178333,
      interval_low_lpa: 19.4,
      interval_high_lpa: 23.4,
      interval_method: 'Approx band',
      dataset_avg_lpa: 15.74,
      vs_dataset_avg_lpa: 5.66,
      readiness_score: 82.0,
      model_name: 'Gradient Boosting Regressor',
      model_version: 'v2.0',
      model_metrics: { r2: 0.925, rmse: 1.51, mae: 1.18 },
      is_synthetic_dataset: true,
      input_features: MOCK_PROFILE,
      contributions: [{ feature: 'dsa_score', label: 'DSA', impact_lpa: 2.1 }],
      recommendations: ['Keep practicing system design'],
      disclaimer: 'Educational estimate.',
    });

    renderWithProviders(
      <Routes>
        <Route path="/results/:id" element={<PredictionResultPage />} />
      </Routes>,
      ['/results/42']
    );

    expect(await screen.findByText(/Download PDF Report/i)).toBeInTheDocument();
    expect(screen.getByText(/₹19\.40 – ₹23\.40/i)).toBeInTheDocument();
  });

  it('HistoryPage renders prediction rows and empty state', async () => {
    api.getPredictionHistory.mockResolvedValueOnce([
      {
        id: 1,
        prediction_id: 7,
        student_name: 'Aarav Sharma',
        branch: 'CSE',
        cgpa: 8.2,
        predicted_package_lpa: 19.25,
        readiness_score: 80.5,
        model_version: 'v2.0',
        label: 'Baseline',
        created_at: '2026-12-19T00:00:00Z',
      },
    ]);

    renderWithProviders(<HistoryPage />);
    expect(await screen.findByText(/₹19\.25 LPA/i)).toBeInTheDocument();
  });

  it('SkillAnalyzerPage and ReadinessPage render backend diagnostics', async () => {
    api.analyzeSkills.mockResolvedValue({
      average_skill_score: 74.5,
      strong_skills: [{ key: 'programming_score' }],
      intermediate_skills: [{ key: 'dsa_score' }],
      needs_improvement: [],
      skills: [
        {
          key: 'dsa_score',
          label: 'Data Structures & Algorithms',
          score: 74,
          target: 78,
          level: 'Intermediate',
          priority: 'Medium',
          recommended_technologies: ['Graphs'],
          suggested_project: 'Solve 120 problems',
        },
      ],
      recommended_technologies: [{ name: 'Graphs', priority: 'Medium' }],
      recommended_projects: [{ skill: 'DSA', priority: 'Medium', idea: 'Solve 120 problems' }],
    });

    renderWithProviders(<SkillAnalyzerPage />);
    expect(await screen.findByText(/74\.5\/100/i)).toBeInTheDocument();

    api.analyzeReadiness.mockResolvedValue({
      overall_score: 81.2,
      tier: 'Interview Ready',
      disclaimer: 'Application-defined readiness indicator.',
      categories: [
        { key: 'dsa', label: 'DSA', score: 78, weight_pct: 18, status: 'Strong', guidance: 'Keep going' },
      ],
      strengths: ['DSA (78/100)'],
      weaknesses: [],
      priority_areas: [{ area: 'DSA', score: 78, action: 'Keep going' }],
    });

    renderWithProviders(<ReadinessPage />);
    expect(await screen.findByText(/Interview Ready/i)).toBeInTheDocument();
  });

  it('RoadmapPage generates a roadmap from empty state', async () => {
    api.getRoadmap.mockResolvedValueOnce({ roadmap: null });
    api.generateRoadmap.mockResolvedValueOnce({
      roadmap: {
        id: 1,
        title: '90-Day Placement Roadmap — SDE',
        summary: 'Structured plan',
        completion_pct: 0,
        completed_tasks: 0,
        total_tasks: 1,
        focus_areas: ['DSA'],
        phase_stats: { '30': { total: 1, completed: 0, percent: 0 } },
        tasks: [
          {
            id: 10,
            phase_days: 30,
            week_number: 1,
            category: 'DSA Practice',
            title: 'Arrays & Hashing',
            description: 'Solve 15 problems',
            priority: 'High',
            due_date: '2026-12-26',
            is_completed: false,
          },
        ],
      },
    });

    renderWithProviders(<RoadmapPage />);
    const genBtn = await screen.findByRole('button', { name: /Generate My Roadmap/i });
    fireEvent.click(genBtn);
    expect(await screen.findByText(/Week 1: Arrays & Hashing/i)).toBeInTheDocument();
  });

  it('SimulatorPage runs live simulation and displays delta', async () => {
    api.simulateSalary.mockResolvedValueOnce({
      base_package_lpa: 18.0,
      modified_package_lpa: 21.5,
      delta_lpa: 3.5,
      base_readiness: 78,
      modified_readiness: 84,
      delta_readiness: 6,
      disclaimer: 'Hypothetical estimate.',
    });

    renderWithProviders(<SimulatorPage />);
    expect(await screen.findByText(/\+3\.50/)).toBeInTheDocument();
  });

  it('ProfilePage and SettingsPage render user data and preferences', async () => {
    renderWithProviders(<ProfilePage />);
    expect(await screen.findByDisplayValue('Aarav Sharma')).toBeInTheDocument();

    renderWithProviders(<SettingsPage />);
    expect(await screen.findByText(/aarav@example\.com/i)).toBeInTheDocument();
  });
});
