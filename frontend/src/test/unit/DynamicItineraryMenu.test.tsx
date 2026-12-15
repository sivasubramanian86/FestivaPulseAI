/**
 * FestivaPulseAI — FestivaPulseAI module.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { DynamicItineraryMenu } from '../../components/DynamicItineraryMenu';

describe('DynamicItineraryMenu Unit Tests', () => {
  it('renders with default Bengaluru profile, meal courses, and dynamic pricing', () => {
    render(<DynamicItineraryMenu initialGuests={300} />);

    // Check header / feast menu
    expect(screen.getByText(/Dynamic Regional Feast Menu/i)).toBeInTheDocument();

    // Check default city Bengaluru is active
    expect(screen.getByText(/Palace Grounds Botanical Glasshouse & Lawns/i)).toBeInTheDocument();

    // Check itinerary milestones
    expect(screen.getByText(/Auspicious Arrival & Shubh Aarambh Breakfast/i)).toBeInTheDocument();
    expect(screen.getByText(/Grand Royal Banquet & Plantain Leaf Service/i)).toBeInTheDocument();
    expect(screen.getByText(/Sundowner Hi-Tea & Live Chaat Counters/i)).toBeInTheDocument();
    expect(screen.getByText(/Celebration Gala Dinner & Artisan Dessert Studio/i)).toBeInTheDocument();

    // Check default Lunch delicacies for Bengaluru
    expect(screen.getByText(/Traditional Bisi Bele Bath with Boondi/i)).toBeInTheDocument();
  });

  it('switches location to Chennai and updates authentic South Indian delicacies and venue', () => {
    render(<DynamicItineraryMenu initialGuests={250} />);

    // Click on Chennai location button
    const chennaiBtn = screen.getByRole('button', { name: /Chennai/i });
    fireEvent.click(chennaiBtn);

    // Verify Chennai venue and lunch delicacy (default active tab is lunch)
    expect(screen.getByText(/Mylapore Heritage Mandapam & Lawns/i)).toBeInTheDocument();
    expect(screen.getByText(/18-Course Authentic Banana Leaf Sadya/i)).toBeInTheDocument();

    // Switch to Breakfast tab to verify Degree Kaapi
    const breakfastTabBtn = screen.getByRole('button', { name: /Shubh Breakfast/i });
    fireEvent.click(breakfastTabBtn);
    expect(screen.getByText(/Organic Kumbakonam Degree Filter Kaapi/i)).toBeInTheDocument();
  });

  it('adjusts duration tier and budget tier to recalculate totals dynamically', () => {
    render(<DynamicItineraryMenu initialGuests={200} />);

    // Switch duration to 2 Days
    const twoDayBtn = screen.getByRole('button', { name: /2-Day Grand/i });
    fireEvent.click(twoDayBtn);

    // Switch budget tier to Billionaire / Ambani
    const ambaniBtn = screen.getByRole('button', { name: /Ultra-Modern Billionaire/i });
    fireEvent.click(ambaniBtn);

    // Verify recalculations occur and price badges update
    expect(screen.getByText(/Limitless Extravaganza/i)).toBeInTheDocument();
  });

  it('switches to Delhi NCR and displays Mughal & Punjabi delicacies', () => {
    render(<DynamicItineraryMenu initialGuests={350} />);

    const delhiBtn = screen.getByRole('button', { name: /Delhi NCR/i });
    fireEvent.click(delhiBtn);

    expect(screen.getByText(/Chhatarpur Imperial Farmhouse & Crystal Pavilion/i)).toBeInTheDocument();

    // Default tab is Lunch -> Dal Makhani
    expect(screen.getByText(/Slow-Cooked Dal Makhani \(24h Simmer\)/i)).toBeInTheDocument();

    // Switch to Breakfast tab -> Bedmi Puri
    const breakfastTabBtn = screen.getByRole('button', { name: /Shubh Breakfast/i });
    fireEvent.click(breakfastTabBtn);
    expect(screen.getByText(/Bedmi Puri with Aloo Sabzi/i)).toBeInTheDocument();

    // Switch to Dinner tab for Awadhi Biryani
    const dinnerTabBtn = screen.getByRole('button', { name: /Gala Dinner Buffet/i });
    fireEvent.click(dinnerTabBtn);
    expect(screen.getByText(/Awadhi Dum Biryani/i)).toBeInTheDocument();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('synchronizes regional profiles from location/vibe props, switches all duration/budget/meal options, and renders dietary summary', () => {
    const locations = [
      { loc: 'Chennai Mylapore', vibe: '', expected: /Mylapore Heritage Mandapam/i },
      { loc: 'Mumbai Marine Drive', vibe: '', expected: /Marine Drive Waterfront Palace/i },
      { loc: 'Delhi NCR Farmhouse', vibe: '', expected: /Chhatarpur Imperial Farmhouse/i },
      { loc: 'Bengaluru Palace Grounds', vibe: '', expected: /Palace Grounds Botanical Glasshouse/i },
      { loc: 'Hyderabad Jubilee', vibe: '', expected: /Taj Falaknuma Enclave/i },
      { loc: 'Kochi Backwaters', vibe: '', expected: /Kumarakom Backwater Heritage Pavilion/i },
      { loc: 'Jaipur Amer', vibe: '', expected: /Amer Heritage Fort/i },
      { loc: 'Dubai Marina', vibe: 'Luxury Destination', expected: /Burj Skyline Terrace/i },
    ];

    const { rerender } = render(
      <DynamicItineraryMenu
        initialGuests={300}
        location={locations[0].loc}
        culturalVibe={locations[0].vibe}
        dietary={{
          general_veg_pct: 70,
          vegan_pct: 10,
          jain_pct: 10,
          non_veg_pct: 10,
          allergy_specific_count: 4,
          children_meals_count: 10,
          staff_vendor_meals_count: 15,
        }}
      />
    );

    for (const item of locations) {
      rerender(
        <DynamicItineraryMenu
          blueprint={{ expected_guests: 400 } as any}
          location={item.loc}
          culturalVibe={item.vibe}
          dietary={{
            general_veg_pct: 70,
            vegan_pct: 10,
            jain_pct: 10,
            non_veg_pct: 10,
            allergy_specific_count: 4,
            children_meals_count: 10,
            staff_vendor_meals_count: 15,
          }}
        />
      );
      expect(screen.getByText(item.expected)).toBeInTheDocument();
    }

    expect(screen.getByText(/Zero Cross-Contamination Verified/i)).toBeInTheDocument();

    // Also test blueprint.location + blueprint.personalized_themes fallback without location/culturalVibe props
    rerender(
      <DynamicItineraryMenu
        blueprint={{ expected_guests: 220, location: 'Jaipur Amer', personalized_themes: ['Rajput'] } as any}
      />
    );
    expect(screen.getByText(/Amer Heritage Fort/i)).toBeInTheDocument();

    // Test neither location nor blueprint provided (uses initialGuests=0 fallback)
    rerender(<DynamicItineraryMenu initialGuests={0} />);

    // Exercise hourly, 1d, weekly durations
    fireEvent.click(screen.getByRole('button', { name: /Hourly \(4h\)/i }));
    expect(screen.getByText(/Ring Exchange & Couple Stage Felicitations/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Weekly Festival/i }));
    expect(screen.getByText(/Mega Walima \/ Grand Gala VIP Banquet/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /1-Day Classic/i }));

    // Exercise economy & standard budget tiers + hiTea meal tab + slider
    fireEvent.click(screen.getByRole('button', { name: /Smart Economy/i }));
    fireEvent.click(screen.getByRole('button', { name: /Cultural Classic/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sundowner Hi-Tea/i }));
    fireEvent.change(screen.getByLabelText('Simulate Attendance Range Slider'), { target: { value: '500' } });
    expect(screen.getByText('500 Guests')).toBeInTheDocument();
  });

  it('handles GPS geolocation across coordinate hubs, errors, and unsupported browsers', () => {
    const coordsList = [
      { latitude: 28.6, longitude: 77.2 },   // Delhi
      { latitude: 19.07, longitude: 72.87 }, // Mumbai
      { latitude: 17.38, longitude: 78.48 }, // Hyderabad
      { latitude: 12.97, longitude: 77.59 }, // Bengaluru
      { latitude: 11.5, longitude: 80.27 },  // Chennai
      { latitude: 9.93, longitude: 76.26 },  // Kochi
      { latitude: 11.5, longitude: 78.5 },   // fallback
    ];

    const getCurrentPosition = vi.fn();
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition },
    });

    render(<DynamicItineraryMenu initialGuests={250} />);
    const gpsBtn = screen.getByRole('button', { name: /Auto-Detect My GPS Venue/i });

    for (const coords of coordsList) {
      getCurrentPosition.mockImplementationOnce((ok: any) => ok({ coords }));
      fireEvent.click(gpsBtn);
      expect(screen.getByText(/GPS Locked:/i)).toBeInTheDocument();
    }

    // Pending GPS detection state, then resolve with error callback
    let savedErrCb: any;
    getCurrentPosition.mockImplementationOnce((_ok: any, err: any) => {
      savedErrCb = err;
    });
    fireEvent.click(gpsBtn);
    expect(screen.getByText('Detecting GPS...')).toBeInTheDocument();
    act(() => {
      savedErrCb({ message: 'User denied' });
    });
    expect(screen.getByText(/GPS access User denied/i)).toBeInTheDocument();

    // Unsupported geolocation
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: undefined,
    });
    fireEvent.click(gpsBtn);
    expect(screen.getByText(/Geolocation not supported by browser/i)).toBeInTheDocument();
  });
});
