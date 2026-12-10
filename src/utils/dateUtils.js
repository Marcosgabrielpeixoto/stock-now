export function formatLocalDate(dateString) {
  if (!dateString) return "—";

  const [year, month, day] = dateString.split("-");

  return `${day}/${month}/${year}`;
}

export function getDaysUntilExpiry(dateString) {
  if (!dateString) return null;

  const [year, month, day] = dateString.split("-").map(Number);

  const today = new Date();

  const todayUTC = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const expiryUTC = Date.UTC(year, month - 1, day);

  return (expiryUTC - todayUTC) / (1000 * 60 * 60 * 24);
}

export function getExpiryStatus(dateString) {
  const days = getDaysUntilExpiry(dateString);

  if (days === null) return null;
  if (days < 0) return "expired";
  if (days <= 7) return "expiring";

  return "valid";
}
