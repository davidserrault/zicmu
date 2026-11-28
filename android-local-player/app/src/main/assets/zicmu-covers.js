/*
 * Zicmu Cover Generator
 * Browser: load zicmu-covers.js with a script element.
 * Node:    const { generateCover, createCoverGenerator } = require("./zicmu-covers.js");
 *
 * const nextCover = ZicmuCovers.createCoverGenerator();
 * const { svg, seed } = nextCover({ size: 1200 });
 * const sameCover = ZicmuCovers.generateCover({ seed, size: 1200 });
 * Save svg as a .svg file or use it in an <img> via a Blob URL.
 */

(function (root) {
  "use strict";

  const ink = "#191525";
  const ivory = "#FFFAF0";
  const yellow = "#FFED00";
  const pink = "#F66CAF";
  const turquoise = "#48D6CE";
  const palettes = [
    [yellow, pink, turquoise], [yellow, turquoise, pink],
    [pink, yellow, turquoise], [pink, turquoise, yellow],
    [turquoise, yellow, pink], [turquoise, pink, yellow],
  ];

  const shapes = {
    éclair: '<path d="M-9-48H22L5-15H43L-27 51L-13 8H-43Z"/>',
    triangle: '<path d="M-3-49L50 43H-50Z"/>',
    cercle: '<circle r="43"/>',
    arche: '<path d="M-49 24A49 49 0 0 1 49 24H25A25 25 0 0 0-25 24Z"/>',
    zigzag: '<path d="M-49 17L-24-12L-5 5L15-26L35-7L49-20L49 6L34 21L17 5L-2 34L-22 16L-38 35Z"/>',
    losange: '<path d="M-51-5L-9-45L51 5L9 45Z"/>',
  };
  const shapeNames = Object.keys(shapes);

  // A small seeded PRNG makes every cover reproducible from its identifier.
  function hash(seed) {
    let value = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      value = Math.imul(value ^ seed.charCodeAt(i), 16777619);
    }
    return value >>> 0;
  }

  function randomFrom(seed) {
    let state = hash(seed);
    return () => {
      state = (state + 0x6D2B79F5) | 0;
      let value = Math.imul(state ^ (state >>> 15), state | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function newSeed() {
    if (root.crypto?.getRandomValues) {
      return Array.from(root.crypto.getRandomValues(new Uint32Array(2)),
        value => value.toString(36).padStart(7, "0")).join("");
    }
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  const panel = (points, fill) =>
    `<polygon points="${points}" fill="${fill}" stroke="${ink}" stroke-width="9"/>`;
  const rect = (x, y, width, height, fill) =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"/>`;

  function mark(name, x, y, scale, angle, color, shadow = true) {
    const silhouette = shapes[name];
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
      ${shadow ? `<g transform="translate(4 4)" fill="${ink}" stroke="${ink}" stroke-width="2.2">${silhouette}</g>` : ""}
      <g fill="${color}" stroke="${ink}" stroke-width="2.2">${silhouette}</g>
    </g>`;
  }

  // Each recipe changes the whole arrangement, including which motifs bleed to the edge.
  const layouts = [
    {
      name: "Collision diagonale", anchors: [[465, 535], [545, 500], [420, 495]],
      draw: ({ a, b, c, grid, stripes, dashes, jitter }) =>
        rect(0, 0, 1000, 1000, grid) +
        panel(`-30,785 1030,${355 + jitter} 1030,1030 -30,1030`, b) +
        panel("1025,500 1025,1025 555,1025", stripes) +
        panel("-25,550 410,1025 -25,1025", dashes) +
        mark("triangle", 322, 490, 4.65, -8, c, false) +
        mark("cercle", 733, 210, 2.1, 0, a),
    },
    {
      name: "Portique", anchors: [[495, 520], [555, 465], [435, 450]],
      draw: ({ b, c, grid, dashes, jitter }) =>
        rect(0, 0, 1000, 1000, grid) +
        panel("650,180 1010,470 1010,920 460,920", dashes) +
        mark("triangle", 495, 570, 7.7, jitter / 8, c, false) +
        mark("arche", 421, 350, 5.5, -7, b, false),
    },
    {
      name: "Pistes obliques", anchors: [[490, 470], [535, 500], [440, 535]],
      draw: ({ b, c, stripes, jitter }) =>
        rect(0, 0, 1000, 1000, stripes) +
        panel(`-30,-30 1030,-30 1030,${245 + jitter} -30,545`, b) +
        panel("0,0 660,0 0,330", c) +
        panel("1000,1000 1000,670 815,1000", ivory),
    },
    {
      name: "Orbite", anchors: [[600, 595], [570, 555], [635, 500]],
      draw: ({ b, c, grid, dashes, jitter }) =>
        rect(0, 0, 1000, 1000, c) +
        `<circle cx="760" cy="680" r="${470 + jitter}" fill="${grid}" stroke="${ink}" stroke-width="10"/>` +
        `<circle cx="165" cy="218" r="148" fill="${dashes}" stroke="${ink}" stroke-width="10"/>` +
        panel("0,730 292,531 379,1000 0,1000", b) +
        mark("losange", 780, 195, 2.3, -18, b),
    },
    {
      name: "Mosaïque", anchors: [[405, 415], [460, 455], [495, 385]],
      draw: ({ b, c, grid, stripes, dashes, jitter }) =>
        rect(0, 0, 1000, 1000, ivory) +
        panel(`0,0 ${580 + jitter},0 ${580 + jitter},645 0,645`, grid) +
        panel(`${580 + jitter},0 1000,0 1000,645 ${580 + jitter},645`, c) +
        panel("0,645 340,645 340,1000 0,1000", b) +
        panel("340,645 738,645 738,1000 340,1000", stripes) +
        panel("738,645 1000,645 1000,1000 738,1000", dashes) +
        mark("cercle", 813, 275, 1.7, 0, ivory, false),
    },
    {
      name: "Grand arc", anchors: [[580, 435], [540, 475], [620, 475]],
      draw: ({ b, c, grid, stripes, dashes, jitter }) =>
        rect(0, 0, 1000, 1000, ink) +
        `<circle cx="95" cy="940" r="${645 + jitter}" fill="${b}"/>` +
        `<circle cx="95" cy="940" r="${458 + jitter}" fill="${stripes}" stroke="${ink}" stroke-width="11"/>` +
        panel("580,0 1000,0 1000,590", grid) +
        panel("1000,700 1000,1000 747,1000", dashes) +
        mark("losange", 218, 202, 2.15, 12, c, false),
    },
  ];

  function patternDefs(id, random) {
    const gridSize = 62 + Math.round(random() * 57);
    const stripeSize = 30 + Math.round(random() * 36);
    const angle = Math.round(25 + random() * 42) * (random() < 0.5 ? -1 : 1);
    const sprinkleAngle = Math.round(random() * 90);
    return `<defs>
      <pattern id="${id}-grid" width="${gridSize}" height="${gridSize}" patternUnits="userSpaceOnUse">
        <rect width="${gridSize}" height="${gridSize}" fill="${ivory}"/>
        <path d="M0 ${gridSize}V0H${gridSize}" fill="none" stroke="${ink}" stroke-width="5"/>
      </pattern>
      <pattern id="${id}-stripes" width="${stripeSize}" height="${stripeSize}" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})">
        <rect width="${stripeSize}" height="${stripeSize}" fill="${ivory}"/>
        <rect width="${Math.round(stripeSize * 0.48)}" height="${stripeSize}" fill="${ink}"/>
      </pattern>
      <pattern id="${id}-dashes" width="108" height="102" patternUnits="userSpaceOnUse" patternTransform="rotate(${sprinkleAngle})">
        <rect width="108" height="102" fill="${ivory}"/>
        <path d="M17 24l14-9M68 19l7 16M38 64l-5 13M77 77l14-8M2 94l10-5" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
      </pattern>
    </defs>`;
  }

  function generateCover({ seed = newSeed(), size = 1200 } = {}) {
    if (!Number.isInteger(size) || size < 64 || size > 4096) {
      throw new RangeError("size doit être un entier compris entre 64 et 4096.");
    }
    const key = String(seed);
    const random = randomFrom(key);
    const pickIndex = length => Math.floor(random() * length);
    const encoded = /^z([0-5])([0-5])([0-5])-[a-z0-9]+$/i.exec(key);
    const [layoutIndex, shapeIndex, paletteIndex] = encoded
      ? encoded.slice(1).map(Number)
      : [pickIndex(layouts.length), pickIndex(shapeNames.length), pickIndex(palettes.length)];
    const layout = layouts[layoutIndex];
    const shape = shapeNames[shapeIndex];
    const [a, b, c] = palettes[paletteIndex];
    const id = "zicmu-" + hash(key).toString(36);
    const defs = patternDefs(id, random);
    const pattern = name => `url(#${id}-${name})`;
    const [x, y] = layout.anchors[pickIndex(layout.anchors.length)];
    const jitter = Math.round(random() * 110 - 55);
    const angle = Math.round(random() * 54 - 27);
    const scale = 4.65 + random() * 1.3;
    const flip = random() < 0.5 ? ' transform="translate(1000 0) scale(-1 1)"' : "";
    const background = layout.draw({
      a, b, c, jitter, grid: pattern("grid"), stripes: pattern("stripes"), dashes: pattern("dashes"),
    });
    const support = shapeNames[(shapeIndex + 1 + pickIndex(shapeNames.length - 1)) % shapeNames.length];
    const accent = mark(support, x < 500 ? 794 : 226, y > 500 ? 295 : 740, 1.1 + random() * 0.7, -angle, b);
    const hero = mark(shape, x + jitter / 2, y - jitter / 3, scale, angle, a);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1000 1000" overflow="hidden">
  <title>Pochette Zicmu · ${layout.name} · ${shape}</title>
  ${defs}
  <g${flip}>${background}${accent}${hero}</g>
</svg>`;
    return { svg, seed: key, layout: layout.name, shape, colors: [a, b, c] };
  }

  // Draw from 216 distinct layout × shape × color assignments without replacement.
  function createCoverGenerator() {
    const deck = layouts.flatMap((_, layout) =>
      shapeNames.flatMap((_, shape) => palettes.map((_, palette) => [layout, shape, palette])));
    let available = [];
    let last = null;

    return function nextCover({ size = 1200 } = {}) {
      if (!available.length) available = deck.slice();
      const different = available.filter(choice => !last || choice.every((value, i) => value !== last[i]));
      const pool = different.length ? different : available;
      const choice = pool[Math.floor(Math.random() * pool.length)];
      const cover = generateCover({ size, seed: "z" + choice.join("") + "-" + newSeed() });
      available.splice(available.indexOf(choice), 1);
      last = choice;
      return cover;
    };
  }

  const api = { generateCover, createCoverGenerator };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ZicmuCovers = api;
})(globalThis);
