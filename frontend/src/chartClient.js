import axios from 'axios';

// This is a build-time choice. A failed browser calculation must never
// fall back to sending the form to a server.
export const inBrowser = process.env.REACT_APP_BROWSER_CALCULATION === 'true';

async function calculator() {
  return (await import('bazi-engine/calculator')).default;
}

export async function loadTimezones() {
  if (inBrowser) return (await calculator()).timezones();
  return (await axios.get('/api/timezones')).data;
}

export async function getChart(input) {
  if (inBrowser) return (await calculator()).chartForInput(input);
  return (await axios.post('/api/bazi', input)).data;
}
