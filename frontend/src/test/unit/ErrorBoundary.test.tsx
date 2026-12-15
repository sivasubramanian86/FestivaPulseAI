/**
 * FestivaPulseAI — ErrorBoundary Component Unit Tests.
 */

import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorBoundary } from '../../components/ErrorBoundary';

const Thrower: React.FC<{ shouldThrow: boolean }> = ({ shouldThrow }) => {
  if (shouldThrow) {
    throw new Error('Simulated cockpit crash');
  }
  return <div>Safe Child Rendered</div>;
};

describe('ErrorBoundary Unit Tests', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders children normally when no runtime error occurs', () => {
    render(
      <ErrorBoundary>
        <Thrower shouldThrow={false} />
      </ErrorBoundary>
    );
    expect(screen.getByText('Safe Child Rendered')).toBeInTheDocument();
  });

  it('catches render exceptions, displays custom fallbackTitle, recovers via onReset, and reloads', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const reloadMock = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...window.location, reload: reloadMock },
    });

    const onReset = vi.fn();
    let shouldThrow = true;

    const DynamicChild: React.FC = () => {
      if (shouldThrow) throw new Error('Simulated cockpit crash');
      return <div>Recovered Child</div>;
    };

    render(
      <ErrorBoundary fallbackTitle="Custom Recovery Header" onReset={onReset}>
        <DynamicChild />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Custom Recovery Header')).toBeInTheDocument();
    expect(screen.getByText(/Error: Simulated cockpit crash/i)).toBeInTheDocument();

    // Test reload button
    fireEvent.click(screen.getByRole('button', { name: /Reload Application/i }));
    expect(reloadMock).toHaveBeenCalledTimes(1);

    // Fix child and recover
    shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: /Recover Isolated View/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Recovered Child')).toBeInTheDocument();
  });

  it('uses default fallbackTitle and resets cleanly when onReset is omitted', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;

    const DynamicChild: React.FC = () => {
      if (shouldThrow) throw new Error('Second crash');
      return <div>Clean Recovery</div>;
    };

    render(
      <ErrorBoundary>
        <DynamicChild />
      </ErrorBoundary>
    );

    expect(screen.getByText('Celebration Cockpit Recovery Alert')).toBeInTheDocument();
    shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: /Recover Isolated View/i }));
    expect(screen.getByText('Clean Recovery')).toBeInTheDocument();
  });
});
