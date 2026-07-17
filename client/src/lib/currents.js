/** Normalize GET/PUT /api/current payloads into a currents array. */
export function normalizeCurrents(data) {
  if (Array.isArray(data?.currents)) return data.currents;
  if (data?.current) return [data.current];
  return [];
}
