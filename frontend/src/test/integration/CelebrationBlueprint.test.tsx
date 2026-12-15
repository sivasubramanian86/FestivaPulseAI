/**
 * FestivaPulseAI — FestivaPulseAI module.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { CelebrationBlueprint } from '../../components/CelebrationBlueprint';
import { ToastProvider } from '../../context/ToastContext';
import { api } from '../../services/api';
import { EventBlueprint } from '../../types';

const mockBp: EventBlueprint = {
  id: 'EVT-FULL-1',
  event_name: 'Dr. Ananya Royal Wedding',
  event_type: 'Wedding',
  location: 'Coimbatore Heritage Hall',
  target_date: '2026-11-20',
  expected_guests: 300,
  max_venue_capacity: 400,
  total_budget: 800000,
  currency: 'INR',
  executive_summary: 'Harmonious Kongu celebration.',
  personalized_themes: ['Rajput Grandeur'],
  intergenerational_features: ['Elder access'],
  milestones: [
    {
      phase: 'T-30 Days',
      task_name: 'Lock catering menu & tasting session',
      owner: 'Lead Coordinator',
      deadline: '2026-10-20',
      is_completed: false,
    },
    {
      phase: 'T-0',
      task_name: 'Sound Curfew Lock',
      owner: 'AV Lead',
      deadline: '2026-11-20',
      is_completed: false,
    },
  ],
  vendor_slas: [],
  initial_risks_and_contingencies: [],
  unverified_assumptions: [],
  created_at: new Date().toISOString(),
  version: 1,
};

describe('CelebrationBlueprint Integration Tests', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    vi.spyOn(api, 'searchVenues').mockResolvedValue({ venues: [] });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  it('displays validation error alerts when invalid input preset is triggered', () => {
    render(
      <CelebrationBlueprint
        blueprint={null}
        onGenerateBlueprint={vi.fn().mockResolvedValue(undefined)}
        loading={false}
      />
    );

    const errorPresetBtn = screen.getByRole('button', { name: /Test Error State/i });
    fireEvent.click(errorPresetBtn);

    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(screen.getByText(/Organizer email "bad-email-format" is invalid/i)).toBeInTheDocument();
  });

  it('populates fields and submits intake request on preset selection', () => {
    const handleGenerate = vi.fn().mockResolvedValue(undefined);

    render(
      <CelebrationBlueprint
        blueprint={null}
        onGenerateBlueprint={handleGenerate}
        loading={false}
      />
    );

    const presetBtn = screen.getByRole('button', { name: /Wedding \(₹18L\)/i });
    fireEvent.click(presetBtn);

    expect(
      screen.getByDisplayValue(/Kalyana Mandapam Traditional Wedding/i)
    ).toBeInTheDocument();

    const submitBtn = screen.getByRole('button', { name: /Generate Celebration Blueprint/i });
    fireEvent.click(submitBtn);

    expect(handleGenerate).toHaveBeenCalled();
  });

  it('renders synthesized blueprint milestones and vendor SLAs when blueprint is provided', () => {
    const mockBlueprint: EventBlueprint = {
      id: 'EVT-TEST-1',
      event_name: 'Dr. Ananya Royal Wedding',
      event_type: 'Wedding',
      location: 'Coimbatore Heritage Hall',
      target_date: '2026-11-20',
      expected_guests: 300,
      max_venue_capacity: 400,
      total_budget: 800000,
      currency: 'INR',
      executive_summary: 'Harmonious Kongu Nadu celebration with strict eco-protocols.',
      personalized_themes: ['Brass & Marigold', 'Eco-acoustic'],
      intergenerational_features: ['Elder golf cart transport', 'Diabetic dessert bar'],
      milestones: [
        {
          phase: 'Day of Event',
          task_name: 'Main Muhurtham Ceremony',
          owner: 'Priest',
          is_completed: false,
          deadline: '09:30',
        },
      ],
      vendor_slas: [
        {
          vendor_type: 'Caterer',
          vendor_name: 'Aachi Catering Services',
          quote_amount: 320000,
          advance_paid: 160000,
          pending_amount: 160000,
          sla_requirement: '40/30/30 batch hot serving',
          backup_vendor_contact: '+91-98401-11223',
          arrival_time: '06:00',
        },
      ],
      initial_risks_and_contingencies: ['Afternoon rain contingency'],
      unverified_assumptions: ['Sound permit valid until 22:00'],
      created_at: new Date().toISOString(),
      version: 1,
    };

    render(
      <CelebrationBlueprint
        blueprint={mockBlueprint}
        onGenerateBlueprint={vi.fn()}
        loading={false}
      />
    );

    expect(screen.getByText('Dr. Ananya Royal Wedding')).toBeInTheDocument();
    expect(screen.getByText(/Harmonious Kongu Nadu celebration/i)).toBeInTheDocument();
    expect(screen.getByText('Main Muhurtham Ceremony')).toBeInTheDocument();
    expect(screen.getByText('Aachi Catering Services')).toBeInTheDocument();
  });

  it('renders Google ADK Swarm Orchestrator and inspects agent reasoning stream and predictions', () => {
    const mockBlueprint: EventBlueprint = {
      id: 'EVT-TEST-ADK',
      event_name: 'Dr. Ananya Royal Wedding',
      event_type: 'Wedding',
      location: 'Coimbatore Heritage Hall',
      target_date: '2026-11-20',
      expected_guests: 300,
      max_venue_capacity: 400,
      total_budget: 800000,
      currency: 'INR',
      executive_summary: 'Harmonious Kongu celebration.',
      personalized_themes: ['Rajput Grandeur', 'Temple Sadya'],
      intergenerational_features: ['Elder golf cart transport'],
      milestones: [],
      vendor_slas: [],
      initial_risks_and_contingencies: [],
      unverified_assumptions: [],
      created_at: new Date().toISOString(),
      version: 1,
    };

    const mockAdkSwarm = {
      is_live_gemini: true,
      model_name: 'gemini-2.5-flash',
      orchestration_time: 1234567,
      adk_master_summary: 'Consensus verified with 100% adherence to zero hallucination.',
      adk_predictions: {
        crowd_velocity: {
          peak_hour: '19:30 - 20:30',
          bottleneck_risk: 'Low',
          occupancy_rate_pct: 75.0,
          arrival_distribution: [
            { time: '17:00', arrival_pct: 15, description: 'VIP Welcome' },
            { time: '18:00', arrival_pct: 45, description: 'Core Family' },
          ],
          evacuation_clearance_seconds: 135,
        },
        catering_depletion: {
          batch_1_hot_serve_pct: 40,
          batch_2_mid_serve_pct: 30,
          batch_3_demand_flex_pct: 30,
          predicted_surplus_kg: 16.5,
          safe_consumption_window_hours: 4.0,
          fssai_cold_chain_sla_mins: 40,
        },
        timeline_risk: {
          curfew_compliance_probability_pct: 98.4,
          critical_path_buffer_minutes: 25,
          police_acoustic_limit_dba: 75,
          delay_cascade_risk: 'Low',
        },
        budget_elasticity: {
          anchor_protection_pct: 65,
          cost_overrun_probability_pct: 1.2,
          emergency_contingency_fund_inr: 64000,
        },
      },
      agents: [
        {
          id: 'EventSupervisorAgent',
          name: 'Supervisor',
          role: 'Swarm Coordinator',
          model: 'Gemini 2.5 Flash',
          is_live: true,
          latency: '220ms',
          status: 'Active',
          color: 'indigo',
          tools: ['coordinate_plan_generation'],
          reasoning: 'Coordinated parallel specialist execution.',
        },
        {
          id: 'BlueprintSpecialistAgent',
          name: 'Blueprint Agent',
          role: 'Cultural Synthesizer',
          model: 'Gemini 2.5 Flash',
          is_live: true,
          latency: '180ms',
          status: 'Synced',
          color: 'amber',
          tools: ['generate_cultural_themes'],
          reasoning: 'Synthesized Kongu Nadu brass decor and elder access ramps.',
        },
      ],
    };

    render(
      <CelebrationBlueprint
        blueprint={mockBlueprint}
        onGenerateBlueprint={vi.fn()}
        loading={false}
        adkSwarmOutput={mockAdkSwarm}
      />
    );

    // Verify engine badge
    expect(screen.getByText(/LIVE GOOGLE GENAI \/ ADK SWARM/i)).toBeInTheDocument();

    // Verify agents
    expect(screen.getByText('Supervisor')).toBeInTheDocument();
    expect(screen.getByText('Blueprint Agent')).toBeInTheDocument();

    // Click on Blueprint Agent to inspect thought stream
    const bpAgentBtn = screen.getByRole('button', { name: /Blueprint Agent/i });
    fireEvent.click(bpAgentBtn);

    expect(screen.getByText(/ADK Inspector: Blueprint Agent/i)).toBeInTheDocument();
    expect(screen.getByText(/Synthesized Kongu Nadu brass decor/i)).toBeInTheDocument();

    // Switch to ADK Predictions tab
    const predictionsTabBtn = screen.getByRole('button', { name: /ADK Predictions/i });
    fireEvent.click(predictionsTabBtn);

    expect(screen.getByText(/Crowd Arrival Curve/i)).toBeInTheDocument();
    expect(screen.getByText(/Catering Depletion/i)).toBeInTheDocument();
    expect(screen.getByText(/16.5 kg/i)).toBeInTheDocument();
  });

  it('triggers natural language AI blueprint refinement copilot submission', () => {
    const handleRefine = vi.fn().mockResolvedValue(undefined);
    const mockBlueprint: EventBlueprint = {
      id: 'EVT-REFINE-1',
      event_name: 'Dr. Ananya Royal Wedding',
      event_type: 'Wedding',
      location: 'Coimbatore Heritage Hall',
      target_date: '2026-11-20',
      expected_guests: 300,
      max_venue_capacity: 400,
      total_budget: 800000,
      currency: 'INR',
      executive_summary: 'Harmonious Kongu celebration.',
      personalized_themes: ['Rajput Grandeur'],
      intergenerational_features: ['Elder access'],
      milestones: [],
      vendor_slas: [],
      initial_risks_and_contingencies: [],
      unverified_assumptions: [],
      created_at: new Date().toISOString(),
      version: 1,
    };

    render(
      <CelebrationBlueprint
        blueprint={mockBlueprint}
        onGenerateBlueprint={vi.fn()}
        onRefineBlueprint={handleRefine}
        loading={false}
      />
    );

    const input = screen.getByPlaceholderText(/Add 50 guests & recalculate/i);
    fireEvent.change(input, { target: { value: 'Add 50 guests and push curfew to 22:30' } });

    const submitBtn = screen.getByRole('button', { name: /Refine Plan via ADK/i });
    fireEvent.click(submitBtn);

    expect(handleRefine).toHaveBeenCalledWith('Add 50 guests and push curfew to 22:30');
  });

  it('renders pre-event countdown itinerary checklist and post-event settlement hub', () => {
    const mockBlueprint: EventBlueprint = {
      id: 'EVT-COUNTDOWN-1',
      event_name: 'Dr. Ananya Royal Wedding',
      event_type: 'Wedding',
      location: 'Coimbatore Heritage Hall',
      target_date: '2026-11-20',
      expected_guests: 300,
      max_venue_capacity: 400,
      total_budget: 800000,
      currency: 'INR',
      executive_summary: 'Harmonious Kongu celebration.',
      personalized_themes: ['Rajput Grandeur'],
      intergenerational_features: ['Elder access'],
      milestones: [
        {
          phase: 'T-30 Days',
          task_name: 'T-30 Days: Venue Contract & Municipal Curfew Lock',
          owner: 'Lead Coordinator',
          deadline: '2026-10-20',
          is_completed: false,
        },
        {
          phase: 'T-0 Muhurtham',
          task_name: 'T-0 Muhurtham: Live Swarm Dispatch & 40/30/30 Kitchen Batch Fire',
          owner: 'ADK Swarm',
          deadline: '2026-11-20',
          is_completed: false,
        },
      ],
      vendor_slas: [
        {
          vendor_type: 'Catering',
          vendor_name: 'Aachi Grand Catering',
          sla_requirement: '40/30/30 batch staging and FSSAI cold chain compliance',
          arrival_time: '06:00',
          quote_amount: 320000,
          advance_paid: 160000,
          pending_amount: 160000,
          backup_vendor_contact: '+91 94431 00000',
        },
      ],
      initial_risks_and_contingencies: [],
      unverified_assumptions: [],
      created_at: new Date().toISOString(),
      version: 1,
    };

    render(
      <CelebrationBlueprint
        blueprint={mockBlueprint}
        onGenerateBlueprint={vi.fn()}
        loading={false}
      />
    );

    // Verify Pre-Event Countdown Checklist
    expect(screen.getByText(/Pre-Event Planning & Countdown Itinerary Checklist/i)).toBeInTheDocument();
    expect(screen.getByText(/T-30 Days: Venue Contract & Municipal Curfew Lock/i)).toBeInTheDocument();
    expect(screen.getByText(/T-0 Muhurtham: Live Swarm Dispatch & 40\/30\/30 Kitchen Batch Fire/i)).toBeInTheDocument();

    // Verify Post-Event Settlement Hub
    expect(screen.getByText(/Post-Event Settlement & Sustainability Hub/i)).toBeInTheDocument();
    expect(screen.getByText(/FSSAI Food Rescue Dispatch/i)).toBeInTheDocument();
    expect(screen.getByText(/ESG & Carbon Offset Certificate/i)).toBeInTheDocument();
    expect(screen.getByText(/Final Vendor Settlement/i)).toBeInTheDocument();
  });

  it('validates all form fields, presets, checkboxes, GPS detection, and submit error handling', async () => {
    const onGenerate = vi.fn().mockResolvedValue(undefined);
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    render(
      <ToastProvider>
        <CelebrationBlueprint
          blueprint={null}
          onGenerateBlueprint={onGenerate}
          loading={false}
        />
      </ToastProvider>
    );

    // Load Diwali and Birthday presets
    fireEvent.click(screen.getByRole('button', { name: /Community Feast.*\(₹5L\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /Intimate Heritage.*\(₹3\.5L\)/i }));
    expect(screen.getByDisplayValue('50th Golden Milestone Birthday Gala')).toBeInTheDocument();

    // Edit all form inputs to invalid values to trigger every validation branch
    fireEvent.change(screen.getByLabelText(/Celebration Title/i), { target: { value: 'AB' } });
    fireEvent.change(screen.getByLabelText(/Event Type/i), { target: { value: 'Wedding' } });
    fireEvent.change(screen.getByLabelText(/Organizer Email/i), { target: { value: 'not-an-email' } });
    fireEvent.change(screen.getByLabelText(/Auspicious Celebration Date/i), { target: { value: '2026-12-25' } });
    fireEvent.change(screen.getByLabelText(/Celebration Venue Location/i), { target: { value: 'Mysuru Palace' } });
    fireEvent.change(screen.getByLabelText(/Total Budget/i), { target: { value: '500' } });
    fireEvent.change(screen.getByLabelText(/Expected Guests/i), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText(/Approved Venue Fire Capacity/i), { target: { value: '3' } });
    fireEvent.change(screen.getByLabelText(/Acoustic Curfew Limit/i), { target: { value: '22:30' } });
    fireEvent.change(screen.getByLabelText(/Cultural Vibe/i), { target: { value: 'Royal Mysore' } });

    // Toggle all 3 comfort checkboxes
    fireEvent.click(screen.getByLabelText(/Elders Comfort/i));
    fireEvent.click(screen.getByLabelText(/Healthy Lifestyle/i));
    fireEvent.click(screen.getByLabelText(/Kids Activity Enclave/i));

    const form = screen.getByRole('button', { name: /Generate Celebration Blueprint/i }).closest('form')!;
    fireEvent.submit(form);
    expect(onGenerate).not.toHaveBeenCalled();
    expect(screen.getByText(/Input Validation Errors Detected \(5\)/i)).toBeInTheDocument();

    // Test GPS geolocation branches
    const getCurrentPosition = vi.fn();
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition },
    });
    const gpsBtn = screen.getByRole('button', { name: /Detect current location via browser GPS geolocation/i });

    const coordsList = [
      { latitude: 12.97, longitude: 77.59 },
      { latitude: 13.08, longitude: 80.27 },
      { latitude: 19.07, longitude: 72.87 },
      { latitude: 28.61, longitude: 77.20 },
      { latitude: 10.0, longitude: 76.0 },
    ];
    vi.useFakeTimers({ shouldAdvanceTime: true });
    for (const coords of coordsList) {
      getCurrentPosition.mockImplementationOnce((ok: any) => ok({ coords }));
      fireEvent.click(gpsBtn);
      act(() => {
        vi.advanceTimersByTime(4100);
      });
    }

    // Pending GPS state then resolve via captured error callback
    let savedErrCb: any;
    getCurrentPosition.mockImplementationOnce((_ok: any, err: any) => {
      savedErrCb = err;
    });
    fireEvent.click(gpsBtn);
    expect(screen.getByText('Detecting...')).toBeInTheDocument();
    act(() => {
      savedErrCb({ message: 'Denied' });
    });
    expect(screen.getByText(/GPS offline/i)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(4100);
    });

    // GPS unsupported branch
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: undefined,
    });
    fireEvent.click(gpsBtn);
    expect(screen.getByText(/Geolocation is not supported/i)).toBeInTheDocument();

    // Valid submission + scroll timer + rejected submission
    vi.useRealTimers();
    fireEvent.click(screen.getByRole('button', { name: /Wedding \(₹18L\)/i }));
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Generate Celebration Blueprint/i }));
    });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(onGenerate).toHaveBeenCalledTimes(1);

    onGenerate.mockRejectedValueOnce(new Error('Create failed'));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Generate Celebration Blueprint/i }));
    });
    expect(errSpy).toHaveBeenCalled();

    errSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it('exercises ADK swarm, quick-nav, refine error/pills, Imagen 3 presets/errors, milestones, and radar collapse', async () => {
    const onNavigateTab = vi.fn();
    const onOpenTelemetry = vi.fn();
    const onRefine = vi.fn().mockResolvedValue(undefined);
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const genVisSpy = vi.spyOn(api, 'generateVisualization').mockResolvedValue({
      image_url: '/assets/theme_raja_rani.jpg',
      asset_url: '/assets/theme_raja_rani.jpg',
      gcs_url: 'https://storage.googleapis.com/fallback.jpg',
      model: 'imagen-3.0',
      prompt: 'Royal',
      lighting_mood: 'Golden Hour Glow',
      latency_ms: 420,
      is_live: true,
      theme_category: 'Royal',
      theme_name: 'Raja Rani',
      tagline: 'Grand Palace',
      cultural_elements: ['Marigold'],
      enriched_prompt: 'Cinematic royal mandap',
    });

    render(
      <ToastProvider>
        <CelebrationBlueprint
          blueprint={mockBp}
          onGenerateBlueprint={vi.fn().mockResolvedValue(undefined)}
          onRefineBlueprint={onRefine}
          onOpenTelemetry={onOpenTelemetry}
          onNavigateTab={onNavigateTab}
          loading={false}
        />
      </ToastProvider>
    );

    // Quick-jump and scroll buttons
    fireEvent.click(screen.getByRole('button', { name: /Jump to Generated Swarm Blueprint/i }));
    fireEvent.click(screen.getByRole('button', { name: /View Generated Outcome/i }));
    fireEvent.click(screen.getByRole('button', { name: /View Dynamic Itinerary & Milestones/i }));

    // Next Lifecycle Steps nav buttons
    fireEvent.click(screen.getByRole('button', { name: /Open Event Pulse/i }));
    fireEvent.click(screen.getByRole('button', { name: /Open Rescue Studio/i }));
    fireEvent.click(screen.getByRole('button', { name: /Open Decision Ledger/i }));
    fireEvent.click(screen.getByRole('button', { name: /Open Scenario Lab/i }));
    expect(onNavigateTab).toHaveBeenCalledWith('pulse');
    expect(onNavigateTab).toHaveBeenCalledWith('rescue');
    expect(onNavigateTab).toHaveBeenCalledWith('ledger');
    expect(onNavigateTab).toHaveBeenCalledWith('scenario');

    // Telemetry button
    fireEvent.click(screen.getByRole('button', { name: /View Gemini Telemetry/i }));
    expect(onOpenTelemetry).toHaveBeenCalled();

    // ADK offline agents toggle (select & deselect) & ADK Predictions fallback
    const supervisorBtn = screen.getByRole('button', { name: /Supervisor/i });
    fireEvent.click(supervisorBtn); // deselect
    fireEvent.click(supervisorBtn); // reselect
    fireEvent.click(screen.getByRole('button', { name: /ADK Predictions/i }));
    expect(screen.getByText(/Google ADK Swarm Executive Consensus Summary/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Swarm Agents \(6\)/i }));

    // Refine quick prompts and success/error paths
    fireEvent.click(screen.getByRole('button', { name: /\+50 Guests & Rebalance/i }));
    fireEvent.click(screen.getByRole('button', { name: /Extend Curfew to 23:00/i }));
    fireEvent.click(screen.getByRole('button', { name: /Organic Millet Banquet/i }));
    fireEvent.click(screen.getByRole('button', { name: /Live Fusion Band & Drones/i }));

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Refine Plan via ADK/i }));
    });
    expect(onRefine).toHaveBeenCalled();

    // Refine error (with message and without message) + empty/no-handler form submit
    const refineInput = screen.getByLabelText('Natural Language Blueprint Refinement Prompt');
    const refineForm = refineInput.closest('form')!;
    fireEvent.submit(refineForm); // empty refinePrompt -> early return

    onRefine.mockRejectedValueOnce(new Error('Refine crash'));
    fireEvent.change(refineInput, {
      target: { value: 'Change decor' },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Refine Plan via ADK/i }));
    });
    expect(screen.getByText(/Refinement error: Refine crash/i)).toBeInTheDocument();

    onRefine.mockRejectedValueOnce({});
    fireEvent.change(refineInput, {
      target: { value: 'Change decor again' },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Refine Plan via ADK/i }));
    });
    expect(screen.getByText(/Refinement error: Unknown error/i)).toBeInTheDocument();

    // Imagen 3 Visualization Studio: input, mood, preset buttons, img onError, non-live & error branches
    fireEvent.change(screen.getByLabelText('Imagen 3 Decor Visualization Prompt'), {
      target: { value: 'Marigold Canopy' },
    });
    fireEvent.change(screen.getByLabelText('Lighting Mood Setting'), {
      target: { value: 'Royal Candlelight Night' },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Visualize with Imagen 3/i }));
    });
    expect(genVisSpy).toHaveBeenCalledWith('EVT-FULL-1', 'Marigold Canopy', 'Royal Candlelight Night');
    expect(screen.getByText('LIVE IMAGEN 3.0 OUTPUT')).toBeInTheDocument();

    // Empty visualPrompt + empty culturalVibe -> default prompt fallback
    fireEvent.change(screen.getByLabelText('Imagen 3 Decor Visualization Prompt'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText(/Cultural Vibe/i), { target: { value: '' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Visualize with Imagen 3/i }));
    });

    // Whitespace-only visualPrompt -> early return (!promptToUse)
    fireEvent.change(screen.getByLabelText('Imagen 3 Decor Visualization Prompt'), { target: { value: '   ' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Visualize with Imagen 3/i }));
    });
    fireEvent.change(screen.getByLabelText('Imagen 3 Decor Visualization Prompt'), { target: { value: 'Marigold Canopy' } });

    // Milestone toggle & Venue Radar collapse/expand
    fireEvent.click(screen.getByText('Sound Curfew Lock'));
    fireEvent.click(screen.getByRole('button', { name: /Collapse Radar/i }));
    expect(screen.getByRole('button', { name: /Expand Radar/i })).toBeInTheDocument();

    errSpy.mockRestore();
  });

  it('exercises Imagen 3 Visualization Studio presets, image error fallback, non-live atelier, and error branches', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const genVisSpy = vi.spyOn(api, 'generateVisualization').mockResolvedValue({
      image_url: '/assets/theme_raja_rani.jpg',
      asset_url: '/assets/theme_raja_rani.jpg',
      gcs_url: 'https://storage.googleapis.com/fallback.jpg',
      model: 'imagen-3.0',
      prompt: 'Royal',
      lighting_mood: 'Golden Hour Glow',
      latency_ms: 420,
      is_live: true,
      theme_category: 'Royal',
      theme_name: 'Raja Rani',
      tagline: 'Grand Palace',
      cultural_elements: ['Marigold'],
      enriched_prompt: 'Cinematic royal mandap',
    });

    render(
      <ToastProvider>
        <CelebrationBlueprint
          blueprint={mockBp}
          onGenerateBlueprint={vi.fn().mockResolvedValue(undefined)}
          loading={false}
        />
      </ToastProvider>
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Visualize with Imagen 3'));
    });
    const visImg = screen.getByAltText('Raja Rani') as HTMLImageElement;
    fireEvent.error(visImg);
    expect(visImg.src).toBe('https://storage.googleapis.com/fallback.jpg');

    genVisSpy.mockResolvedValue({
      image_url: '/assets/theme_tamil_brahmin.jpg',
      model: 'guided-atelier',
      prompt: 'Temple',
      lighting_mood: 'Golden Hour Glow',
      latency_ms: 50,
      is_live: false,
    });
    const themeLabels = [
      '👑 Raja Rani Rajput Palace',
      '🛕 Tamil Brahmin Kalyanam',
      '🕌 Muslim Mughal Nikah',
      '⛪ Cathedral Nuptials',
      '💎 Billionaire Luxury Gala',
      '⚡ Gen Z Neon Sangeet',
      '🌾 Eco Harvest Botanical',
      '🏛 Courtyard Intimate',
    ];
    for (const label of themeLabels) {
      await act(async () => {
        fireEvent.click(screen.getByText(label));
      });
    }
    expect(screen.getByText('GUIDED TOUR PHOTOGRAPHIC ATELIER')).toBeInTheDocument();

    genVisSpy.mockRejectedValueOnce(new Error('Imagen quota'));
    await act(async () => {
      fireEvent.click(screen.getByText('Visualize with Imagen 3'));
    });
    expect(screen.getByText(/Visualization failed: Imagen quota/i)).toBeInTheDocument();

    genVisSpy.mockRejectedValueOnce({});
    await act(async () => {
      fireEvent.click(screen.getByText('Visualize with Imagen 3'));
    });
    expect(screen.getByText(/Visualization failed: Unknown error/i)).toBeInTheDocument();

    errSpy.mockRestore();
  });

  it('covers ADK swarm fallback fields (summary, pct/label, expected_guests=0, missing activeAgentInspector id)', () => {
    const zeroGuestBp: EventBlueprint = {
      ...mockBp,
      location: '',
      expected_guests: 0,
    };
    const partialSwarm: any = {
      is_live_gemini: false,
      model_name: 'gemini-2.5-flash',
      orchestration_time: 100,
      summary: 'Fallback master summary',
      adk_predictions: {
        crowd_velocity: {
          arrival_distribution: [{ time: '18:00', pct: 25, label: 'Wave 1' }],
        },
        catering_depletion: {},
        timeline_risk: {},
        budget_elasticity: {},
      },
      agents: [
        {
          id: 'CustomAgent',
          name: 'Custom',
          role: 'Helper',
          model: 'Local',
          is_live: false,
          latency: '10ms',
          status: 'Active',
          color: 'indigo',
          tools: ['t1'],
          reasoning: 'Custom reasoning',
        },
      ],
    };

    const { rerender } = render(
      <CelebrationBlueprint
        blueprint={zeroGuestBp}
        onGenerateBlueprint={vi.fn()}
        loading={false}
        adkSwarmOutput={partialSwarm}
      />
    );

    expect(screen.getByText(/ADK Inspector: Custom/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /ADK Predictions/i }));
    expect(screen.getByText(/Fallback master summary/i)).toBeInTheDocument();
    expect(screen.getByText(/18:00 \(Wave 1\)/i)).toBeInTheDocument();
    expect(screen.getByText(/157s \(HSE Grade A\)/i)).toBeInTheDocument();

    // Also render with adkSwarmOutput={null} and location='' to cover offline fallback agent reasoning
    rerender(
      <CelebrationBlueprint
        blueprint={zeroGuestBp}
        onGenerateBlueprint={vi.fn()}
        loading={false}
        adkSwarmOutput={null}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Swarm Agents \(6\)/i }));
    expect(screen.getByText(/Blueprint Agent/i)).toBeInTheDocument();
  });
});
