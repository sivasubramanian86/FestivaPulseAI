/**
 * FestivaPulseAI — GroundedVenueMapExplorer Integration Tests.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { GroundedVenueMapExplorer } from '../../components/GroundedVenueMapExplorer';
import { api } from '../../services/api';

vi.mock('../../services/api', () => ({
  api: {
    searchVenues: vi.fn(),
    applyVenue: vi.fn(),
  },
}));

const sampleHalls = [
  {
    id: 'hall-1',
    name: 'Palace Grounds Botanical Glasshouse',
    city: 'Bengaluru',
    area: 'Vasanth Nagar',
    category: 'Royal Heritage',
    lat: 12.9982,
    lng: 77.5921,
    capacity_min: 200,
    capacity_max: 1200,
    base_rental_inr: 450000,
    per_plate_veg_inr: 950,
    per_plate_nonveg_inr: 1250,
    sound_curfew_time: '22:30',
    parking_cars: 300,
    wheelchair_accessible: true,
    fssai_staging_bay: true,
    rag_grounding_score: 0.98,
    matched_vibe: 'Royal Heritage',
    highlights: ['Glasshouse lawn', 'Wheelchair ramp'],
  },
  {
    id: 'hall-2',
    name: 'Taj West End Heritage Courtyard',
    city: 'Bengaluru',
    area: 'Race Course Rd',
    category: 'Luxury Hotel',
    lat: 12.9846,
    lng: 77.5847,
    capacity_min: 100,
    capacity_max: 500,
    base_rental_inr: 650000,
    per_plate_veg_inr: 1400,
    per_plate_nonveg_inr: 1800,
    sound_curfew_time: '22:00',
    parking_cars: 180,
    wheelchair_accessible: false,
    fssai_staging_bay: true,
    rag_grounding_score: 0.94,
    matched_vibe: 'Botanical Courtyard',
    highlights: ['Banyan tree canopy', 'Heritage portico'],
  },
];

describe('GroundedVenueMapExplorer Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (api.searchVenues as any).mockResolvedValue({
      venues: sampleHalls,
    });
    (api.applyVenue as any).mockResolvedValue({
      investment_plan: { total: 1200000 },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('loads halls based on currentLocation, toggles map modes, selects pins/cards, and switches cities', async () => {
    render(
      <GroundedVenueMapExplorer
        currentLocation="Chennai Heritage Mandapam"
        expectedGuests={300}
        totalBudget={1000000}
      />
    );

    await waitFor(() => {
      expect(api.searchVenues).toHaveBeenCalledWith('Chennai', 300, 1000000);
      expect(screen.getAllByText('Palace Grounds Botanical Glasshouse').length).toBeGreaterThan(0);
    });

    // Switch map mode to Satellite and back to Radar
    fireEvent.click(screen.getByRole('button', { name: 'Satellite' }));
    fireEvent.click(screen.getByRole('button', { name: 'Radar' }));

    // Select second hall via map pin button (title attribute)
    const pinBtn = screen.getByTitle('Taj West End Heritage Courtyard');
    fireEvent.click(pinBtn);
    expect(screen.getByText('94% RAG Match')).toBeInTheDocument();

    // Select first hall via card click
    fireEvent.click(screen.getByText('Glasshouse lawn'));
    expect(screen.getByText('98% RAG Match')).toBeInTheDocument();

    // Switch city pill to Mumbai
    fireEvent.click(screen.getByRole('button', { name: /Mumbai/i }));
    await waitFor(() => {
      expect(api.searchVenues).toHaveBeenCalledWith('Mumbai', 300, 1000000);
    });
  });

  it('handles applyVenue with eventId success, error fallback, without eventId, and empty/failed search', async () => {
    const onApplyVenue = vi.fn();
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const { rerender } = render(
      <GroundedVenueMapExplorer
        eventId="EVT-MAP-1"
        currentLocation="Unknown City"
        onApplyVenue={onApplyVenue}
      />
    );

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Select Venue & Recalibrate Plan/i }).length).toBe(2);
    });

    vi.useFakeTimers({ shouldAdvanceTime: true });

    // 1. eventId + applyVenue succeeds (with onApplyVenue)
    const applyBtns = screen.getAllByRole('button', { name: /Select Venue & Recalibrate Plan/i });
    await act(async () => {
      fireEvent.click(applyBtns[0]);
    });
    expect(api.applyVenue).toHaveBeenCalledWith('EVT-MAP-1', 'hall-1');
    expect(onApplyVenue).toHaveBeenCalledWith(sampleHalls[0], { total: 1200000 });
    expect(screen.getByText(/Plan Re-Anchored to Palace Grounds Botanical Glasshouse/i)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(4600);
    });
    expect(screen.queryByText(/Plan Re-Anchored/i)).not.toBeInTheDocument();

    // 2. eventId + applyVenue fails -> catch branch with onApplyVenue
    (api.applyVenue as any).mockRejectedValueOnce(new Error('Network fail'));
    await act(async () => {
      fireEvent.click(applyBtns[1]);
    });
    expect(onApplyVenue).toHaveBeenCalledWith(sampleHalls[1]);
    expect(screen.getByText(/Venue Selected: Taj West End Heritage Courtyard/i)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(3600);
    });

    // 3. eventId + applyVenue fails WITHOUT onApplyVenue
    rerender(
      <GroundedVenueMapExplorer
        eventId="EVT-MAP-1"
        currentLocation="Bengaluru"
      />
    );
    (api.applyVenue as any).mockRejectedValueOnce(new Error('Network fail'));
    await act(async () => {
      fireEvent.click(screen.getAllByRole('button', { name: /Select Venue & Recalibrate Plan/i })[0]);
    });
    act(() => {
      vi.advanceTimersByTime(3600);
    });

    // 4. eventId + applyVenue succeeds WITHOUT onApplyVenue
    await act(async () => {
      fireEvent.click(screen.getAllByRole('button', { name: /Select Venue & Recalibrate Plan/i })[0]);
    });
    act(() => {
      vi.advanceTimersByTime(4600);
    });

    // 5. No eventId + onApplyVenue present
    rerender(
      <GroundedVenueMapExplorer
        currentLocation="Bengaluru"
        onApplyVenue={onApplyVenue}
      />
    );
    await act(async () => {
      fireEvent.click(screen.getAllByRole('button', { name: /Select Venue & Recalibrate Plan/i })[0]);
    });
    expect(screen.getByText(/Venue Selected: Palace Grounds Botanical Glasshouse/i)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(3600);
    });

    // 6. No eventId + no onApplyVenue (noop branch)
    rerender(<GroundedVenueMapExplorer currentLocation="Bengaluru" />);
    await act(async () => {
      fireEvent.click(screen.getAllByRole('button', { name: /Select Venue & Recalibrate Plan/i })[0]);
    });

    vi.useRealTimers();

    // 7. Empty venues response and search rejection
    (api.searchVenues as any).mockResolvedValueOnce({ venues: [] });
    fireEvent.click(screen.getByRole('button', { name: /Goa/i }));
    await waitFor(() => {
      expect(api.searchVenues).toHaveBeenCalledWith('Goa', 350, 1200000);
    });

    (api.searchVenues as any).mockRejectedValueOnce(new Error('RAG down'));
    fireEvent.click(screen.getByRole('button', { name: /Jaipur/i }));
    await waitFor(() => {
      expect(warnSpy).toHaveBeenCalled();
    });

    warnSpy.mockRestore();
    errSpy.mockRestore();
  });
});
