/**
 * FestivaPulseAI — REST Client API Service Unit Tests.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { api } from '../../services/api';

const makeResponse = (ok: boolean, body: any, jsonRejects = false) => ({
  ok,
  json: jsonRejects ? vi.fn().mockRejectedValue(new Error('bad json')) : vi.fn().mockResolvedValue(body),
});

describe('api service unit tests', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('uses relative /api/v1 base when window.location.origin is null', async () => {
    vi.resetModules();
    const originalLocation = window.location;
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { origin: 'null' },
    });
    const fetchMock = vi.fn().mockResolvedValue(makeResponse(true, { status: 'ok' }));
    vi.stubGlobal('fetch', fetchMock);

    const { api: freshApi } = await import('../../services/api');
    await freshApi.health();
    expect(fetchMock).toHaveBeenCalledWith('/api/v1/health');

    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation,
    });
  });

  it('health() handles success and error', async () => {
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { status: 'healthy' }));
    expect(await api.health()).toEqual({ status: 'healthy' });

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    await expect(api.health()).rejects.toThrow('Health check failed');
  });

  it('getPresets() handles success and error', async () => {
    (fetch as any).mockResolvedValueOnce(makeResponse(true, [{ id: 'p1' }]));
    expect(await api.getPresets()).toEqual([{ id: 'p1' }]);

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    await expect(api.getPresets()).rejects.toThrow('Failed to load presets');
  });

  it('createEvent() handles success and error branches', async () => {
    const intake: any = { event_name: 'Test' };
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { event_id: 'E1' }));
    expect(await api.createEvent(intake)).toEqual({ event_id: 'E1' });

    (fetch as any).mockResolvedValueOnce(makeResponse(false, { detail: 'Bad intake' }));
    await expect(api.createEvent(intake)).rejects.toThrow('Bad intake');

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    await expect(api.createEvent(intake)).rejects.toThrow('Failed to create event');
  });

  it('getEvent() handles success and error', async () => {
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { id: 'E1' }));
    expect(await api.getEvent('E1')).toEqual({ id: 'E1' });

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    await expect(api.getEvent('E1')).rejects.toThrow('Event E1 not found');
  });

  it('updatePulse() handles success and error branches', async () => {
    const payload = { actual_checked_in: 100, revised_expected_guests: 120 };
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { ok: true }));
    expect(await api.updatePulse('E1', payload)).toEqual({ ok: true });

    (fetch as any).mockResolvedValueOnce(makeResponse(false, { detail: 'Pulse err' }));
    await expect(api.updatePulse('E1', payload)).rejects.toThrow('Pulse err');

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    await expect(api.updatePulse('E1', payload)).rejects.toThrow('Failed to update pulse');
  });

  it('generateFssaiManifest() handles success and error branches', async () => {
    const payload = { surplus_kg: 15, hot_temp_celsius: 66, cold_temp_celsius: 4 };
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { manifest_id: 'M1' }));
    expect(await api.generateFssaiManifest('E1', payload)).toEqual({ manifest_id: 'M1' });

    (fetch as any).mockResolvedValueOnce(makeResponse(false, { detail: 'Temp fail' }));
    await expect(api.generateFssaiManifest('E1', payload)).rejects.toThrow('Temp fail');

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    await expect(api.generateFssaiManifest('E1', payload)).rejects.toThrow('Failed to generate FSSAI manifest');
  });

  it('proposeRescue() handles success and error branches', async () => {
    const incident = {
      event_id: 'E1',
      incident_type: 'Food Shortage',
      entered_values: { shortage_count: 20 },
      source: 'test',
      observation_time: '12:00',
    };
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { comparison: {} }));
    expect(await api.proposeRescue('E1', incident)).toEqual({ comparison: {} });

    (fetch as any).mockResolvedValueOnce(makeResponse(false, { detail: 'Rescue err' }));
    await expect(api.proposeRescue('E1', incident)).rejects.toThrow('Rescue err');

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    await expect(api.proposeRescue('E1', incident)).rejects.toThrow('Failed to propose recovery options');
  });

  it('approveProposal() handles success with/without reason and error branches', async () => {
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { success: true }));
    expect(await api.approveProposal('E1', 'P1', 'Custom')).toEqual({ success: true });

    (fetch as any).mockResolvedValueOnce(makeResponse(true, { success: true }));
    expect(await api.approveProposal('E1', 'P1')).toEqual({ success: true });

    (fetch as any).mockResolvedValueOnce(makeResponse(false, { detail: 'Approve err' }));
    await expect(api.approveProposal('E1', 'P1')).rejects.toThrow('Approve err');

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    await expect(api.approveProposal('E1', 'P1')).rejects.toThrow('Failed to approve proposal');
  });

  it('runQATestSuite() handles success and error', async () => {
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { all_passed: true }));
    expect(await api.runQATestSuite()).toEqual({ all_passed: true });

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    await expect(api.runQATestSuite()).rejects.toThrow('QA tests execution failed');
  });

  it('getLanguages() handles success, missing key, and non-ok fallback', async () => {
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { languages: { en: { name: 'English', welcome: 'Hi' } } }));
    expect(await api.getLanguages()).toEqual({ en: { name: 'English', welcome: 'Hi' } });

    (fetch as any).mockResolvedValueOnce(makeResponse(true, {}));
    expect(await api.getLanguages()).toEqual({});

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    expect(await api.getLanguages()).toEqual({});
  });

  it('searchVenues() handles defaults, custom params, and error', async () => {
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { venues: [] }));
    expect(await api.searchVenues()).toEqual({ venues: [] });

    (fetch as any).mockResolvedValueOnce(makeResponse(true, { venues: [1] }));
    expect(await api.searchVenues('Chennai', 400, 900000)).toEqual({ venues: [1] });

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    await expect(api.searchVenues()).rejects.toThrow('Failed to retrieve grounded venue halls');
  });

  it('applyVenue() handles success and error', async () => {
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { success: true }));
    expect(await api.applyVenue('E1', 'V1')).toEqual({ success: true });

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    await expect(api.applyVenue('E1', 'V1')).rejects.toThrow('Failed to apply venue selection');
  });

  it('refineBlueprint() handles success and error branches', async () => {
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { blueprint: {} }));
    expect(await api.refineBlueprint('E1', 'Add guests')).toEqual({ blueprint: {} });

    (fetch as any).mockResolvedValueOnce(makeResponse(false, { detail: 'Refine err' }));
    await expect(api.refineBlueprint('E1', 'Add guests')).rejects.toThrow('Refine err');

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}));
    await expect(api.refineBlueprint('E1', 'Add guests')).rejects.toThrow('Failed to refine celebration blueprint');
  });

  it('generateVisualization() handles eventId, null eventId, and error branches', async () => {
    (fetch as any).mockResolvedValueOnce(makeResponse(true, { image_url: '/img.jpg' }));
    expect(await api.generateVisualization('E1', 'Mandap')).toEqual({ image_url: '/img.jpg' });
    expect((fetch as any).mock.calls[0][0]).toContain('/event/E1/visualize');

    (fetch as any).mockResolvedValueOnce(makeResponse(true, { image_url: '/img2.jpg' }));
    expect(await api.generateVisualization(null, 'Mandap', 'Sunlit Morning')).toEqual({ image_url: '/img2.jpg' });
    expect((fetch as any).mock.calls[1][0]).toContain('/event/visualize');

    (fetch as any).mockResolvedValueOnce(makeResponse(false, { detail: 'Imagen err' }));
    await expect(api.generateVisualization('E1', 'Mandap')).rejects.toThrow('Imagen err');

    (fetch as any).mockResolvedValueOnce(makeResponse(false, {}, true));
    await expect(api.generateVisualization('E1', 'Mandap')).rejects.toThrow('Failed to generate celebration visualization');
  });
});
