/** @jest-environment node */
import axios from 'axios';
import moment from '../../backend/node_modules/moment-timezone';
import { calculateBazi } from '../../backend/server';

jest.mock('axios', () => ({ get: jest.fn(), post: jest.fn() }));

test('Pages calculates locally and resolves the same birth instant as the API', async () => {
  const previous = process.env.REACT_APP_BROWSER_CALCULATION;
  process.env.REACT_APP_BROWSER_CALCULATION = 'true';
  const clock = jest.spyOn(Date, 'now').mockReturnValue(Date.UTC(2026, 7, 1));
  try {
    const { getChart, loadTimezones } = require('./chartClient');
    const timezone = 'America/New_York';
    expect(await loadTimezones()).toContain(timezone);
    const input = { birthdate: '2024-11-03', birthtime: '01:30', gender: 'female', timezone };
    expect(await getChart(input)).toMatchObject({ success: false, offsets: ['-04:00', '-05:00'] });
    const result = await getChart({ ...input, occurrence: 'later' });
    const api = calculateBazi(moment.tz('2024-11-03T06:30:00Z', timezone), 'female');
    expect(result.birth).toEqual({ ...api.birth, occurrence: 'later' });
    for (const key of ['pillars', 'shishenDetail', 'daYun', 'liuNian', 'outlook']) {
      expect(result[key]).toEqual(api[key]);
    }
    expect(api.lunar).toMatchObject(result.lunar);
    const gap = await getChart({ ...input, birthdate: '2024-03-10', birthtime: '02:30' });
    expect(gap.success).toBe(false);
    expect(axios.get).not.toHaveBeenCalled();
    expect(axios.post).not.toHaveBeenCalled();
  } finally {
    clock.mockRestore();
    if (previous === undefined) delete process.env.REACT_APP_BROWSER_CALCULATION;
    else process.env.REACT_APP_BROWSER_CALCULATION = previous;
  }
});
