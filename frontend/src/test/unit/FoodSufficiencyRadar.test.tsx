/**
 * FestivaPulseAI — FestivaPulseAI module.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FoodSufficiencyRadar } from '../../components/FoodSufficiencyRadar';
import { FoodSufficiencyRadar as FoodRadarType } from '../../types';

describe('FoodSufficiencyRadar Component Unit Tests', () => {
  it('renders placeholder when radar state is null', () => {
    render(
      <FoodSufficiencyRadar
        radar={null}
        onGenerateFssaiManifest={vi.fn().mockResolvedValue(undefined)}
        loading={false}
      />
    );

    expect(
      screen.getByText('Initialize an event to view the live Food Sufficiency Radar.')
    ).toBeInTheDocument();
  });

  it('renders categories, portion counts, and FSSAI surplus action button when populated', () => {
    const mockRadar: FoodRadarType = {
      event_id: 'EVT-TEST',
      timestamp: new Date().toISOString(),
      overall_attendance_expected: 300,
      actual_checked_in: 250,
      total_shortfall_count: 0,
      total_surplus_count: 50,
      stale_data_warning: false,
      categories: [
        {
          category: 'General Vegetarian',
          required_portions: 210,
          prepared_portions: 150,
          served_portions: 100,
          available_portions: 30,
          reserved_portions: 20,
          confirmed_inbound: 0,
          net_shortfall_or_surplus: 30,
          burn_rate_plates_per_min: 2.5,
          depletion_projected_minutes: 45,
          supplier_lead_time_minutes: 30,
          is_critical_shortage: false,
        },
        {
          category: 'Jain Diet',
          required_portions: 35,
          prepared_portions: 45,
          served_portions: 35,
          available_portions: 0,
          reserved_portions: 10,
          confirmed_inbound: 0,
          net_shortfall_or_surplus: 0,
          burn_rate_plates_per_min: 0.8,
          depletion_projected_minutes: null,
          supplier_lead_time_minutes: 30,
          is_critical_shortage: false,
        },
      ],
      fssai_manifest: undefined,
    };

    const handleManifest = vi.fn().mockResolvedValue(undefined);

    render(
      <FoodSufficiencyRadar
        radar={mockRadar}
        onGenerateFssaiManifest={handleManifest}
        loading={false}
      />
    );

    expect(screen.getByText(/FestivaFoodGuard: Category-Level Sufficiency Radar/i)).toBeInTheDocument();
    expect(screen.getByText('General Vegetarian')).toBeInTheDocument();
    expect(screen.getByText('Jain Diet')).toBeInTheDocument();
    expect(screen.getByText(/50 Surplus Portions/i)).toBeInTheDocument();

    // Toggle FSSAI manifest form
    const fssaiBtn = screen.getByRole('button', { name: /Generate FSSAI Dispatch Pass/i });
    expect(fssaiBtn).toBeInTheDocument();
    fireEvent.click(fssaiBtn);

    // Form inputs should be visible
    fireEvent.change(screen.getByLabelText(/Surplus Quantity/i), { target: { value: '42' } });
    fireEvent.change(screen.getByLabelText(/Hot Holding Temp/i), { target: { value: '70' } });
    fireEvent.change(screen.getByLabelText(/Cold Holding Temp/i), { target: { value: '3' } });

    const submitBtn = screen.getByRole('button', { name: /Verify & Issue FSSAI Food Rescue Pass/i });
    fireEvent.click(submitBtn);

    expect(handleManifest).toHaveBeenCalledWith(42, 70, 3);
  });

  it('renders critical shortfall, rapid depletion, and both compliant and non-compliant FSSAI manifests', () => {
    const baseManifest = {
      manifest_id: 'FSSAI-999',
      event_id: 'EVT-TEST',
      timestamp: new Date().toISOString(),
      surplus_kg_total: 22.5,
      hot_holding_temp_celsius: 66,
      cold_holding_temp_celsius: 4,
      tamper_evident_packaging_verified: true,
      registered_ngo_partner: 'Robin Hood Army',
      ngo_contact_phone: '+91-98765-43210',
      pickup_window_deadline: '23:00',
      is_temperature_compliant: true,
      responsible_person_signature: 'Coordinator Signoff',
      carbon_emissions_prevented_kg: 56.25,
      csr_tax_deduction_inr: 2800,
    };

    const criticalRadar: FoodRadarType = {
      event_id: 'EVT-TEST',
      timestamp: new Date().toISOString(),
      overall_attendance_expected: 300,
      actual_checked_in: 300,
      total_shortfall_count: 25,
      total_surplus_count: 0,
      stale_data_warning: false,
      categories: [
        {
          category: 'Vegan Millet',
          required_portions: 60,
          prepared_portions: 35,
          served_portions: 30,
          available_portions: 5,
          reserved_portions: 0,
          confirmed_inbound: 0,
          net_shortfall_or_surplus: -25,
          burn_rate_plates_per_min: 3.0,
          depletion_projected_minutes: 10,
          supplier_lead_time_minutes: 30,
          is_critical_shortage: true,
        },
      ],
      fssai_manifest: baseManifest,
    };

    const { rerender } = render(
      <FoodSufficiencyRadar
        radar={criticalRadar}
        onGenerateFssaiManifest={vi.fn().mockResolvedValue(undefined)}
        loading={false}
      />
    );

    expect(screen.getByText(/25.*Shortfall/i)).toBeInTheDocument();
    expect(screen.getByText('-25')).toBeInTheDocument();
    expect(screen.getByText('~10 mins')).toBeInTheDocument();
    expect(screen.getByText('FSSAI TEMPERATURE COMPLIANT')).toBeInTheDocument();
    expect(screen.getByText('Robin Hood Army')).toBeInTheDocument();

    rerender(
      <FoodSufficiencyRadar
        radar={{
          ...criticalRadar,
          fssai_manifest: { ...baseManifest, is_temperature_compliant: false },
        }}
        onGenerateFssaiManifest={vi.fn().mockResolvedValue(undefined)}
        loading={false}
      />
    );
    expect(screen.getByText('NON-COMPLIANT TEMP')).toBeInTheDocument();
  });
});
