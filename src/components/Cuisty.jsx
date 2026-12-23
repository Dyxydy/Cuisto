import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChefHat, X } from 'lucide-react';

const messages = [
  'Salut ! Moi, c’est Cuisty. On cuisine quelque chose de bon ?',
  'Une idée de recette te plaît ? Garde-la en favori pour la retrouver facilement.',
  'Psst… pense à jeter un œil aux recettes de saison du jour !',
];

const characterSize = { width: 84, height: 112 };

export default function Cuisty() {
  const companionRef = useRef(null);
  const dialogueRef = useRef(null);
  const pausedRef = useRef(false);
  const positionRef = useRef(null);
  const laneYRef = useRef(null);
  const fleeRef = useRef(null);
  const returnTargetRef = useRef(null);
  const hiddenRef = useRef(false);
  const restartMotionRef = useRef(null);
  const pendingDialogueRef = useRef(false);
  const motionResetRef = useRef(false);
  const [dialogueOpen, setDialogueOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [summonVisible, setSummonVisible] = useState(false);
  const [dialoguePosition, setDialoguePosition] = useState({ left: 16, top: 16 });
  const [dialogueSide, setDialogueSide] = useState('left');
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const companion = companionRef.current;
    if (!companion) return undefined;

    const chooseTarget = () => {
      const maxX = Math.max(12, window.innerWidth - characterSize.width - 12);
      return {
        x: 12 + Math.random() * Math.max(0, maxX - 12),
        y: laneYRef.current,
      };
    };

    laneYRef.current = Math.max(12, Math.min(window.innerHeight - characterSize.height - 12, window.innerHeight * 0.76));
    const initial = positionRef.current || {
      x: Math.max(12, window.innerWidth - characterSize.width - 24),
      y: laneYRef.current,
    };
    let x = initial.x;
    let y = initial.y;
    companion.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    let target = chooseTarget();
    let nextPause = performance.now();
    let lastFrame = 0;
    let frameId;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const animate = (now) => {
      if (motionResetRef.current && positionRef.current) {
        x = positionRef.current.x;
        y = positionRef.current.y;
        motionResetRef.current = false;
      }
      const delta = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
      lastFrame = now;
      const canMove = !pausedRef.current;
      let walking = false;

      y = laneYRef.current;
      if (fleeRef.current) {
        target = { ...fleeRef.current.target, y: laneYRef.current };
        const dx = target.x - x;
        const dy = target.y - y;
        const distance = Math.hypot(dx, dy);
        const step = Math.min(distance, 680 * delta);
        x += distance ? (dx / distance) * step : 0;
        y += distance ? (dy / distance) * step : 0;
        walking = true;
        companion.style.opacity = String(Math.min(1, distance / 105));
        if (distance <= 5) {
          hiddenRef.current = true;
          companion.style.opacity = '0';
          companion.dataset.walking = 'false';
          setHidden(true);
          setSummonVisible(true);
          return;
        }
      } else if (returnTargetRef.current) {
        target = { ...returnTargetRef.current, y: laneYRef.current };
        returnTargetRef.current.y = laneYRef.current;
        const dx = target.x - x;
        const dy = target.y - y;
        const distance = Math.hypot(dx, dy);
        const step = Math.min(distance, (reducedMotion ? 55 : 170) * delta);
        x += distance ? (dx / distance) * step : 0;
        y += distance ? (dy / distance) * step : 0;
        walking = distance > 2;
        if (distance <= 2) {
          returnTargetRef.current = null;
          nextPause = now + 800;
          if (pendingDialogueRef.current) {
            pendingDialogueRef.current = false;
            pausedRef.current = true;
            setDialogueOpen(true);
          }
        }
      } else if (canMove) {
        x = Math.max(12, Math.min(x, Math.max(12, window.innerWidth - characterSize.width - 12)));
        y = Math.max(12, Math.min(y, Math.max(12, window.innerHeight - characterSize.height - 12)));
        if (now >= nextPause) {
          target = chooseTarget();
          nextPause = now + 2800 + Math.random() * 4200;
        }
        const dx = target.x - x;
        const dy = target.y - y;
        const distance = Math.hypot(dx, dy);
        if (distance > 1) {
          const speed = reducedMotion ? 45 : 105;
          const step = Math.min(distance, speed * delta, distance * Math.min(1, delta * 2.4));
          x += (dx / distance) * step;
          y += (dy / distance) * step;
          walking = true;
          companion.style.setProperty('--walk-lean', `${Math.sign(dx) * 2.5}deg`);
        }
      }

      positionRef.current = { x, y };
      companion.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      companion.dataset.walking = String(walking);
      frameId = window.requestAnimationFrame(animate);
    };

    frameId = window.requestAnimationFrame(animate);
    restartMotionRef.current = () => {
      if (hiddenRef.current) return;
      frameId = window.requestAnimationFrame(animate);
    };
    const keepOnScreen = () => {
      const maxX = Math.max(12, window.innerWidth - characterSize.width - 12);
      laneYRef.current = Math.max(12, Math.min(window.innerHeight - characterSize.height - 12, window.innerHeight * 0.76));
      if (!positionRef.current) return;
      positionRef.current.x = Math.min(positionRef.current.x, maxX);
      positionRef.current.y = laneYRef.current;
    };
    window.addEventListener('resize', keepOnScreen);
    return () => {
      window.cancelAnimationFrame(frameId);
      restartMotionRef.current = null;
      window.removeEventListener('resize', keepOnScreen);
    };
  }, []);

  useEffect(() => {
    const followPointer = (event) => {
      const companion = companionRef.current;
      if (!companion) return;
      const bounds = companion.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (event.clientX - (bounds.left + bounds.width / 2)) / 90));
      const dy = Math.max(-1, Math.min(1, (event.clientY - (bounds.top + 30)) / 80));
      companion.style.setProperty('--look-x', `${dx * 2.4}px`);
      companion.style.setProperty('--look-y', `${dy * 1.8}px`);
    };
    window.addEventListener('pointermove', followPointer, { passive: true });
    return () => window.removeEventListener('pointermove', followPointer);
  }, []);

  useLayoutEffect(() => {
    if (!dialogueOpen || !dialogueRef.current || !companionRef.current) return;
    const character = companionRef.current.getBoundingClientRect();
    const bubble = dialogueRef.current.getBoundingClientRect();
    const gap = 14;
    const left = character.left + character.width / 2 > window.innerWidth / 2
      ? character.left - bubble.width - gap
      : character.right + gap;
    setDialogueSide(character.left + character.width / 2 > window.innerWidth / 2 ? 'left' : 'right');
    let top = character.top + 8;
    if (top + bubble.height > window.innerHeight - 12) top = character.top - bubble.height - gap;
    setDialoguePosition({
      left: Math.max(12, Math.min(left, window.innerWidth - bubble.width - 12)),
      top: Math.max(12, Math.min(top, window.innerHeight - bubble.height - 12)),
    });
  }, [dialogueOpen, messageIndex]);

  useEffect(() => {
    if (!dialogueOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        pausedRef.current = false;
        setDialogueOpen(false);
      }
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [dialogueOpen]);

  const closeDialogue = () => {
    pausedRef.current = false;
    setDialogueOpen(false);
  };

  const sendCuistyAway = () => {
    if (!positionRef.current || fleeRef.current) return;
    const { x, y } = positionRef.current;
    const distances = [
      { edge: 'left', distance: x, target: { x: -characterSize.width - 8, y } },
      { edge: 'right', distance: window.innerWidth - x, target: { x: window.innerWidth + 8, y } },
    ];
    distances.sort((a, b) => a.distance - b.distance);
    pausedRef.current = false;
    setDialogueOpen(false);
    fleeRef.current = distances[0];
  };

  const bringCuistyBack = () => {
    const edge = fleeRef.current?.edge || 'right';
    const maxX = Math.max(12, window.innerWidth - characterSize.width - 12);
    const landing = { x: 12 + Math.random() * (maxX - 12), y: laneYRef.current };
    const entrance = {
      left: { x: -characterSize.width, y: landing.y },
      right: { x: window.innerWidth, y: landing.y },
    }[edge];
    positionRef.current = entrance;
    motionResetRef.current = true;
    returnTargetRef.current = landing;
    fleeRef.current = null;
    hiddenRef.current = false;
    pausedRef.current = false;
    pendingDialogueRef.current = true;
    setHidden(false);
    setSummonVisible(false);
    setDialogueOpen(false);
    const companion = companionRef.current;
    if (companion) {
      companion.style.transform = `translate3d(${entrance.x}px, ${entrance.y}px, 0)`;
      companion.style.opacity = '1';
    }
    restartMotionRef.current?.();
  };

  return (
    <>
      {summonVisible && <button className="cuisty-summon" type="button" onClick={bringCuistyBack}><ChefHat size={16} aria-hidden="true" /> <span>Cuisty</span></button>}
      <aside className={`cuisty-companion${hidden ? ' is-hidden' : ''}`} ref={companionRef} aria-label="Cuisty, le compagnon de cuisine" aria-hidden={hidden}>
        <button
          className={`cuisty-character${dialogueOpen ? ' is-talking' : ''}`}
          type="button"
          aria-label="Faire partir Cuisty"
          onPointerEnter={() => { pausedRef.current = true; }}
          onPointerLeave={() => { pausedRef.current = dialogueOpen; }}
          onClick={sendCuistyAway}
        >
          <svg className="cuisty-toque" viewBox="0 0 90 72" role="img" aria-label="Toque de chef">
            <defs>
              <linearGradient id="cuisty-hat" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fffefa" />
                <stop offset=".68" stopColor="#f3e8d7" />
                <stop offset="1" stopColor="#d9c4a9" />
              </linearGradient>
              <linearGradient id="cuisty-band" x1="0" x2="1">
                <stop stopColor="#b94a24" />
                <stop offset=".5" stopColor="#ee8842" />
                <stop offset="1" stopColor="#c25026" />
              </linearGradient>
            </defs>
            <ellipse cx="45" cy="65" rx="33" ry="4" fill="#000" opacity=".12" />
            <path d="M14 48C8 47 5 42 7 36c1-5 5-8 11-9-2-9 5-16 14-15 4-9 17-11 24-2 9-3 19 3 18 13 7 1 11 7 9 14-1 6-5 10-12 11Z" fill="url(#cuisty-hat)" stroke="#d7c6b1" strokeWidth="1.5" />
            <path d="M11 44c19 5 48 5 68 0l-2 11c-20 6-45 6-64 0Z" fill="url(#cuisty-band)" stroke="#b94a24" strokeWidth="1" />
            <path d="M17 49c17 4 39 4 56 0" fill="none" stroke="#ffd0a1" strokeOpacity=".7" strokeWidth="1.2" />
            <g className="cuisty-eyes">
              <ellipse cx="33" cy="36" rx="3.5" ry="4.2" fill="#42291f" />
              <ellipse cx="57" cy="36" rx="3.5" ry="4.2" fill="#42291f" />
              <circle className="cuisty-pupil" cx="34" cy="35" r="1.4" fill="#fffaf0" />
              <circle className="cuisty-pupil" cx="58" cy="35" r="1.4" fill="#fffaf0" />
            </g>
            <circle cx="24" cy="42" r="2" fill="#df816b" opacity=".55" />
            <circle cx="66" cy="42" r="2" fill="#df816b" opacity=".55" />
            <path d="M41 42q4 4 8 0" fill="none" stroke="#704632" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M45 5v4" stroke="#fff" strokeOpacity=".75" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="cuisty-legs" aria-hidden="true"><i /><i /></span>
        </button>
      </aside>

      {dialogueOpen && (
        <section
          className="cuisty-dialogue"
          id="cuisty-dialogue"
          data-side={dialogueSide}
          ref={dialogueRef}
          style={{ left: dialoguePosition.left, top: dialoguePosition.top }}
          role="dialog"
          aria-modal="false"
          aria-labelledby="cuisty-dialogue-title"
          aria-describedby="cuisty-dialogue-message"
          aria-live="polite"
          aria-label="Message de Cuisty"
        >
          <button className="cuisty-dialogue-close" type="button" onClick={closeDialogue} aria-label="Fermer le message"><X size={15} /></button>
          <span className="cuisty-dialogue-name" id="cuisty-dialogue-title">Cuisty <span>COMPAGNON DE CUISINE</span></span>
          <p id="cuisty-dialogue-message">{messages[messageIndex]}</p>
          <button className="cuisty-dialogue-next" type="button" onClick={() => setMessageIndex((index) => (index + 1) % messages.length)}>Une autre astuce <span aria-hidden="true">↗</span></button>
        </section>
      )}
    </>
  );
}
