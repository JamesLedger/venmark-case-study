export function riskOverall(l: number, s: number) {
  const raw = l * s;
  if (raw <= 2) return 1;
  if (raw <= 6) return 2;
  if (raw <= 12) return 3;
  if (raw <= 18) return 4;
  return 5;
}

export function riskColor(overall: number) {
  if (overall <= 2) return "text-green-700";
  if (overall <= 3) return "text-amber-600";
  return "text-red-600";
}

export function riskLabel(overall: number) {
  if (overall <= 2) return "L";
  if (overall <= 3) return "M";
  return "H";
}
