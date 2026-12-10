export function toMinutes(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

export function getDurationMinutes(startTime, endTime) {
  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  if (end > start) return end - start;
  return 1440 - start + end; // Midnight cross karne par
}

export function formatDuration(startTime, endTime) {
  const mins = getDurationMinutes(startTime, endTime);
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hrs} hrs` : `${hrs}h ${rem}m`;
}

export function crossesMidnight(startTime, endTime) {
  return toMinutes(endTime) <= toMinutes(startTime);
}

export function formatTime12h(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${suffix}`;
}

// Check karta hai ki kya 2 shifts ka time aapas mein takra raha hai
export function doShiftsOverlap(shiftA, shiftB) {
  const toIntervals = (s, e) => {
    const start = toMinutes(s);
    const end = toMinutes(e);
    if (end > start) return [[start, end]];
    return [
      [start, 1440],
      [0, end],
    ];
  };

  const intervalsA = toIntervals(shiftA.startTime, shiftA.endTime);
  const intervalsB = toIntervals(shiftB.startTime, shiftB.endTime);

  for (const [a1, b1] of intervalsA) {
    for (const [a2, b2] of intervalsB) {
      if (a1 < b2 && a2 < b1) return true;
    }
  }
  return false;
}