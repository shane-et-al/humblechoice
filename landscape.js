// Paint the masthead at pixel-art resolution, including the extra sky on wide displays.
(() => {
  const canvas = document.querySelector('#landscape');
  const ctx = canvas.getContext('2d');
  function paint() {
    const h = 104;
    const w = Math.round(h * canvas.clientWidth / canvas.clientHeight);
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w;
    canvas.height = h;
    let seed = 7;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const sun = Math.round(w / 2 + Math.min(w * (w < 390 ? .255 : .18), 130));
    const tower = Math.min(w - 21, sun + (w < 390 ? 64 : 95));
    function box(x, y, width, height, color) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
    }
    const sky = ctx.createLinearGradient(0, 0, 0, 81);
    sky.addColorStop(0, '#191832');
    sky.addColorStop(.41, '#4a315e');
    sky.addColorStop(.75, '#ca566e');
    sky.addColorStop(1, '#ff976e');
    box(0, 0, w, h, sky);
    const glow = ctx.createRadialGradient(sun, 59, 7, sun, 59, 146);
    glow.addColorStop(0, '#ff9552eb');
    glow.addColorStop(.4, '#fd5f5670');
    glow.addColorStop(1, '#ec476500');
    box(0, 0, w, h, glow);
    for (let i = 0; i < w / 3; i++) {
      const x = Math.floor(random() * w), y = Math.floor(random() * 53);
      box(x, y, 1, 1, random() < .6 ? '#fff3d38a' : '#ffbdcd52');
      if (random() < .074) {
        box(x, y - 1, 1, 3, '#ffe6d4b8');
        box(x - 1, y, 3, 1, '#fff4daa8');
      }
    }
    // Sunset bands and horizontal wisps.
    const sunlight = ctx.createLinearGradient(0, 21, 0, 78);
    sunlight.addColorStop(0, '#fff1a7');
    sunlight.addColorStop(.5, '#ffaf67');
    sunlight.addColorStop(1, '#ff656a');
    for (let y = -29; y <= 29; y++) {
      if ([1, 7, 8, 14, 15, 16, 22, 23, 24, 25].includes(y)) continue;
      const r = Math.round(Math.sqrt(29.3 ** 2 - y * y));
      box(sun - r, 51 + y, 2 * r, 1, sunlight);
    }
    for (let i = 0; i < 48; i++) {
      const x = sun + random() * 490 - 275;
      const y = 15 + random() * 45;
      if (Math.abs(x - sun) < 43) continue;
      const width = 7 + random() * 43;
      const tint = y > 40 ? '#ff947551' : '#d46c983b';
      box(x, y, width, 1, tint);
      box(x + width * .2, y - 1, width * .53, 1, tint);
      box(x + width * .35, y - 2, width * .22, 1, tint);
      box(x - 6, y + 2, width * .38, 1, tint);
    }
    // Each ridge is interpolated between a few peaks, then broken into crags.
    function ridge(points, shade, light, rough = 1) {
      const heights = [];
      let i = 0, offset = 0;
      for (let x = 0; x < w; x++) {
        const dx = x - sun;
        while (i < points.length - 2 && points[i + 1][0] < dx) i++;
        const [a, ay] = points[i], [b, by] = points[i + 1];
        offset = offset * .78 + (random() - .5) * 2 * rough;
        const y = Math.round(ay + (by - ay) * (dx - a) / (b - a) + offset);
        heights.push(y);
        box(x, y, 1, h - y, shade);
        if (light && (by - ay) * dx < 0) {
          const size = Math.max(0, Math.sin(x / 3) * 2 + Math.cos(x / 7) * 2 + random() * 3);
          box(x, y, 1, 1 + size, light);
        }
      }
      return heights;
    }
    ridge([[-4000,45],[-193,37],[-158,55],[-121,42],[-89,61],[-60,49],[-46,56],[-33,51],[-7,68],[24,58],[37,62],[60,50],[130,72],[4000,50]], '#884668','#b75871',1.4);
    ridge([[-4000,56],[-191,56],[-138,38],[-99,68],[-75,54],[-43,69],[-24,64],[-5,75],[14,72],[58,58],[124,37],[4000,67]], '#573562','#81406b',1.3);
    ridge([[-4000,51],[-174,50],[-135,67],[-99,57],[-52,74],[-34,72],[0,81],[75,61],[148,47],[4000,59]], '#372959','#583064');
    // Reflection in the valley.
    box(sun - 73, 78, 148, 26, '#653962');
    for (let i = 0; i < 175; i++) {
      const x = (random() - .5) * 115;
      box(sun + x, 78 + random() * 20, 2 + random() * 14, 1, Math.abs(x) < 15 ? '#ff806a95' : '#b458814d');
    }
    function pine(x, ground, size, color) {
      box(x, ground - size, 1, size + 2, color);
      for (let j = 2; j < size - 2; j++) {
        const spread = j * .22 * (1 - (j % 4) / 8);
        const l = Math.round(spread + random()), r = Math.round(spread + random());
        box(x - l, ground - size + j, l + r + 1, 1, color);
      }
    }
    const far = ridge([[-4000,59],[-216,57],[-168,76],[-136,69],[-67,82],[-15,91],[37,83],[116,67],[4000,66]], '#241e40');
    for (let x = 0; x < w; x += 2) pine(x, far[x] + 2, 2 + random() * Math.min(Math.abs(x - sun) / 7, 16), '#241e40');
    const ink = '#101121';
    const dt = tower - sun;
    const near = ridge([[-4000,66],[-189,68],[-136,80],[-112,78],[-72,94],[-27,99],[13,98],[dt-32,80],[dt-19,67],[dt+14,65],[dt+48,78],[dt+98,57],[4000,60]], ink, null, 1.45);
    for (let x = 1; x < w; x += 2 + Math.floor(random() * 4)) {
      const dist = Math.abs(x - tower);
      if (dist < 17) continue;
      const height = Math.min(56, 4 + Math.abs(x - sun) * .35, dist * .72);
      pine(x, near[x] + 3, 3 + random() * height, ink);
    }
    // Lookout cabin, antenna, balcony, and cross bracing.
    const t = tower;
    box(t - 8, 38, 17, 10, ink);
    box(t - 11, 36, 23, 2, ink);
    for (let j = 0; j < 5; j++) box(t - 9 + 2*j, 35-j, 19-4*j, 1, ink);
    box(t + 5, 19, 1, 16, ink);
    box(t + 3, 24, 5, 1, ink);
    box(t + 5, 18, 1, 1, '#ff785b');
    for (let j = -7; j <= 5; j+=4) box(t+j,39,3,4,j < 0 ? '#ffb76a' : '#b55055');
    box(t - 12, 48, 25, 2, ink);
    box(t - 12, 45, 25, 1, ink);
    for (let j = -12; j <= 12; j+=4) box(t+j,45,1,3,ink);
    for (let j=0; j<21; j++) {
      const leg = 6+Math.floor(j/7);
      box(t-leg,50+j,2,1,ink);
      box(t+leg-1,50+j,2,1,ink);
      box(t-6+j*.8,50+j,2,1,ink);
      box(t+5-j*.8,50+j,2,1,ink);
    }
    for (const [dx, y] of [[-45,30],[-36,35],[-54,37],[43,45]]) {
      box(sun+dx, y, 2,1, '#291b3f');
      box(sun+dx+2, y+1, 1,1, '#291b3f');
      box(sun+dx+3, y, 2,1, '#291b3f');
    }
  }
  new ResizeObserver(paint).observe(canvas);
  paint();
})();
