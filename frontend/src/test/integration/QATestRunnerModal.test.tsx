/**
 * FestivaPulseAI — FestivaPulseAI module.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QATestRunnerModal } from '../../components/QATestRunnerModal';
import { api } from '../../services/api';

vi.mock('../../services/api', () => ({
  api: {
    runQATestSuite: vi.fn().mockResolvedValue({
      all_passed: true,
      passed_tests: 7,
      failed_tests: 0,
      total_tests: 7,
      total_duration_ms: 15.0,
      results: [
        {
          id: 'TC-01',
          name: 'Budget Ledger Conservation (No Double-Counting)',
          category: 'Finance Invariant',
          status: 'PASS',
          assertion: 'Spent + Committed + Planned equals ₹2,00,000 without arithmetic drift',
          duration_ms: 2.1,
        },
      ],
    }),
  },
}));

describe('QATestRunnerModal Integration Tests', () => {
  it('does not render when isOpen is false', () => {
    const handleClose = vi.fn();
    render(<QATestRunnerModal isOpen={false} onClose={handleClose} />);
    expect(
      screen.queryByText(/Automated Domain Invariant & Edge-Case Test Runner/i)
    ).not.toBeInTheDocument();
  });

  it('renders modal, executes test suite on click, and displays 100% pass rate', async () => {
    const handleClose = vi.fn();
    render(<QATestRunnerModal isOpen={true} onClose={handleClose} />);

    expect(
      screen.getByText(/Automated Domain Invariant & Edge-Case Test Runner/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Live evaluation evidence verifying zero fake arithmetic/i)
    ).toBeInTheDocument();

    const runBtn = screen.getByRole('button', { name: /Run All Test Cases/i });
    expect(runBtn).toBeInTheDocument();
    fireEvent.click(runBtn);

    await waitFor(() => {
      expect(api.runQATestSuite).toHaveBeenCalled();
      expect(screen.getByText(/100% PASS RATE/i)).toBeInTheDocument();
      expect(screen.getByText(/Budget Ledger Conservation/i)).toBeInTheDocument();
    });

    // Test close button
    const closeBtn = screen.getByRole('button', { name: 'Close' });
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalled();
  });

  it('handles Escape key, backdrop click, failed test results, and API errors', async () => {
    const handleClose = vi.fn();
    (api.runQATestSuite as any).mockResolvedValueOnce({
      all_passed: false,
      passed_tests: 1,
      failed_tests: 1,
      total_tests: 2,
      total_duration_ms: 12.0,
      results: [
        {
          id: 'TC-01',
          name: 'Pass Case',
          category: 'Finance',
          status: 'PASS',
          assertion: 'OK',
          duration_ms: 1.0,
        },
        {
          id: 'TC-02',
          name: 'Fail Case',
          category: 'Safety',
          status: 'FAIL',
          assertion: 'Capacity exceeded',
          duration_ms: 2.0,
        },
      ],
    });

    render(<QATestRunnerModal isOpen={true} onClose={handleClose} />);
    fireEvent.click(screen.getByRole('button', { name: /Run All Test Cases/i }));

    await waitFor(() => {
      expect(screen.getByText('1 Tests Failed')).toBeInTheDocument();
      expect(screen.getByText('FAIL')).toBeInTheDocument();
    });

    // Non-escape key should not close
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(handleClose).not.toHaveBeenCalled();

    // Escape key closes
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(1);

    // Backdrop click closes, inner click does not
    const dialog = screen.getByRole('dialog');
    fireEvent.click(screen.getByText(/Fail Case/i));
    expect(handleClose).toHaveBeenCalledTimes(1);
    fireEvent.click(dialog);
    expect(handleClose).toHaveBeenCalledTimes(2);

    // Rejection path
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    (api.runQATestSuite as any).mockRejectedValueOnce(new Error('QA backend down'));
    fireEvent.click(screen.getByRole('button', { name: /Run All Test Cases/i }));
    await waitFor(() => {
      expect(errSpy).toHaveBeenCalled();
    });
    errSpy.mockRestore();
  });
});
