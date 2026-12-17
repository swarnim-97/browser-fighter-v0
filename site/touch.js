'use strict';

// Track each contact separately so releasing one finger never cancels another
// finger or a physical key. Deliver attack edges once, not once per frame.
function createTouchControls(root) {
  const pad = root.querySelector('#pad');
  const buttons = [...root.querySelectorAll('[data-code]')];
  const contacts = new Map();
  const edges = new Set();
  const held = new Set();
  const game = root.closest('main');
  if (navigator.maxTouchPoints > 0 || matchMedia('(any-pointer: coarse)').matches) {
    game.classList.add('touch');
  }
  window.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') game.classList.add('touch');
  }, {capture: true, passive: true});

  // Reserve the center of a wide screen for the fighters' bodies, even
  // when a retreat takes them all the way to opposite sides of the ring.
  let stageWidth = 1;
  const measure = () => {
    const rightEdge = pad.getBoundingClientRect().right;
    const leftEdge = root.querySelector('#attacks').getBoundingClientRect().left;
    const margin = Math.max(rightEdge, innerWidth - leftEdge);
    stageWidth = root.hidden || innerHeight >= innerWidth || !rightEdge
      ? 1 : Math.max(.35, 1 - 2 * margin / innerWidth);
  };
  const observer = new ResizeObserver(measure);
  observer.observe(root);
  observer.observe(pad);

  function directions(event) {
    const rect = pad.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    const distance = Math.hypot(x, y);
    if (distance < .115 || distance > .81) return [];
    const keys = [];
    // Eight 45-degree sectors, including the gaps between the arrows.
    if (Math.abs(x) > distance * .3827) keys.push(x > 0 ? 'ArrowRight' : 'ArrowLeft');
    if (Math.abs(y) > distance * .3827) keys.push(y > 0 ? 'ArrowDown' : 'ArrowUp');
    return keys;
  }

  function update() {
    held.clear();
    for (const {keys} of contacts.values()) {
      for (const code of keys) held.add(code);
    }
    for (const button of buttons) {
      button.classList.toggle('down', held.has(button.dataset.code));
    }
  }

  root.addEventListener('pointerdown', event => {
    if (event.button !== 0 || root.hidden) return;
    const moving = pad.contains(event.target);
    const button = event.target.closest('[data-code]');
    if (!moving && !button) return;
    event.preventDefault();
    root.setPointerCapture(event.pointerId);
    const keys = moving ? directions(event) : [button.dataset.code];
    contacts.set(event.pointerId, {moving, keys});
    for (const key of keys) edges.add(key);
    update();
  });
  root.addEventListener('pointermove', event => {
    const contact = contacts.get(event.pointerId);
    if (!contact?.moving) return;
    contact.keys = directions(event);
    update();
  });
  function release(event) {
    const contact = contacts.get(event.pointerId);
    if (!contact) return;
    contacts.delete(event.pointerId);
    update();
    if (event.type !== 'pointerup') {
      for (const code of contact.keys) if (!held.has(code)) edges.delete(code);
    }
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    root.addEventListener(type, release);
  }
  root.addEventListener('contextmenu', event => event.preventDefault());

  function clear() {
    for (const id of contacts.keys()) {
      if (root.hasPointerCapture(id)) root.releasePointerCapture(id);
    }
    contacts.clear();
    edges.clear();
    update();
  }
  matchMedia('(orientation: portrait)').addEventListener('change', clear);

  return {
    clear,
    get stageWidth() { return stageWidth; },
    sample(sampled, pressed) {
      for (const key of held) sampled.add(key);
      // Preserve even a quick tap that began and ended between simulation ticks.
      for (const key of edges) {
        if (key.startsWith('Key')) pressed.add(key);
        else if (!contacts.size || ![...contacts.values()].some(c => c.moving)) sampled.add(key);
      }
      edges.clear();
    }
  };
}
