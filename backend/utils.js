// 14 -> "1 year 2 months", 8 -> "8 months"
function ageLabel(months) {
  if (months == null) return null;
  if (months < 12) return `${months} month${months === 1 ? '' : 's'}`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  let label = `${y} year${y === 1 ? '' : 's'}`;
  if (m) label += ` ${m} month${m === 1 ? '' : 's'}`;
  return label;
}

// Age groups used by the adoption feed filter (in months)
const AGE_GROUPS = {
  kitten: [0, 11],
  young: [12, 35],
  adult: [36, 59],
  senior: [60, 1200],
};

function ageGroup(months) {
  if (months == null) return null;
  return Object.keys(AGE_GROUPS).find((g) => months >= AGE_GROUPS[g][0] && months <= AGE_GROUPS[g][1]) || null;
}

module.exports = { ageLabel, ageGroup, AGE_GROUPS };