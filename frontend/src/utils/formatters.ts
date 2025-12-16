// Returns a formatted duration (e.g. "1d 2h 3m 4s")
export const formatDuration = (seconds: number | string): string => {
  const totalSeconds =
    typeof seconds === 'string' ? parseInt(seconds) : seconds;

  if (isNaN(totalSeconds)) return '-';

  const days = Math.floor(totalSeconds / 86400); // 86400 seconds a day
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  let result = '';

  if (days > 0) result += `${days}d `;
  if (hours > 0) result += `${hours}h `;
  if (minutes > 0) result += `${minutes}m `;
  if (secs > 0 || result === '') result += `${secs}s`;

  return result.trim();
};

// Format date based on selected duration
export const formatDateByDuration = (date: Date, duration: string): string => {
  if (duration === '24h') {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } else if (duration === '7d' || duration === '30d') {
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } else {
    return date.toLocaleDateString([], { month: 'short', year: '2-digit' });
  }
};

// Returns the short weekday (e.g. "Mon")
export const formatShortWeekday = (iso: string): string => {
  if (!iso) return '-';
  const date = new Date(iso);

  return date.toDateString().split(' ')[0]; // the first part (weekday)
};

// Returns a formatted date with weekday and date (e.g "Mon Jan 1")
export const formatDateWithWeekday = (iso: string): string => {
  if (!iso) return '-';
  const date = new Date(iso);

  return date.toDateString().slice(0, 10); // first 10 chars (e.g "Mon Jan 1")
};
