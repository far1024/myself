
export function Avatar() {
  return (
    <div style={{ position: 'absolute', top: 16, left: 16, zIndex: 20, pointerEvents: 'none' }}>
      <img
        src="/assets/ui/avatar.png"
        alt="Far10"
        width={64}
        height={64}
        className="hud-pixel-img"
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
}
