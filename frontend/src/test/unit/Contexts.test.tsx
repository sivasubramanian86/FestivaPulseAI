/**
 * FestivaPulseAI — Context Providers Unit Tests (Theme, Toast, I18n).
 */

import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ThemeProvider, useTheme } from '../../context/ThemeContext';
import { ToastProvider, useToast } from '../../context/ToastContext';
import { I18nProvider, useTranslation } from '../../i18n';
import { SupportedLanguage } from '../../i18n/types';

const ThemeConsumer: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-val">{theme}</span>
      <button type="button" onClick={toggleTheme}>Toggle</button>
    </div>
  );
};

const ToastConsumer: React.FC = () => {
  const toast = useToast();
  return (
    <div>
      <button type="button" onClick={() => toast.showToast('Default info')}>Default</button>
      <button type="button" onClick={() => toast.success('Success msg')}>Success</button>
      <button type="button" onClick={() => toast.error('Error msg')}>Error</button>
      <button type="button" onClick={() => toast.warning('Warning msg')}>Warning</button>
      <button type="button" onClick={() => toast.info('Info msg')}>Info</button>
    </div>
  );
};

const I18nConsumer: React.FC = () => {
  const { language, setLanguage, t } = useTranslation();
  return (
    <div>
      <span data-testid="lang-val">{language}</span>
      <span data-testid="nav-title">{t.nav.blueprintTab}</span>
      <button type="button" onClick={() => setLanguage('hi')}>Hindi</button>
      <button type="button" onClick={() => setLanguage('unknown' as SupportedLanguage)}>Unknown</button>
    </div>
  );
};

describe('Context Providers Unit Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.documentElement.lang = '';
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('exercises ThemeProvider default, saved light mode, and toggling back and forth', () => {
    localStorage.setItem('festivapulse_theme', 'light');
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-val')).toHaveTextContent('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(screen.getByTestId('theme-val')).toHaveTextContent('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(screen.getByTestId('theme-val')).toHaveTextContent('light');
  });

  it('exercises default context fallback handlers when rendered outside providers', () => {
    render(
      <>
        <ThemeConsumer />
        <ToastConsumer />
        <I18nConsumer />
      </>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
    fireEvent.click(screen.getByRole('button', { name: 'Default' }));
    fireEvent.click(screen.getByRole('button', { name: 'Success' }));
    fireEvent.click(screen.getByRole('button', { name: 'Error' }));
    fireEvent.click(screen.getByRole('button', { name: 'Warning' }));
    fireEvent.click(screen.getByRole('button', { name: 'Info' }));
    fireEvent.click(screen.getByRole('button', { name: 'Hindi' }));

    expect(screen.getByTestId('theme-val')).toHaveTextContent('dark');
    expect(screen.getByTestId('lang-val')).toHaveTextContent('en');
  });

  it('exercises ToastProvider notifications, close button, and auto-dismiss timer', () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <ToastConsumer />
      </ToastProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Default' }));
    fireEvent.click(screen.getByRole('button', { name: 'Success' }));
    fireEvent.click(screen.getByRole('button', { name: 'Error' }));
    fireEvent.click(screen.getByRole('button', { name: 'Warning' }));
    fireEvent.click(screen.getByRole('button', { name: 'Info' }));

    expect(screen.getByText('Default info')).toBeInTheDocument();
    expect(screen.getByText('Success msg')).toBeInTheDocument();
    expect(screen.getByText('Error msg')).toBeInTheDocument();
    expect(screen.getByText('Warning msg')).toBeInTheDocument();
    expect(screen.getByText('Info msg')).toBeInTheDocument();

    // Manually close first toast
    const closeBtns = screen.getAllByRole('button', { name: 'Close notification' });
    fireEvent.click(closeBtns[0]);
    expect(screen.queryByText('Default info')).not.toBeInTheDocument();

    // Auto-dismiss remaining toasts after 4500ms
    act(() => {
      vi.advanceTimersByTime(4600);
    });
    expect(screen.queryByText('Success msg')).not.toBeInTheDocument();
    expect(screen.queryByText('Info msg')).not.toBeInTheDocument();
  });

  it('exercises I18nProvider saved language, switching, and fallback to en', () => {
    localStorage.setItem('festivapulse_lang', 'ta');
    render(
      <I18nProvider>
        <I18nConsumer />
      </I18nProvider>
    );

    expect(screen.getByTestId('lang-val')).toHaveTextContent('ta');
    expect(document.documentElement.lang).toBe('ta');

    fireEvent.click(screen.getByRole('button', { name: 'Hindi' }));
    expect(screen.getByTestId('lang-val')).toHaveTextContent('hi');
    expect(localStorage.getItem('festivapulse_lang')).toBe('hi');

    fireEvent.click(screen.getByRole('button', { name: 'Unknown' }));
    expect(screen.getByTestId('nav-title')).toHaveTextContent('Master Blueprint');
  });
});
