import React, { useEffect, useRef } from 'react';

const NODE_COLORS = [
  'rgba(81, 187, 254, 0.85)',  // Maya Blue
  'rgba(202, 182, 205, 0.78)', // Thistle
  'rgba(230, 228, 159, 0.75)', // Vanilla Custard
  'rgba(139, 196, 163, 0.75)', // Granite tint
];

export default function CyberBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationId = null;
    let width = 0;
    let height = 0;
    let nodes = [];
    let pulses = [];
    const mouse = { x: -9999, y: -9999, active: false };

    const getConfig = () => {
      const isMobile = window.innerWidth <= 768;
      return {
        nodeCount: isMobile ? 26 : 56,
        maxDist: isMobile ? 120 : 160,
        mouseDist: 170,
        speed: isMobile ? 0.25 : 0.35,
      };
    };

    let cfg = getConfig();

    const initNodes = () => {
      nodes = Array.from({ length: cfg.nodeCount }, (_, idx) => {
        const radius = Math.random() * 1.8 + 1.4;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * cfg.speed * 2,
          vy: (Math.random() - 0.5) * cfg.speed * 2,
          r: radius,
          color: NODE_COLORS[idx % NODE_COLORS.length],
          phase: Math.random() * Math.PI * 2,
        };
      });
      pulses = [];
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const newCfg = getConfig();
      const countChanged = newCfg.nodeCount !== cfg.nodeCount;
      cfg = newCfg;
      if (nodes.length === 0 || countChanged) {
        initNodes();
      }
    };

    const spawnPulse = (a, b) => {
      if (pulses.length > 14) return;
      pulses.push({
        from: a,
        to: b,
        progress: 0,
        speed: 0.008 + Math.random() * 0.01,
        color: Math.random() > 0.35 ? '#51bbfe' : '#e6e49f',
      });
    };

    const drawFrame = (time) => {
      ctx.clearRect(0, 0, width, height);

      // Update nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReducedMotion) {
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < -10) n.x = width + 10;
          else if (n.x > width + 10) n.x = -10;
          if (n.y < -10) n.y = height + 10;
          else if (n.y > height + 10) n.y = -10;
        }
      }

      // Draw network edges between nearby nodes
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < cfg.maxDist) {
            const alpha = (1 - dist / cfg.maxDist) * 0.28;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(84, 106, 123, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            // Randomly send an intelligence signal pulse along this edge
            if (!prefersReducedMotion && Math.random() < 0.00055) {
              spawnPulse(a, b);
            }
          }
        }

        // Subtle interactive tether to mouse cursor on desktop
        if (mouse.active && !prefersReducedMotion) {
          const mdx = a.x - mouse.x;
          const mdy = a.y - mouse.y;
          const mdist = Math.hypot(mdx, mdy);
          if (mdist < cfg.mouseDist) {
            const alpha = (1 - mdist / cfg.mouseDist) * 0.45;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(81, 187, 254, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
        }
      }

      // Draw traveling data packets
      if (!prefersReducedMotion) {
        for (let i = pulses.length - 1; i >= 0; i--) {
          const p = pulses[i];
          p.progress += p.speed;
          if (p.progress >= 1) {
            pulses.splice(i, 1);
            continue;
          }
          const px = p.from.x + (p.to.x - p.from.x) * p.progress;
          const py = p.from.y + (p.to.y - p.from.y) * p.progress;

          const grad = ctx.createRadialGradient(px, py, 0, px, py, 7);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, 'rgba(81, 187, 254, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, 7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#f4f7f9';
          ctx.beginPath();
          ctx.arc(px, py, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw nodes with gentle breathing glow
      const t = (time || 0) * 0.0018;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pulse = prefersReducedMotion ? 1 : 0.85 + Math.sin(t + n.phase) * 0.25;

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 2.6 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = n.color.replace(/[\d.]+\)$/, '0.13)');
        ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * pulse, 0, Math.PI * 2);
        ctx.fillStyle = n.color;
        ctx.fill();
      }
    };

    const loop = (time) => {
      if (!document.hidden) {
        drawFrame(time);
      }
      animationId = window.requestAnimationFrame(loop);
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    resize();
    if (prefersReducedMotion) {
      drawFrame(0);
    } else {
      animationId = window.requestAnimationFrame(loop);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (animationId) window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div className="cyber-bg" aria-hidden="true">
      {/* Subtle animated cyber grid */}
      <div className="cyber-grid" />

      {/* Breathing ambient color orbs using Coolors palette */}
      <div className="cyber-orb cyber-orb-violet" />
      <div className="cyber-orb cyber-orb-blue" />
      <div className="cyber-orb cyber-orb-granite" />

      {/* Rotating threat-radar rings */}
      <div className="cyber-radar cyber-radar-tr">
        <div className="cyber-radar-ring ring-1" />
        <div className="cyber-radar-ring ring-2" />
        <div className="cyber-radar-sweep" />
      </div>

      {/* Periodic subtle security scanline */}
      <div className="cyber-scan-beam" />

      {/* Connected threat-intelligence node network */}
      <canvas ref={canvasRef} className="cyber-canvas" />
    </div>
  );
}
