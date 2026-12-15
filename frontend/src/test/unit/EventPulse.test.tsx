/**
 * FestivaPulseAI — EventPulse Component Unit Tests.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EventPulse } from '../../components/EventPulse';
import { BudgetLedger, EventBlueprint, FoodSufficiencyRadar } from '../../types';

const mockBlueprint: EventBlueprint = {
  id: 'EVT-PULSE-1',
  event_name: 'Royal Pulse Test',
  event_type: 'Wedding',
  location: 'Bengaluru',
  target_date: '2026-11-12',
  expected_guests: 300,
  max_venue_capacity: 450,
  total_budget: 900000,
  currency: 'INR',
  executive_summary: 'Summary',
  personalized_themes: [],
  intergenerational_features: [],
  milestones: [],
  vendor_slas: [],
  initial_risks_and_contingencies: [],
  unverified_assumptions: [],
  created_at: new Date().toISOString(),
  version: 2,
};

const mockLedger: BudgetLedger = {
  event_id: 'EVT-PULSE-1',
  approved_total: 900000,
  currency: 'INR',
  categories: [],
  spent_total: 250000,
  committed_unpaid_total: 350000,
  uncommitted_planned_total: 200000,
  contingency_allocation: 100000,
  projected_final_cost: 900000,
  variance: 0,
  is_in_deficit: false,
};

const mockRadar: FoodSufficiencyRadar = {
  event_id: 'EVT-PULSE-1',
  timestamp: new Date().toISOString(),
  overall_attendance_expected: 300,
  actual_checked_in: 210,
  categories: [],
  total_shortfall_count: 0,
  total_surplus_count: 10,
  stale_data_warning: false,
};

describe('EventPulse Unit Tests', () => {
  it('renders uninitialized placeholder when blueprint is null', () => {
    render(
      <EventPulse
        blueprint={null}
        foodRadar={null}
        ledger={null}
        onUpdatePulse={vi.fn().mockResolvedValue(undefined)}
        onGenerateFssaiManifest={vi.fn().mockResolvedValue(undefined)}
        onTriggerRescueIncident={vi.fn()}
        loading={false}
      />
    );

    expect(screen.getByText('Event Not Initialized')).toBeInTheDocument();
  });

  it('renders KPIs, handles attendance slider and all 4 shock triggers', () => {
    const onUpdatePulse = vi.fn().mockResolvedValue(undefined);
    const onTriggerRescueIncident = vi.fn();

    render(
      <EventPulse
        blueprint={mockBlueprint}
        foodRadar={mockRadar}
        ledger={mockLedger}
        onUpdatePulse={onUpdatePulse}
        onGenerateFssaiManifest={vi.fn().mockResolvedValue(undefined)}
        onTriggerRescueIncident={onTriggerRescueIncident}
        loading={false}
      />
    );

    expect(screen.getByText(/v2\.0 \(Synchronized\)/i)).toBeInTheDocument();
    expect(screen.getByText(/2,?50,000/)).toBeInTheDocument();

    // Attendance slider change
    const slider = screen.getByLabelText('Simulate Gate Attendance Headcount');
    fireEvent.change(slider, { target: { value: '275' } });
    expect(onUpdatePulse).toHaveBeenCalledWith({
      actual_checked_in: 275,
      revised_expected_guests: 300,
    });

    // All 4 shock injection buttons
    fireEvent.click(screen.getByRole('button', { name: /Jump from 250 to 360/i }));
    expect(onTriggerRescueIncident).toHaveBeenCalledWith('Attendance Surge', {
      new_guests: 360,
      shortage_count: 0,
    });

    fireEvent.click(screen.getByRole('button', { name: /40-plate gap detected/i }));
    expect(onTriggerRescueIncident).toHaveBeenCalledWith('Food Shortage', {
      shortage_count: 40,
      category: 'General Vegetarian',
    });

    fireEvent.click(screen.getByRole('button', { name: /Sponsor pulls out/i }));
    expect(onTriggerRescueIncident).toHaveBeenCalledWith('Budget Cut', {
      budget_cut_amount: 80000,
    });

    fireEvent.click(screen.getByRole('button', { name: /Priest delayed/i }));
    expect(onTriggerRescueIncident).toHaveBeenCalledWith('Timeline Delay', {
      delay_minutes: 40,
    });
  });

  it('renders fallback budget figures when ledger is null', () => {
    render(
      <EventPulse
        blueprint={mockBlueprint}
        foodRadar={null}
        ledger={null}
        onUpdatePulse={vi.fn().mockResolvedValue(undefined)}
        onGenerateFssaiManifest={vi.fn().mockResolvedValue(undefined)}
        onTriggerRescueIncident={vi.fn()}
        loading={false}
      />
    );

    expect(screen.getByText(/120,000/)).toBeInTheDocument();
    expect(screen.getByText(/Committed: ₹180,000 \| Contingency: ₹25,000/)).toBeInTheDocument();
  });
});
