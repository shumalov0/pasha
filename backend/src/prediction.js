// prediction.js — açıq kassalar üçün 5 dəq sonra növbə proqnozu
// + store_occupancy üçün də qısa trend.

export function predictKassa(kassaId, history, horizonMin = 5) {
  const samples = history.filter((h) => h.kassaId === kassaId).slice(-30);
  if (samples.length < 5) {
    const last = samples[samples.length - 1]?.queue_count ?? 0;
    return { in_minutes: horizonMin, predicted_count: last, delta: 0 };
  }
  const values = samples.map((s) => s.queue_count);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const n = values.length;
  const meanX = (n - 1) / 2;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (i - meanX) * (values[i] - avg);
    den += (i - meanX) ** 2;
  }
  const slope = den === 0 ? 0 : num / den;
  const ahead = Math.min(150, horizonMin * 30);
  let p = avg + slope * ahead * 0.15;
  p = Math.max(0, Math.min(15, Math.round(p)));
  const last = values[values.length - 1];
  return { in_minutes: horizonMin, predicted_count: p, delta: p - last };
}

export function predictOccupancy(history, horizonMin = 5) {
  // store_occupancy hər tick-də hər kassa üçün eyni dəyəri yazır, ona görə
  // unikal ts-lər götürək
  const seen = new Set();
  const series = [];
  for (let i = history.length - 1; i >= 0 && series.length < 30; i--) {
    const h = history[i];
    if (seen.has(h.ts)) continue;
    seen.add(h.ts);
    series.unshift(h.store_occupancy ?? 0);
  }
  if (series.length < 5) {
    const last = series[series.length - 1] ?? 0;
    return { in_minutes: horizonMin, predicted: last, delta: 0 };
  }
  const avg = series.reduce((a, b) => a + b, 0) / series.length;
  const meanX = (series.length - 1) / 2;
  let num = 0;
  let den = 0;
  for (let i = 0; i < series.length; i++) {
    num += (i - meanX) * (series[i] - avg);
    den += (i - meanX) ** 2;
  }
  const slope = den === 0 ? 0 : num / den;
  const ahead = horizonMin * 30;
  let p = Math.max(0, Math.round(avg + slope * ahead * 0.2));
  return { in_minutes: horizonMin, predicted: p, delta: p - series[series.length - 1] };
}
