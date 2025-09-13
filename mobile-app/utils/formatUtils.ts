// Utility function to convert ISO 8601 duration to human-readable text
export const formatIntroPeriod = (period: string): string => {
  // Handle common cases first
  if (period === "P3D") return "3 days";
  if (period === "P7D") return "7 days";
  if (period === "P1W") return "1 week";
  if (period === "P1M") return "1 month";
  if (period === "P3M") return "3 months";
  if (period === "P6M") return "6 months";
  if (period === "P1Y") return "1 year";
  
  // Parse ISO 8601 duration format (P#Y#M#W#D)
  const match = period.match(/P(?:(\d+)Y)?(?:(\d+)M)?(?:(\d+)W)?(?:(\d+)D)?/);
  if (!match) return period; // Return original if parsing fails
  
  const [, years, months, weeks, days] = match;
  const parts: string[] = [];
  
  if (years && parseInt(years) > 0) {
    parts.push(`${years} year${parseInt(years) > 1 ? 's' : ''}`);
  }
  if (months && parseInt(months) > 0) {
    parts.push(`${months} month${parseInt(months) > 1 ? 's' : ''}`);
  }
  if (weeks && parseInt(weeks) > 0) {
    parts.push(`${weeks} week${parseInt(weeks) > 1 ? 's' : ''}`);
  }
  if (days && parseInt(days) > 0) {
    parts.push(`${days} day${parseInt(days) > 1 ? 's' : ''}`);
  }
  
  return parts.join(' ') || period;
}; 