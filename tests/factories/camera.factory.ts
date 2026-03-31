export function makeMockCamera(overrides: Partial<{
  scrollX: number;
  scrollY: number;
  zoom: number;
}> = {}) {
  return {
    scrollX: overrides.scrollX ?? 0,
    scrollY: overrides.scrollY ?? 0,
    zoom: overrides.zoom ?? 1,
  };
}
