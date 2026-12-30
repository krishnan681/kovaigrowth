export const NEW_YEAR_2027_ISO = '2027-01-01T00:00:00+05:30';
export const NEW_YEAR_2027_MS = Date.parse(NEW_YEAR_2027_ISO);

/**
 * Computes remaining time until 2027-01-01 00:00:00 IST (+05:30).
 */
export function computeNewYearCountdown(nowMs = Date.now(), targetMs = NEW_YEAR_2027_MS) {
  const diff = Math.max(0, Number(targetMs) - Number(nowMs));
  const isNewYear = diff <= 0;

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isNewYear,
    diffMs: diff,
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0')
  };
}
