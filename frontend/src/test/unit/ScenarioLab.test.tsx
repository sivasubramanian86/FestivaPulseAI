/**
 * FestivaPulseAI — ScenarioLab Component Unit Tests.
 */

import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ScenarioLab } from '../../components/ScenarioLab';
import { EventBlueprint } from '../../types';

const mockBlueprint: EventBlueprint = {
  id: 'EVT-SCEN-1',
  event_name: 'Scenario Celebration',
  event_type: 'Wedding',
  location: 'Bengaluru',
  target_date: '2026-11-12',
  expected_guests: 300,
  max_venue_capacity: 350,
  total_budget: 1000000,
  currency: 'INR',
  executive_summary: 'Summary',
  personalized_themes: [],
  intergenerational_features: [],
  milestones: [],
  vendor_slas: [],
  initial_risks_and_contingencies: [],
  unverified_assumptions: [],
  created_at: new Date().toISOString(),
  version: 1,
};

describe('ScenarioLab Unit Tests', () => {
  it('renders empty state when blueprint is null', () => {
    render(<ScenarioLab blueprint={null} />);
    expect(screen.getByText(/Initialize a celebration in Tab 1/i)).toBeInTheDocument();
  });

  it('exercises all positive, negative, breach, rain, dispatch, and reset branches', () => {
    render(<ScenarioLab blueprint={mockBlueprint} />);

    // Baseline state
    expect(screen.getByText('Catering Flow Optimal')).toBeInTheDocument();
    expect(screen.getByText('Within Safe Capacity')).toBeInTheDocument();
    expect(screen.getByText('Budget Variance Baseline')).toBeInTheDocument();
    expect(screen.getByText('Timeline Milestones Synchronized')).toBeInTheDocument();

    const attendanceSlider = screen.getByLabelText('Simulate Attendance Headcount Shock');
    const budgetSlider = screen.getByLabelText('Simulate Budget Variance Percentage');
    const delaySlider = screen.getByLabelText('Simulate Timeline Schedule Delay Shock');
    const rainCheckbox = screen.getByLabelText('Toggle Weather Rain Storm Disruption');

    // Positive attendance (causes HSE capacity breach: 300 + 100 > 350)
    fireEvent.change(attendanceSlider, { target: { value: '100' } });
    expect(screen.getByText(/Kitchen Batch Expansion \(\+100 Guests\)/i)).toBeInTheDocument();
    expect(screen.getByText('HSE Capacity Breach!')).toBeInTheDocument();

    // Negative attendance + rain disruption (within capacity)
    fireEvent.change(attendanceSlider, { target: { value: '-50' } });
    fireEvent.click(rainCheckbox);
    expect(screen.getByText(/Surplus Prevention & FSSAI Routing \(-50 Guests\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Weather Inversion \(Rain Disruption Active\)/i)).toBeInTheDocument();

    // Negative budget, then positive budget
    fireEvent.change(budgetSlider, { target: { value: '-15' } });
    expect(screen.getByText(/Budget Compression/i)).toBeInTheDocument();

    fireEvent.change(budgetSlider, { target: { value: '20' } });
    expect(screen.getByText(/Surplus Fund Optimization/i)).toBeInTheDocument();

    // Minor delay (15 min), then severe delay (60 min > 30)
    fireEvent.change(delaySlider, { target: { value: '15' } });
    expect(screen.getByText(/Minor Schedule Delay \(\+15 min\)/i)).toBeInTheDocument();

    fireEvent.change(delaySlider, { target: { value: '60' } });
    expect(screen.getByText(/Timeline Drift & Curfew Hazard \(\+60 min offset\)/i)).toBeInTheDocument();
    expect(screen.getByText('Curfew Breach Alert')).toBeInTheDocument();

    // Dispatch directives
    fireEvent.click(screen.getByRole('button', { name: /Lock & Dispatch Directives/i }));
    expect(screen.getByText('Directives Dispatched to Vendors')).toBeInTheDocument();
    expect(screen.getByText(/Directives cryptographically hashed/i)).toBeInTheDocument();

    // Reset
    fireEvent.click(screen.getByRole('button', { name: /Reset Sandbox/i }));
    expect(screen.getByText('Catering Flow Optimal')).toBeInTheDocument();
    expect(screen.getByText('Lock & Dispatch Directives')).toBeInTheDocument();
  });
});
