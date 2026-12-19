import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

function shotDir(projectName) {
  const dir = path.join('e2e', 'screenshots', projectName);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

test.describe('CampusIQ 2.0 Full Browser QA', () => {
  test('public routes, auth, full E2E journey, and responsive checks', async ({ page }, testInfo) => {
    const project = testInfo.project.name;
    const shots = shotDir(project);
    const consoleErrors = [];
    const failedRequests = [];

    page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(`console.error: ${msg.text()}`);
      }
    });
    page.on('response', (res) => {
      if (res.status() >= 500) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    const assertNoOverflow = async (label) => {
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - window.innerWidth;
      });
      expect(overflow, `Horizontal overflow on ${label} (${project})`).toBeLessThanOrEqual(2);
    };

    // 1. Landing Page & 3D Hero
    await page.goto('/');
    await expect(page.getByText(/Your Future Salary Starts With/i)).toBeVisible();
    await assertNoOverflow('Landing');
    await page.screenshot({ path: path.join(shots, '01-landing.png'), fullPage: false });

    // 2. About, Contact & 404
    await page.goto('/about');
    await expect(page.getByText(/Campus Salary and Package Prediction/i)).toBeVisible();
    await assertNoOverflow('About');

    await page.goto('/contact');
    await expect(page.getByText(/Get In Touch/i)).toBeVisible();
    await assertNoOverflow('Contact');

    await page.goto('/nonexistent-qa-route');
    await expect(page.getByText('404')).toBeVisible();
    await assertNoOverflow('404');

    // 3. Login & Registration
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: /Welcome Back/i })).toBeVisible();
    await assertNoOverflow('Login');

    const uniqueEmail = `qa_${project}_${Date.now()}@example.com`;
    await page.goto('/register');
    await page.getByPlaceholder('Aarav Sharma').fill(`QA ${project}`);
    await page.getByPlaceholder('aarav@college.edu').fill(uniqueEmail);
    await page.getByPlaceholder('Create a strong password').fill('QaPass123!');
    await page.getByPlaceholder('Institute of Engineering & Technology').fill('QA Institute');
    await page.getByRole('button', { name: /Create Student Account/i }).click();

    // 4. Dashboard
    await page.waitForURL('**/dashboard');
    await expect(page.getByText(/Placement Intelligence Overview/i)).toBeVisible();
    await assertNoOverflow('Dashboard');
    await page.screenshot({ path: path.join(shots, '02-dashboard.png'), fullPage: false });

    // 5. Salary Prediction 4-Step Workflow -> Results
    await page.goto('/predict');
    await expect(page.getByText(/Personal & Academic Information/i)).toBeVisible();
    await page.getByRole('button', { name: /Next Step/i }).click();
    await expect(page.getByText(/Technical Information/i)).toBeVisible();
    await page.getByRole('button', { name: /Next Step/i }).click();
    await expect(page.getByText(/Professional Information/i)).toBeVisible();
    await page.getByRole('button', { name: /Next Step/i }).click();
    await expect(page.getByText(/Review Before Prediction/i)).toBeVisible();
    await page.getByRole('button', { name: /Predict My Package/i }).click();

    await page.waitForURL('**/results/**');
    await expect(page.getByText(/Estimated Annual Campus Package/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Download PDF Report/i })).toBeVisible();
    await assertNoOverflow('PredictionResult');
    await page.screenshot({ path: path.join(shots, '03-result.png'), fullPage: false });

    // 6. History
    await page.goto('/history');
    await expect(page.getByPlaceholder(/Search by student/i)).toBeVisible();
    await assertNoOverflow('History');

    // 7. Company Insights
    await page.goto('/insights');
    await expect(page.getByText(/Product Software Engineering/i)).toBeVisible();
    await assertNoOverflow('Insights');

    // 8. Analytics
    await page.goto('/analytics');
    await expect(page.getByText(/1\. CGPA vs Salary/i)).toBeVisible();
    await assertNoOverflow('Analytics');
    await page.screenshot({ path: path.join(shots, '04-analytics.png'), fullPage: false });

    // 9. Skill Analyzer
    await page.goto('/skills');
    await expect(page.getByText(/Skill Radar Comparison/i)).toBeVisible();
    await assertNoOverflow('Skills');

    // 10. Placement Readiness
    await page.goto('/readiness');
    await expect(page.getByText(/Category-Wise Breakdown/i)).toBeVisible();
    await assertNoOverflow('Readiness');

    // 11. Career Roadmap
    await page.goto('/roadmap');
    const genBtn = page.getByRole('button', { name: /Generate My Roadmap/i });
    await expect(genBtn).toBeVisible();
    await genBtn.click();
    await expect(page.getByText(/30-Day Foundation Plan/i)).toBeVisible();
    await assertNoOverflow('Roadmap');

    // 12. What-If Simulator
    await page.goto('/simulator');
    await expect(page.getByText(/Hypothetical Comparison/i)).toBeVisible();
    await assertNoOverflow('Simulator');

    // 13. Profile & Settings
    await page.goto('/profile');
    await expect(page.getByText(/Academic Details/i)).toBeVisible();
    await assertNoOverflow('Profile');

    await page.goto('/settings');
    await expect(page.getByText(/Notifications & Motion/i)).toBeVisible();
    await assertNoOverflow('Settings');

    expect(failedRequests, `5xx requests: ${failedRequests.join(', ')}`).toEqual([]);
    expect(consoleErrors, `Console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
  });
});
