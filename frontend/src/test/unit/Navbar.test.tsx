/**
 * FestivaPulseAI — FestivaPulseAI module.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Navbar } from '../../components/Navbar';
import { ThemeProvider } from '../../context/ThemeContext';
import { I18nProvider } from '../../i18n/I18nContext';

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <ThemeProvider>
      <I18nProvider>{ui}</I18nProvider>
    </ThemeProvider>
  );
};

describe('Navbar Component Unit Tests', () => {
  it('renders brand title, tagline, and navigation tabs', () => {
    const setActiveTab = vi.fn();
    const setXrayOpen = vi.fn();
    const onOpenQAModal = vi.fn();
    const onOpenGuidedTour = vi.fn();

    renderWithProviders(
      <Navbar
        activeTab="blueprint"
        setActiveTab={setActiveTab}
        xrayOpen={false}
        setXrayOpen={setXrayOpen}
        onOpenQAModal={onOpenQAModal}
        onOpenGuidedTour={onOpenGuidedTour}
      />
    );

    expect(screen.getByText('FestivaPulseAI')).toBeInTheDocument();
    expect(screen.queryByText('GCP RUN READY')).not.toBeInTheDocument();

    // Verify navigation tabs
    const pulseTab = screen.getAllByRole('button', { name: /Live Event Pulse/i })[0];
    expect(pulseTab).toBeInTheDocument();
    fireEvent.click(pulseTab);
    expect(setActiveTab).toHaveBeenCalledWith('pulse');

    // Verify Guided Tour button
    const tourBtn = screen.getByRole('button', { name: /Guided Tour/i });
    expect(tourBtn).toBeInTheDocument();
    fireEvent.click(tourBtn);
    expect(onOpenGuidedTour).toHaveBeenCalled();

    // Verify Telemetry X-Ray button
    const xrayBtn = screen.getByRole('button', { name: /Telemetry X-Ray/i });
    expect(xrayBtn).toBeInTheDocument();
    fireEvent.click(xrayBtn);
    expect(setXrayOpen).toHaveBeenCalled();
  });

  it('handles language selection changes and theme toggle', () => {
    renderWithProviders(
      <Navbar
        activeTab="blueprint"
        setActiveTab={vi.fn()}
        xrayOpen={false}
        setXrayOpen={vi.fn()}
        onOpenQAModal={vi.fn()}
        onOpenGuidedTour={vi.fn()}
      />
    );

    const langSelect = screen.getByRole('combobox');
    expect(langSelect).toBeInTheDocument();
    fireEvent.change(langSelect, { target: { value: 'ta' } });
    expect((langSelect as HTMLSelectElement).value).toBe('ta');

    // Theme toggle button
    const themeBtn = screen.getByRole('button', { name: /Toggle Color Theme/i });
    expect(themeBtn).toBeInTheDocument();
    fireEvent.click(themeBtn);
  });

  it('handles all desktop and mobile tabs, xrayOpen active state, and optional QA modal button', () => {
    const setActiveTab = vi.fn();
    const onOpenQAModal = vi.fn();

    const { rerender } = renderWithProviders(
      <Navbar
        activeTab="pulse"
        setActiveTab={setActiveTab}
        xrayOpen={true}
        setXrayOpen={vi.fn()}
        onOpenQAModal={onOpenQAModal}
        onOpenGuidedTour={vi.fn()}
      />
    );

    // Click QA Suite button
    fireEvent.click(screen.getByRole('button', { name: /QA Suite/i }));
    expect(onOpenQAModal).toHaveBeenCalledTimes(1);

    // Click all desktop tabs
    fireEvent.click(screen.getByTestId('tab-blueprint'));
    fireEvent.click(screen.getByTestId('tab-rescue'));
    fireEvent.click(screen.getByTestId('tab-ledger'));
    fireEvent.click(screen.getByTestId('tab-scenario'));

    // Click all mobile tabs
    fireEvent.click(screen.getByTestId('mobile-tab-blueprint'));
    fireEvent.click(screen.getByTestId('mobile-tab-pulse'));
    fireEvent.click(screen.getByTestId('mobile-tab-rescue'));
    fireEvent.click(screen.getByTestId('mobile-tab-ledger'));
    fireEvent.click(screen.getByTestId('mobile-tab-scenario'));

    expect(setActiveTab).toHaveBeenCalledWith('blueprint');
    expect(setActiveTab).toHaveBeenCalledWith('pulse');
    expect(setActiveTab).toHaveBeenCalledWith('rescue');
    expect(setActiveTab).toHaveBeenCalledWith('ledger');
    expect(setActiveTab).toHaveBeenCalledWith('scenario');

    // Rerender with activeTab variants and without onOpenQAModal
    for (const tab of ['rescue', 'ledger', 'scenario'] as const) {
      rerender(
        <ThemeProvider>
          <I18nProvider>
            <Navbar
              activeTab={tab}
              setActiveTab={setActiveTab}
              xrayOpen={false}
              setXrayOpen={vi.fn()}
              onOpenGuidedTour={vi.fn()}
            />
          </I18nProvider>
        </ThemeProvider>
      );
    }
    expect(screen.queryByRole('button', { name: /QA Suite/i })).not.toBeInTheDocument();
  });
});
