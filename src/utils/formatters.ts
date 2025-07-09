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
