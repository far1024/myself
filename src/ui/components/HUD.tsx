import { Avatar } from './Avatar';
import { SceneNav } from './SceneNav';

export function HUD() {
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <Avatar />
      <SceneNav />
    </div>
  );
}
