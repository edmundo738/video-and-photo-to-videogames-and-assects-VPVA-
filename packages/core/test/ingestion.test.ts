import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { IngestionSummary } from '../src/index.js';

describe('@vpva/core M02 ingestion summary', () => {
  it('validates generated captures/casa-01/ingestion-summary.json', () => {
    const summaryPath = resolve(import.meta.dirname, '../../../captures/casa-01/ingestion-summary.json');
    const summary = JSON.parse(readFileSync(summaryPath, 'utf-8')) as IngestionSummary;

    expect(summary.dataset_id).toBe('casa-01');
    expect(summary.unit).toBe('meters');
    expect(summary.totals.zones).toBe(6);
    expect(summary.totals.reconstruction_photos).toBe(268);
    expect(summary.totals.reference_photos).toBe(26);
    expect(summary.totals.videos).toBe(10);

    for (const [zoneId, zone] of Object.entries(summary.zones)) {
      expect(zone.camera_models.length).toBeGreaterThan(0);
      expect(zone.focal_lengths_mm.length).toBeGreaterThan(0);
      expect(zone.reconstruction_photos.length).toBeGreaterThan(0);
      expect(zone.reference_photos.length).toBeGreaterThan(0);
      expect(zone.videos.length).toBeGreaterThan(0);
      expect(zone.measurements.items.length).toBeGreaterThan(0);

      for (const v of zone.videos) {
        expect(v.fps, `fps for ${zoneId}/${v.file}`).toBeGreaterThan(10);
        expect(v.width, `width for ${zoneId}/${v.file}`).toBeGreaterThan(0);
      }
    }
  });
});
