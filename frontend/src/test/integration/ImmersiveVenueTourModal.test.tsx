/**
 * FestivaPulseAI — ImmersiveVenueTourModal Integration Tests.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ImmersiveVenueTourModal } from '../../components/ImmersiveVenueTourModal';

vi.mock('../../components/GroundedVenueMapExplorer', () => ({
  GroundedVenueMapExplorer: ({ currentLocation }: any) => (
    <div data-testid="mock-venue-explorer">Mock Venue Explorer ({currentLocation})</div>
  ),
}));

vi.mock('../../components/DynamicItineraryMenu', () => ({
  DynamicItineraryMenu: () => (
    <div data-testid="mock-dynamic-itinerary">Mock Dynamic Itinerary</div>
  ),
}));

describe('ImmersiveVenueTourModal Integration Tests', () => {
  beforeEach(() => {
    const createOsc = () => ({
      type: 'sine',
      frequency: { setValueAtTime: vi.fn() },
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      disconnect: vi.fn(),
    });
    const createGain = () => ({
      gain: { setValueAtTime: vi.fn() },
      connect: vi.fn(),
    });
    const MockAudioContext = vi.fn().mockImplementation(() => ({
      currentTime: 0,
      destination: {},
      createGain,
      createOscillator: createOsc,
      close: vi.fn().mockResolvedValue(undefined),
    }));
    vi.stubGlobal('AudioContext', MockAudioContext);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('returns null when isOpen is false', () => {
    const { container } = render(
      <ImmersiveVenueTourModal isOpen={false} onClose={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('navigates all 7 tabs, switches themes, controls Web Audio, hotspots, slider, lighting, and QA trigger', () => {
    const onClose = vi.fn();
    const onOpenQAModal = vi.fn();

    const { unmount } = render(
      <ImmersiveVenueTourModal
        isOpen={true}
        onClose={onClose}
        onOpenQAModal={onOpenQAModal}
        currentLocation="Bengaluru"
      />
    );

    // Tab 1: Themes Atelier - select another theme and toggle audio
    const tamilThemeBtn = screen.getByRole('button', { name: /Tamil Brahmin Grand Temple Kalyanam/i });
    fireEvent.click(tamilThemeBtn);
    expect(screen.getByText(/Theme Concept #2 of 8/i)).toBeInTheDocument();

    // Start Web Audio via header soundscape toggle
    const headerAudioBtn = screen.getByRole('button', { name: 'Toggle Live Theme-Matched Ambient Soundscape' });
    fireEvent.click(headerAudioBtn);
    expect(screen.getByText(/Temple Active/i)).toBeInTheDocument();

    // Switch theme while audio is playing -> triggers dynamic audio reload useEffect
    fireEvent.click(screen.getByRole('button', { name: /Gen Z Neon Techno/i }));
    expect(screen.getByText(/Electronic Active/i)).toBeInTheDocument();

    // Stop audio via image overlay Sound On button
    fireEvent.click(screen.getByRole('button', { name: /Sound On/i }));
    expect(screen.getByRole('button', { name: 'Toggle Live Theme-Matched Ambient Soundscape' })).toHaveTextContent('Play Soundscape');

    // Action buttons inside Themes Atelier
    fireEvent.click(screen.getByRole('button', { name: /Find Surrounding Party Halls for this Theme/i }));
    expect(screen.getByTestId('mock-venue-explorer')).toBeInTheDocument();

    // Also test top sub-tab buttons directly for venues_radar & dynamic_itinerary
    fireEvent.click(screen.getByRole('button', { name: /Dynamic Itinerary & Regional Menu/i }));
    expect(screen.getByTestId('mock-dynamic-itinerary')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Grounded Venue & Party Hall Radar/i }));
    expect(screen.getByTestId('mock-venue-explorer')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Multi-Cultural & Budget Atelier/i }));
    fireEvent.click(screen.getByRole('button', { name: /Customize Menu & Itinerary/i }));
    expect(screen.getByTestId('mock-dynamic-itinerary')).toBeInTheDocument();

    // Tab 4: 3D Spatial Digital Twin
    fireEvent.click(screen.getByRole('button', { name: /3D Spatial Digital Twin/i }));
    fireEvent.click(screen.getByTitle('Elders Zenana Sanctuary & Quiet Lounge'));
    expect(screen.getByText('Intergenerational Wellbeing')).toBeInTheDocument();

    // Tab 5: Before & After Transformation
    fireEvent.click(screen.getByRole('button', { name: /Before & After Transformation/i }));
    fireEvent.change(screen.getByLabelText('3D Venue Transformation Progress Slider'), { target: { value: '40' } });
    expect(screen.getByText('Royal Atelier (40%)')).toBeInTheDocument();

    // Tab 6: 4DX Sensory & Lighting
    fireEvent.click(screen.getByRole('button', { name: /4DX Sensory & Lighting/i }));
    fireEvent.click(screen.getByRole('button', { name: /Daylight Gold/i }));
    fireEvent.click(screen.getByRole('button', { name: /Starlight Night/i }));
    fireEvent.click(screen.getByRole('button', { name: /Diya Glow/i }));

    // Tab 7: Autonomous Copilot Pillars & QA Modal launch
    fireEvent.click(screen.getByRole('button', { name: /Autonomous Copilot Pillars/i }));
    fireEvent.click(screen.getByRole('button', { name: /Run In-App Automated QA Verification Suite/i }));
    expect(onOpenQAModal).toHaveBeenCalledTimes(1);

    // Close modal
    fireEvent.click(screen.getByRole('button', { name: 'Close Tour Modal' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    // Restart audio then unmount to cover cleanup + stopAudio exception catch branches
    fireEvent.click(headerAudioBtn);
    unmount();
  });

  it('handles Web Audio initialization errors and oscillator stop exceptions gracefully', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.stubGlobal('AudioContext', vi.fn().mockImplementation(() => {
      throw new Error('Audio blocked');
    }));

    render(<ImmersiveVenueTourModal isOpen={true} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Toggle Live Theme-Matched Ambient Soundscape' }));
    expect(warnSpy).toHaveBeenCalled();

    // Test osc.stop throwing and ctx.close throwing synchronously on stopAudio
    vi.stubGlobal('AudioContext', undefined);
    vi.stubGlobal('webkitAudioContext', vi.fn().mockImplementation(() => ({
      currentTime: 0,
      destination: {},
      createGain: () => ({ gain: { setValueAtTime: vi.fn() }, connect: vi.fn() }),
      createOscillator: () => ({
        type: 'sine',
        frequency: { setValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: () => { throw new Error('already stopped'); },
        disconnect: vi.fn(),
      }),
      close: () => { throw new Error('sync close err'); },
    })));

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Live Theme-Matched Ambient Soundscape' }));
    fireEvent.click(screen.getByRole('button', { name: 'Toggle Live Theme-Matched Ambient Soundscape' }));
    warnSpy.mockRestore();
  });
});
