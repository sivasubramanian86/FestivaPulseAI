/**
 * FestivaPulseAI — GenAIXRayDrawer Unit Tests.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GenAIXRayDrawer } from '../../components/GenAIXRayDrawer';
import { GenAITelemetryTrace } from '../../types';

describe('GenAIXRayDrawer Unit Tests', () => {
  it('returns null when isOpen is false', () => {
    const { container } = render(
      <GenAIXRayDrawer isOpen={false} onClose={vi.fn()} telemetry={null} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders empty state when telemetry is null and handles close', () => {
    const onClose = vi.fn();
    render(<GenAIXRayDrawer isOpen={true} onClose={onClose} telemetry={null} />);

    expect(screen.getByText(/No telemetry trace recorded yet/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close Inspector Drawer' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders complete telemetry trace payload when provided', () => {
    const telemetry: GenAITelemetryTrace = {
      trace_id: 'TR-1',
      timestamp: new Date().toISOString(),
      active_agent: 'EventSupervisorAgent',
      purpose: 'Synthesize blueprint',
      raw_prompt_sent: 'Generate wedding blueprint',
      structured_json_response: { status: 'ok', guests: 350 },
      latency_ms: 142,
      token_usage_estimated: 920,
      dynamic_diff_summary: 'Verified 0 arithmetic drift',
      is_live_call: true,
    };

    render(<GenAIXRayDrawer isOpen={true} onClose={vi.fn()} telemetry={telemetry} />);

    expect(screen.getByText('EventSupervisorAgent')).toBeInTheDocument();
    expect(screen.getByText('142 ms')).toBeInTheDocument();
    expect(screen.getByText('Synthesize blueprint')).toBeInTheDocument();
    expect(screen.getByText('~920 tokens')).toBeInTheDocument();
    expect(screen.getByText('Generate wedding blueprint')).toBeInTheDocument();
    expect(screen.getByText(/Verified 0 arithmetic drift/i)).toBeInTheDocument();
  });
});
