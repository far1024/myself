interface CameraLike {
  scrollX: number;
  scrollY: number;
  zoom: number;
}

export function worldToScreen(
  worldX: number,
  worldY: number,
  camera: CameraLike
): { screenX: number; screenY: number } {
  const screenX = (worldX - camera.scrollX) * camera.zoom;
  const screenY = (worldY - camera.scrollY) * camera.zoom;
  return { screenX, screenY };
}
