/**
 * FestivaPulseAI — App End-to-End & Orchestration Tests.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { App } from '../../App';
import { api } from '../../services/api';

const baseBlueprint = {
  id: 'EVT-APP-E2E',
  event_name: 'Bengaluru Grand Palace Grounds Royal Celebration',
  event_type: 'Community Event',
  location: 'Palace Grounds Botanical Glasshouse & Lawns, Bengaluru',
  target_date: '2026-11-12',
  expected_guests: 350,
  max_venue_capacity: 500,
  total_budget: 1200000,
  currency: 'INR',
  executive_summary: 'Harmonious eco celebration',
  personalized_themes: ['Heritage'],
  intergenerational_features: ['Kids zone'],
  milestones: [
    {
      phase: 'Day of Event',
      task_name: 'Traditional Feast Service',
      owner: 'Catering Head',
      is_completed: false,
      deadline: '19:45',
    },
  ],
  vendor_slas: [],
  initial_risks_and_contingencies: [],
  unverified_assumptions: [],
  created_at: new Date().toISOString(),
  version: 1,
};

const baseComparison = {
  incident_id: 'INC-1',
  event_id: 'EVT-APP-E2E',
  timestamp: new Date().toISOString(),
  incident_summary: '40-plate food shortage',
  system_advisory: 'Batch stretch recommended',
  rejected_proposals: [],
  candidate_lowest_cost: {
    proposal_id: 'PROP-A',
    strategy_type: 'Lowest Cost',
    summary: 'Rapid batch stretch',
    action_items: ['Add batch'],
    additional_cost: 5000,
    remaining_budget_projected: 1195000,
    guests_covered: 40,
    timeline_impact_minutes: 0,
    vendor_dependencies: [],
    unresolved_constraints: [],
    actions_requiring_human_approval: [],
    is_feasible: true,
  },
  candidate_best_experience: {
    proposal_id: 'PROP-B',
    strategy_type: 'Best Experience',
    summary: 'Gourmet delivery',
    action_items: ['Order gourmet'],
    additional_cost: 15000,
    remaining_budget_projected: 1185000,
    guests_covered: 40,
    timeline_impact_minutes: 0,
    vendor_dependencies: [],
    unresolved_constraints: [],
    actions_requiring_human_approval: [],
    is_feasible: true,
  },
  candidate_lowest_disruption: {
    proposal_id: 'PROP-C',
    strategy_type: 'Lowest Disruption',
    summary: 'Staff buffer swap',
    action_items: ['Swap buffer'],
    additional_cost: 2000,
    remaining_budget_projected: 1198000,
    guests_covered: 40,
    timeline_impact_minutes: 0,
    vendor_dependencies: [],
    unresolved_constraints: [],
    actions_requiring_human_approval: [],
    is_feasible: true,
  },
};

const defaultCreatePayload = () => ({
  event_id: 'EVT-APP-E2E',
  blueprint: baseBlueprint,
  ledger: {
    event_id: 'EVT-APP-E2E',
    approved_total_budget: 1200000,
    currency: 'INR',
    categories: [],
    spent_total: 100000,
    committed_unpaid_total: 150000,
    uncommitted_planned_total: 950000,
    contingency_allocation: 100000,
    remaining_unallocated: 0,
    is_balanced: true,
  },
  food_radar: {
    event_id: 'EVT-APP-E2E',
    timestamp: new Date().toISOString(),
    overall_attendance_expected: 350,
    actual_checked_in: 0,
    categories: [],
    total_shortfall_count: 0,
    total_surplus_count: 10,
    fssai_manifest: undefined,
    stale_data_warning: false,
  },
  timeline: [],
  telemetry: {
    trace_id: 'TEL-123',
    timestamp: new Date().toISOString(),
    active_agent: 'EventSupervisorAgent',
    purpose: 'Synthesize blueprint',
    raw_prompt_sent: 'Prompt',
    structured_json_response: { ok: true },
    latency_ms: 120,
    token_usage_estimated: 850,
    dynamic_diff_summary: 'Verified',
  },
  adk_swarm_output: {
    is_live_gemini: false,
    model_name: 'gemini-2.5-flash',
    orchestration_time: 100,
    agents: [],
    adk_master_summary: 'Verified',
  },
});

vi.mock('../../services/api', () => ({
  api: {
    createEvent: vi.fn(),
    getEvent: vi.fn(),
    updatePulse: vi.fn(),
    generateFssaiManifest: vi.fn(),
    proposeRescue: vi.fn(),
    approveProposal: vi.fn(),
    refineBlueprint: vi.fn(),
    generateVisualization: vi.fn(),
    searchVenues: vi.fn(),
    applyVenue: vi.fn(),
    runQATestSuite: vi.fn(),
  },
}));

describe('App End-to-End User Flow Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.scrollIntoView = vi.fn();
    (api.createEvent as any).mockResolvedValue(defaultCreatePayload());
    (api.getEvent as any).mockResolvedValue({
      blueprint: { ...baseBlueprint, version: 2 },
      ledger: defaultCreatePayload().ledger,
      food_radar: defaultCreatePayload().food_radar,
    });
    (api.updatePulse as any).mockResolvedValue({
      food_radar: defaultCreatePayload().food_radar,
      new_incident_triggered: false,
    });
    (api.generateFssaiManifest as any).mockResolvedValue({ success: true });
    (api.proposeRescue as any).mockResolvedValue({
      comparison: baseComparison,
      telemetry: defaultCreatePayload().telemetry,
    });
    (api.approveProposal as any).mockResolvedValue({
      success: true,
      new_version: 2,
      message: 'Approved',
      decision_entry: {
        entry_id: 'DEC-1',
        event_id: 'EVT-APP-E2E',
        timestamp: new Date().toISOString(),
        actor: 'Coordinator',
        what_changed: 'Approved PROP-A',
        why_it_changed: 'Optimal',
        original_values: {},
        revised_values: {},
        calculations_executed: 'Zero drift',
        gemini_recommendation: 'Use batch stretch',
        human_approved: true,
        plan_version: 2,
      },
    });
    (api.refineBlueprint as any).mockResolvedValue({
      blueprint: { ...baseBlueprint, version: 2 },
      ledger: defaultCreatePayload().ledger,
      food_radar: defaultCreatePayload().food_radar,
      timeline: [],
      adk_swarm_output: defaultCreatePayload().adk_swarm_output,
      decision_entry: {
        entry_id: 'DEC-REF-1',
        event_id: 'EVT-APP-E2E',
        timestamp: new Date().toISOString(),
        actor: 'ADK',
        what_changed: 'Refined',
        why_it_changed: 'Prompt',
        original_values: {},
        revised_values: {},
        calculations_executed: 'Zero drift',
        gemini_recommendation: 'Refined',
        human_approved: true,
        plan_version: 2,
      },
    });
    (api.searchVenues as any).mockResolvedValue({
      venues: [
        {
          id: 'blr-palace-glasshouse',
          name: 'Palace Grounds Botanical Glasshouse & Lawns',
          city: 'Bengaluru',
          area: 'Vasanth Nagar',
          category: 'Royal Heritage Palace',
          lat: 12.9982,
          lng: 77.5921,
          capacity_min: 300,
          capacity_max: 1500,
          base_rental_inr: 450000,
          per_plate_veg_inr: 950,
          per_plate_nonveg_inr: 1250,
          sound_curfew_time: '22:30',
          parking_cars: 350,
          wheelchair_accessible: true,
          fssai_staging_bay: true,
          rag_grounding_score: 0.98,
          matched_vibe: 'Eco-friendly royal Karnataka heritage',
          highlights: ['Victorian glasshouse', 'Zero-step wheelchair ramps'],
        },
      ],
    });
    (api.applyVenue as any).mockResolvedValue({
      success: true,
      hall: {
        id: 'blr-palace-glasshouse',
        name: 'Palace Grounds Botanical Glasshouse & Lawns',
        city: 'Bengaluru',
        latitude: 12.9982,
        longitude: 77.5921,
      },
      blueprint: baseBlueprint,
      ledger: defaultCreatePayload().ledger,
    });
    (api.runQATestSuite as any).mockResolvedValue({
      all_passed: true,
      passed_tests: 7,
      failed_tests: 0,
      total_tests: 7,
      total_duration_ms: 10.0,
      results: [],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initializes default celebration and enables full navigation, telemetry, tour, QA, and GPS', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const getCurrentPosition = vi.fn();
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition },
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('FestivaPulseAI')).toBeInTheDocument();
      expect(api.createEvent).toHaveBeenCalled();
      expect(screen.getByText('Bengaluru Grand Palace Grounds Royal Celebration')).toBeInTheDocument();
    });

    // Exercise hero GPS detection button across cities, fallback, error, and unsupported
    const heroGpsBtn = screen.getByRole('button', { name: 'Detect Live GPS Celebration Venue' });
    const coordsList = [
      { latitude: 12.97, longitude: 77.59 },
      { latitude: 13.08, longitude: 80.27 },
      { latitude: 19.07, longitude: 72.87 },
      { latitude: 28.61, longitude: 77.20 },
      { latitude: 8.73, longitude: 77.70 },
      { latitude: 15.0, longitude: 75.0 },
    ];
    for (const coords of coordsList) {
      getCurrentPosition.mockImplementationOnce((ok: any) => ok({ coords }));
      fireEvent.click(heroGpsBtn);
    }
    // Pending GPS detection state then resolve via captured error callback
    let savedErrCb: any;
    getCurrentPosition.mockImplementationOnce((_ok: any, err: any) => {
      savedErrCb = err;
    });
    fireEvent.click(heroGpsBtn);
    expect(screen.getByText('Acquiring GPS...')).toBeInTheDocument();
    act(() => {
      savedErrCb({ message: 'Timeout' });
    });
    expect(screen.getByText(/\(Default\)/i)).toBeInTheDocument();

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: undefined,
    });
    fireEvent.click(heroGpsBtn);
    expect(screen.getByText(/Geolocation is not supported by your browser/i)).toBeInTheDocument();

    // Open & close GenAI X-Ray Drawer from Hero
    fireEvent.click(screen.getByRole('button', { name: 'Open GenAI Telemetry X-Ray Drawer' }));
    expect(screen.getByText('Judge Mode: Live GenAI X-Ray')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close Inspector Drawer' }));

    // Open 3D/4DX Tour Modal from Navbar Guided Tour button and close it
    fireEvent.click(screen.getByRole('button', { name: /Guided Tour/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Close Tour Modal' }));

    // Open QA Modal from Navbar QA Suite button and close it
    fireEvent.click(screen.getByRole('button', { name: 'QA Suite' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    // Open QA Modal from Footer button and close it
    fireEvent.click(screen.getByRole('button', { name: 'Run Automated QA Suite' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    // Open XRay from CelebrationBlueprint View Gemini Telemetry button
    fireEvent.click(screen.getByRole('button', { name: /View Gemini Telemetry/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Close Inspector Drawer' }));

    // Open 3D/4DX Tour Modal from Hero and switch to QA Modal via onOpenQAModal
    fireEvent.click(screen.getByRole('button', { name: 'Launch 3D Transformation and 4DX Grounded Tour' }));
    fireEvent.click(screen.getByRole('button', { name: /Autonomous Copilot Pillars/i }));
    fireEvent.click(screen.getByRole('button', { name: /Run In-App Automated QA Verification Suite/i }));
    expect(screen.getByText(/Automated Domain Invariant & Edge-Case Test Runner/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    // Navigate via CelebrationBlueprint Quick-Nav button (onNavigateTab)
    fireEvent.click(screen.getByRole('button', { name: /Open Event Pulse/i }));
    expect(screen.getByText(/Event Pulse & Live Field Cockpit/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Rescue Studio/i })[0]);
    expect(screen.getByText('Rescue Studio Ready')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Decision Ledger/i })[0]);
    expect(screen.getByText('Decision Ledger Empty')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Stress Lab|Scenario Lab/i })[0]);
    expect(screen.getByText(/Scenario Lab: Reversible What-If Sandbox/i)).toBeInTheDocument();

    // Also open tour modal from footer button
    fireEvent.click(screen.getByRole('button', { name: 'Launch 3D & 4DX Experience' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close Tour Modal' }));

    warnSpy.mockRestore();
  });

  it('exercises blueprint generation, refinement, and venue application with error toasts', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Bengaluru Grand Palace Grounds Royal Celebration')).toBeInTheDocument();
    });

    // 1. Generate Blueprint form submit (success & failure)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Generate Celebration Blueprint/i }));
    });
    (api.createEvent as any).mockRejectedValueOnce(new Error('Create API down'));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Generate Celebration Blueprint/i }));
    });
    expect(screen.getByText(/Generation failed: Create API down/i)).toBeInTheDocument();

    // 2. Refine Blueprint (success & failure)
    fireEvent.change(screen.getByLabelText('Natural Language Blueprint Refinement Prompt'), {
      target: { value: 'Add 20 guests' },
    });
    await act(async () => {
      fireEvent.click(screen.getByText('Refine Plan via ADK'));
    });
    expect(api.refineBlueprint).toHaveBeenCalledWith('EVT-APP-E2E', 'Add 20 guests');

    (api.refineBlueprint as any).mockRejectedValueOnce(new Error('Refine API down'));
    fireEvent.change(screen.getByLabelText('Natural Language Blueprint Refinement Prompt'), {
      target: { value: 'Bad refine' },
    });
    await act(async () => {
      fireEvent.click(screen.getByText('Refine Plan via ADK'));
    });
    expect(screen.getByText(/Refinement failed: Refine API down/i)).toBeInTheDocument();

    // 3. Apply Venue (success & failure)
    await waitFor(() => {
      expect(screen.getAllByText('Select Venue & Recalibrate Plan').length).toBeGreaterThan(0);
    });
    await act(async () => {
      fireEvent.click(screen.getAllByText('Select Venue & Recalibrate Plan')[0]);
    });
    expect(screen.getByText(/Applied Grounded Venue:/i)).toBeInTheDocument();

    (api.applyVenue as any).mockRejectedValueOnce(new Error('Venue error')).mockRejectedValueOnce(new Error('Venue error'));
    await act(async () => {
      fireEvent.click(screen.getAllByText('Select Venue & Recalibrate Plan')[0]);
    });
    expect(screen.getByText(/Could not apply venue: Venue error/i)).toBeInTheDocument();

    errSpy.mockRestore();
  });

  it('exercises pulse updates, FSSAI manifests, rescue proposals, and ledger approval with error toasts', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Bengaluru Grand Palace Grounds Royal Celebration')).toBeInTheDocument();
    });

    // Switch to Pulse tab -> updatePulse (no incident, incident triggered, error) & FSSAI manifest (success, error)
    fireEvent.click(screen.getByTestId('tab-pulse'));

    const pulseSlider = screen.getByLabelText('Simulate Gate Attendance Headcount');
    await act(async () => {
      fireEvent.change(pulseSlider, { target: { value: '240' } });
    });

    (api.updatePulse as any).mockRejectedValueOnce(new Error('Pulse err'));
    await act(async () => {
      fireEvent.change(pulseSlider, { target: { value: '245' } });
    });

    (api.updatePulse as any).mockResolvedValueOnce({
      food_radar: defaultCreatePayload().food_radar,
      new_incident_triggered: true,
      comparison: baseComparison,
    });
    await act(async () => {
      fireEvent.change(pulseSlider, { target: { value: '400' } });
    });
    expect(screen.getByText('Live Incident Triage')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Close Inspector Drawer'));

    // Go back to Pulse for FSSAI manifest tests
    fireEvent.click(screen.getByTestId('tab-pulse'));
    fireEvent.click(screen.getByText('Generate FSSAI Dispatch Pass'));
    await act(async () => {
      fireEvent.click(screen.getByText('Verify & Issue FSSAI Food Rescue Pass'));
    });
    expect(screen.getByText(/FSSAI Manifest Generated:/i)).toBeInTheDocument();

    (api.generateFssaiManifest as any).mockRejectedValueOnce(new Error('FSSAI err'));
    await act(async () => {
      fireEvent.click(screen.getByText('Verify & Issue FSSAI Food Rescue Pass'));
    });
    expect(screen.getByText(/FSSAI Manifest failed: FSSAI err/i)).toBeInTheDocument();

    // Trigger Rescue Incident (success & failure) + Approve Proposal (error & success)
    await act(async () => {
      fireEvent.click(screen.getByText(/40-plate gap detected/i));
    });
    fireEvent.click(screen.getByLabelText('Close Inspector Drawer'));

    (api.approveProposal as any).mockRejectedValueOnce(new Error('Approve fail'));
    await act(async () => {
      fireEvent.click(screen.getAllByText('Approve & Apply Plan Revision')[0]);
    });
    expect(screen.getByText(/Approval error: Approve fail/i)).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getAllByText('Approve & Apply Plan Revision')[0]);
    });
    expect(screen.getByText(/Plan updated to Version v2\.0/i)).toBeInTheDocument();
    expect(screen.getByText('Immutable Operational Decision Ledger')).toBeInTheDocument();

    // Trigger rescue error from Rescue tab
    fireEvent.click(screen.getByTestId('tab-rescue'));
    (api.proposeRescue as any).mockRejectedValueOnce(new Error('Rescue synthesis down'));
    await act(async () => {
      fireEvent.click(screen.getByText('Test HSE Fire Refusal'));
    });
    expect(screen.getByText(/Rescue synthesis failed: Rescue synthesis down/i)).toBeInTheDocument();

    errSpy.mockRestore();
  });

  it('handles initial createEvent failure and GPS detection when blueprint is null', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    (api.createEvent as any).mockRejectedValueOnce(new Error('Init failed'));

    const getCurrentPosition = vi.fn().mockImplementationOnce((ok: any) =>
      ok({ coords: { latitude: 12.97, longitude: 77.59 } })
    );
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition },
    });

    render(<App />);
    await waitFor(() => {
      expect(errSpy).toHaveBeenCalled();
    });

    // Detect GPS while blueprint is null
    fireEvent.click(screen.getByRole('button', { name: 'Detect Live GPS Celebration Venue' }));
    expect(screen.getByText(/Palace Grounds Botanical Glasshouse & Lawns, Bengaluru/i)).toBeInTheDocument();

    // Trigger rescue incident while blueprint is null (covers if (!blueprint) return in handleTriggerRescueIncident)
    fireEvent.click(screen.getAllByRole('button', { name: /Rescue Studio/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /Simulate 40-Plate Food Shortage/i }));
    expect(api.proposeRescue).not.toHaveBeenCalled();

    // Apply venue from TourModal while blueprint is null (covers if (!blueprint) return in handleApplyVenue)
    fireEvent.click(screen.getByRole('button', { name: /Guided Tour/i }));
    fireEvent.click(screen.getByRole('button', { name: /Grounded Venue & Party Hall Radar/i }));
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Select Venue & Recalibrate Plan/i }).length).toBeGreaterThan(0);
    });
    await act(async () => {
      fireEvent.click(screen.getAllByRole('button', { name: /Select Venue & Recalibrate Plan/i })[0]);
    });
    expect(api.applyVenue).not.toHaveBeenCalled();

    errSpy.mockRestore();
  });
});
