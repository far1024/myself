interface CameraLike {
  scrollX: number;
  scrollY: number;
  zoom: number;
  x: number;  // viewport left offset (0 for full-screen cameras)
  y: number;  // viewport top offset (0 for full-screen cameras)
}

export function worldToScreen(
  worldX: number,
  worldY: number,
  camera: CameraLike
): { screenX: number; screenY: number } {
  const screenX = camera.x + (worldX - camera.scrollX) * camera.zoom;
  const screenY = camera.y + (worldY - camera.scrollY) * camera.zoom;
  return { screenX, screenY };
}
