import { useEffect, useRef, useState } from 'react';

export default function BackgroundPattern() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let patternOffset = 0;
    let dots = [];

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      generateDots();
    };

    const generateDots = () => {
      dots = [];
      const spacing = 60;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;

      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows; row++) {
          const x = col * spacing + (row % 2) * (spacing / 2);
          const y = row * spacing * 0.866; // hexagonal packing
          const variation = Math.random() * 0.5 + 0.5;

          dots.push({
            x: x + (Math.random() - 0.5) * 8,
            y: y + (Math.random() - 0.5) * 8,
            baseX: x,
            baseY: y,
            radius: Math.random() * 1.5 + 0.5,
            alpha: Math.random() * 0.15 + 0.05,
            speed: Math.random() * 0.3 + 0.1,
            phase: Math.random() * Math.PI * 2,
            variation
          });
        }
      }
    };

    const draw = (timestamp) => {
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);

      // Draw subtle grid lines
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.12)';
      ctx.lineWidth = 1.2;
      const gridSize = 80;

      for (let x = -patternOffset; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      for (let y = -patternOffset; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw dots with subtle animation
      dots.forEach(dot => {
        if (!prefersReducedMotion) {
          const wave = Math.sin(timestamp * 0.0005 * dot.speed + dot.phase) * 3 * dot.variation;
          const waveX = Math.cos(timestamp * 0.0003 * dot.speed + dot.phase) * 2 * dot.variation;
          dot.x = dot.baseX + waveX;
          dot.y = dot.baseY + wave;
        }

        const gradient = ctx.createRadialGradient(dot.x, dot.y, 0, dot.x, dot.y, dot.radius * 4);
        gradient.addColorStop(0, `rgba(245, 158, 11, ${Math.min(0.5, dot.alpha * 2.8)})`);
        gradient.addColorStop(1, 'rgba(234, 88, 12, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.radius * 3.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw decorative accent circles (more visible)
      ctx.strokeStyle = 'rgba(234, 88, 12, 0.08)';
      ctx.lineWidth = 1;
      const accentSpacing = 240;
      for (let x = -patternOffset % accentSpacing; x < width; x += accentSpacing) {
        for (let y = -patternOffset % accentSpacing; y < height; y += accentSpacing) {
          const pulse = prefersReducedMotion ? 0 : Math.sin(timestamp * 0.0003 + x * 0.01 + y * 0.01) * 12 + 45;
          ctx.beginPath();
          ctx.arc(x, y, pulse, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      patternOffset += 0.02;
      animationRef.current = requestAnimationFrame(draw);
    };

    resize();
    animationRef.current = requestAnimationFrame(draw);

    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="bg-pattern"
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        width: '100%',
        height: '100%',
      }}
    />
  );
}