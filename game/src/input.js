// Gobble Dash — keyboard and mouse input.
// One clear job: turn keys and clicks into game intents, nothing else.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let clickQueued = false;
  let clickX = 0;
  let clickY = 0;

  function keyName(event) {
    if (event.code === 'Space') return 'jump';
    if (event.code === 'ArrowUp' || event.code === 'KeyW') return 'jump';
    if (event.code === 'ArrowDown' || event.code === 'KeyS') return 'duck';
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') return 'left';
    if (event.code === 'ArrowRight' || event.code === 'KeyD') return 'right';
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') return 'dash';
    if (event.code === 'Enter') return 'confirm';
    if (event.code === 'KeyM') return 'mute';
    if (event.code === 'KeyP') return 'pause';
    return null;
  }

  window.addEventListener('keydown', (event) => {
    const name = keyName(event);
    if (!name) return;
    if (['jump', 'duck', 'left', 'right', 'dash'].includes(name)) event.preventDefault();
    if (!event.repeat) pressed.add(name);
    keys.add(name);
  });
  window.addEventListener('keyup', (event) => {
    const name = keyName(event);
    if (name) keys.delete(name);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    clickX = (event.clientX - rect.left) * (canvas.width / rect.width);
    clickY = (event.clientY - rect.top) * (canvas.height / rect.height);
    clickQueued = true;
  });

  return {
    held(name) {
      return keys.has(name);
    },
    // True once per physical press; callers drain it each frame.
    wasPressed(name) {
      if (pressed.has(name)) {
        pressed.delete(name);
        return true;
      }
      return false;
    },
    takeClick() {
      if (!clickQueued) return null;
      clickQueued = false;
      return { x: clickX, y: clickY };
    },
    endFrame() {
      pressed.clear();
    },
  };
}
