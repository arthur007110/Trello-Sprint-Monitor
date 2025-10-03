export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${remainingSeconds}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  } else {
    return `${remainingSeconds}s`;
  }
}

export function timestampToDate(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleString('pt-BR');
}

export function validateCardNumbers(cardNumbers: string[]): number[] {
  return cardNumbers
    .map(num => parseInt(num.trim()))
    .filter(num => !isNaN(num) && num > 0);
}

export function sanitizeString(str: string): string {
  return str.trim().toLowerCase();
}