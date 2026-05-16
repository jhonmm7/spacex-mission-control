import React, { useEffect, useRef } from 'react';

export default function SpaceBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationId;
    let width, height;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // ── ESTRELLAS ──
    const STAR_COUNT = 320;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.8 + 0.2,
      alpha: Math.random(),
      dAlpha: (Math.random() * 0.008 + 0.002) * (Math.random() < 0.5 ? 1 : -1),
      color: ['#ffffff', '#ffe8c0', '#c0d8ff', '#ffc2e0'][Math.floor(Math.random() * 4)],
    }));

    // ── METEORITOS ──
    const METEOR_COUNT = 6;
    function makeMeteor() {
      const angle = Math.PI / 5 + Math.random() * 0.3;
      const speed = 6 + Math.random() * 10;
      return {
        x: Math.random() * window.innerWidth * 1.5 - window.innerWidth * 0.2,
        y: -80,
        len: 120 + Math.random() * 180,
        speed,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 0.9 + Math.random() * 0.1,
        width: 1.5 + Math.random() * 2,
        active: false,
        timer: Math.random() * 300,
      };
    }
    const meteors = Array.from({ length: METEOR_COUNT }, makeMeteor);

    // ── NEBULOSAS ──
    const nebulae = [
      { x: 0.15, y: 0.2,  r: 0.28, c1: 'rgba(194,24,91,0.13)',   c2: 'rgba(194,24,91,0)' },
      { x: 0.85, y: 0.75, r: 0.30, c1: 'rgba(80,0,160,0.12)',    c2: 'rgba(80,0,160,0)' },
      { x: 0.5,  y: 0.5,  r: 0.40, c1: 'rgba(10,20,80,0.18)',    c2: 'rgba(10,20,80,0)' },
      { x: 0.7,  y: 0.15, r: 0.22, c1: 'rgba(253,216,53,0.07)',  c2: 'rgba(253,216,53,0)' },
      { x: 0.2,  y: 0.8,  r: 0.25, c1: 'rgba(0,80,180,0.10)',    c2: 'rgba(0,80,180,0)' },
    ];

    // ── OBJETOS NO IDENTIFICADOS (OVNIS) ──
    function makeUFO() {
      const side = Math.random() < 0.5 ? -1 : 1;
      return {
        x: side === -1 ? -60 : window.innerWidth + 60,
        y: 60 + Math.random() * window.innerHeight * 0.6,
        vx: side * (0.3 + Math.random() * 0.5),
        vy: (Math.random() - 0.5) * 0.3,
        size: 14 + Math.random() * 12,
        alpha: 0.55 + Math.random() * 0.3,
        glowPhase: Math.random() * Math.PI * 2,
        glowSpeed: 0.02 + Math.random() * 0.02,
        active: true,
      };
    }
    const ufos = [makeUFO(), makeUFO()];
    ufos[1].x = window.innerWidth * 0.6;
    ufos[1].y = window.innerHeight * 0.3;

    // ── PLANETAS ──
    const planets = [
      { x: 0.88, y: 0.12, r: 38, color: '#1a0a2e', ring: true,  ringColor: 'rgba(194,24,91,0.4)'  },
      { x: 0.05, y: 0.88, r: 22, color: '#0a1a3e', ring: false, ringColor: ''                      },
    ];

    // ── PARTÍCULAS DE POLVO ──
    const DUST_COUNT = 60;
    const dust = Array.from({ length: DUST_COUNT }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 0.8 + 0.1,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      alpha: Math.random() * 0.4 + 0.05,
    }));

    function drawNebulae() {
      nebulae.forEach(n => {
        const gx = n.x * width, gy = n.y * height;
        const gr = n.r * Math.max(width, height);
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        grad.addColorStop(0, n.c1);
        grad.addColorStop(1, n.c2);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(gx, gy, gr, gr * 0.6, Math.PI / 6, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function drawStars() {
      stars.forEach(s => {
        s.alpha += s.dAlpha;
        if (s.alpha > 1) { s.alpha = 1; s.dAlpha *= -1; }
        if (s.alpha < 0) { s.alpha = 0; s.dAlpha *= -1; }
        // glow suave
        if (s.r > 1.2) {
          const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
          glow.addColorStop(0, s.color.replace(')', `,${s.alpha * 0.4})`).replace('rgb', 'rgba'));
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });
    }

    function drawMeteors() {
      meteors.forEach(m => {
        if (!m.active) {
          m.timer--;
          if (m.timer <= 0) {
            const fresh = makeMeteor();
            Object.assign(m, fresh);
            m.active = true;
            m.timer = 0;
          }
          return;
        }
        m.x += m.vx;
        m.y += m.vy;
        const tail = { x: m.x - Math.cos(Math.atan2(m.vy, m.vx)) * m.len, y: m.y - Math.sin(Math.atan2(m.vy, m.vx)) * m.len };
        const grad = ctx.createLinearGradient(tail.x, tail.y, m.x, m.y);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.5, `rgba(255,220,150,${m.alpha * 0.4})`);
        grad.addColorStop(1, `rgba(255,255,255,${m.alpha})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = m.width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(m.x, m.y);
        ctx.stroke();
        // cabeza brillante
        const headGlow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 6);
        headGlow.addColorStop(0, `rgba(255,255,220,${m.alpha})`);
        headGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = headGlow;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 6, 0, Math.PI * 2);
        ctx.fill();

        if (m.x > width + 200 || m.y > height + 200 || m.x < -200) {
          m.active = false;
          m.timer = 80 + Math.random() * 200;
        }
      });
    }

    function drawPlanets() {
      planets.forEach(p => {
        const px = p.x * width, py = p.y * height;
        // atmósfera
        const atm = ctx.createRadialGradient(px - p.r * 0.3, py - p.r * 0.3, p.r * 0.1, px, py, p.r * 1.5);
        atm.addColorStop(0, 'rgba(100,60,160,0.18)');
        atm.addColorStop(1, 'transparent');
        ctx.fillStyle = atm;
        ctx.beginPath();
        ctx.arc(px, py, p.r * 1.5, 0, Math.PI * 2);
        ctx.fill();
        // cuerpo
        const bodyGrad = ctx.createRadialGradient(px - p.r * 0.35, py - p.r * 0.35, p.r * 0.05, px, py, p.r);
        bodyGrad.addColorStop(0, '#2a1a4e');
        bodyGrad.addColorStop(0.5, p.color);
        bodyGrad.addColorStop(1, '#050510');
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
        // anillo
        if (p.ring) {
          ctx.save();
          ctx.translate(px, py);
          ctx.scale(1, 0.3);
          ctx.strokeStyle = p.ringColor;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 1.7, 0, Math.PI * 2);
          ctx.stroke();
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(253,216,53,0.15)';
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 2.1, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        // brillo
        const shine = ctx.createRadialGradient(px - p.r * 0.4, py - p.r * 0.4, 0, px - p.r * 0.2, py - p.r * 0.2, p.r * 0.6);
        shine.addColorStop(0, 'rgba(255,255,255,0.18)');
        shine.addColorStop(1, 'transparent');
        ctx.fillStyle = shine;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function drawUFO(u) {
      u.glowPhase += u.glowSpeed;
      const glow = 0.6 + Math.sin(u.glowPhase) * 0.4;
      const s = u.size;
      ctx.save();
      ctx.translate(u.x, u.y);
      ctx.globalAlpha = u.alpha;
      // cuerpo inferior (disco)
      const bodyGrad = ctx.createRadialGradient(0, 4, 0, 0, 4, s * 1.1);
      bodyGrad.addColorStop(0, 'rgba(180,220,255,0.9)');
      bodyGrad.addColorStop(0.5, 'rgba(80,140,220,0.7)');
      bodyGrad.addColorStop(1, 'rgba(20,60,160,0.2)');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(0, 4, s * 1.1, s * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      // cabina superior
      const cabinGrad = ctx.createRadialGradient(-s * 0.15, -s * 0.3, 0, 0, -s * 0.1, s * 0.6);
      cabinGrad.addColorStop(0, 'rgba(200,240,255,0.95)');
      cabinGrad.addColorStop(0.6, 'rgba(80,180,255,0.6)');
      cabinGrad.addColorStop(1, 'rgba(20,80,200,0.1)');
      ctx.fillStyle = cabinGrad;
      ctx.beginPath();
      ctx.ellipse(0, -s * 0.12, s * 0.55, s * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      // luces inferiores
      const lightColors = ['#ff4444', '#44ff88', '#4488ff', '#ffcc00', '#ff88ff'];
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const lx = Math.cos(angle) * s * 0.72;
        const ly = 5 + Math.sin(angle) * s * 0.2;
        const lightGlow = ctx.createRadialGradient(lx, ly, 0, lx, ly, s * 0.22);
        const lc = lightColors[i];
        lightGlow.addColorStop(0, lc);
        lightGlow.addColorStop(1, 'transparent');
        ctx.globalAlpha = u.alpha * glow * (0.7 + Math.sin(u.glowPhase + i) * 0.3);
        ctx.fillStyle = lightGlow;
        ctx.beginPath();
        ctx.arc(lx, ly, s * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      // haz inferior
      ctx.globalAlpha = u.alpha * glow * 0.12;
      const beam = ctx.createLinearGradient(0, 6, 0, s * 4);
      beam.addColorStop(0, 'rgba(150,220,255,0.8)');
      beam.addColorStop(1, 'transparent');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(-s * 0.5, 6);
      ctx.lineTo(s * 0.5, 6);
      ctx.lineTo(s * 1.2, s * 4);
      ctx.lineTo(-s * 1.2, s * 4);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();
      // mover
      u.x += u.vx;
      u.y += u.vy;
      if (u.x > width + 100 || u.x < -100) Object.assign(u, makeUFO());
    }

    function drawDust() {
      dust.forEach(d => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0) d.x = width;
        if (d.x > width) d.x = 0;
        if (d.y < 0) d.y = height;
        if (d.y > height) d.y = 0;
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = '#8899cc';
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });
    }

    function draw() {
      // fondo
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#02030a');
      bg.addColorStop(0.4, '#04060f');
      bg.addColorStop(1, '#060412');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      drawNebulae();
      drawDust();
      drawStars();
      drawPlanets();
      drawMeteors();
      ufos.forEach(drawUFO);

      animationId = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0, left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
        display: 'block',
      }}
    />
  );
}