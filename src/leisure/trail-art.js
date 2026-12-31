// Tiny brush studies for the walk picker. Only loaded on opening the
// booklet. No fonts, canvas backing stores or external image requests.
const rock = '#4c524c',
  jade = '#466054',
  plum = '#af5d51';
const pen = (d, fill, opacity = 1) => `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
const stroke = (d, colour, w = 1) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}"/>`;
const pebbles = (x, y, r, link, c) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${link}" fill="${c}"/>`;
function tree(x, y, k, snow = false) {
  return (
    `<g transform="translate(${x} ${y}) scale(${k})">` +
    pen('M-1 0 -2-14 0-24 -1-34 1-35 2-25 0-16 2-3 4 0', '#453e34') +
    [
      [-4, -34, 8],
      [5, -28, 7],
      [-8, -22, 9],
      [10, -17, 7]
    ]
      .map(
        ([a, b, r], i) =>
          stroke(`M0 ${b + 6}l${a} -5`, rock, 1.4) +
          `<g transform="translate(${a} ${b}) scale(${r / 8})">` +
          pen(
            'M-10 0 -8-2 -9-3 -5-3 -4-5 -3-4 1-6 3-5 6-5 5-3 8-3 7-2 11 0 6 1 2 0 -1 2 -6 1',
            i % 2 ? '#35493e' : jade
          ) +
          pen('M-9 0 -5 0 -4 1 4-1 7 0 10-1 7 2 5 1 0 3 -3 2 -6 3', rock, 0.62) +
          (snow ? pen('M-9-2 -4-6 -3-5 0-7 5-6 9-3 3-3 1-2 -2-3 -4-2', '#fffef9') : '') +
          '</g>'
      )
      .join('') +
    '</g>'
  );
}
function bluff(x, y, w, h, colour) {
  return (
    `<g transform="translate(${x} ${y}) scale(${w / 18} ${h / 50})">` +
    pen('M-17 0 -13-16 -10-21 -6-40 -5-39 -2-48 1-50 4-45 7-29 10-24 12-12 17-1', colour, 0.8) +
    pen(
      'M-17 1 -10-21 -7-22 -1-49 1-50 -1-33 -6-13 -6-19 -12-2 M-4-4 2-40 3-36 2-30 4-25 4-13 0-34',
      rock,
      0.68
    ) +
    stroke('M-2-38 -6-23M5-31 7-11M-6-16 -10-5', rock, 0.6) +
    '</g>'
  );
}
function peak(falls) {
  return (
    bluff(97, 59, 18, 53, '#93948b') +
    bluff(71, 69, 17, 53, '#858478') +
    bluff(48, 61, 16, 39, '#9a9786') +
    (falls
      ? pen('M93 22Q82 33 77 50L66 68H55Q64 62 70 46L78 33Z', '#9bb4b0') +
        pen('M94 20 82 35 71 58 62 65 51 66 66 59 75 41 80 33M84 34 75 55 69 61 72 55', '#fffefa') +
        pen('M31 64 54 61 74 65 105 65 79 68 49 66 30 69 14 67', '#72938c', 0.84)
      : pen('M34 69 50 54 55 50 48 42 46 41 55 37 51 41 60 48 60 52 49 67', '#fdf3d8') +
        stroke('M38 64 47 64 M42 60 51 60 M45 57 53 57 M50 54 56 54 M52 51 58 51 M51 48 56 48', '#635744')) +
    tree(104, 67, 0.68) +
    tree(35, 64, 0.59)
  );
}
function coast() {
  return (
    pen('M0 40 28 41 46 38 91 39 108 38 120 39V72H0Z', '#68948d', 0.57) +
    pen('M31 52 57 52 81 50 92 51 69 53 50 52M45 64 94 62 111 63 83 64M72 56 106 55 89 57 74 56', '#f7faf0') +
    pen('M2 38 20 27 29 29 34 35 46 37 43 46 41 43 27 53 32 48 27 46 19 55 13 63 1 66', rock) +
    tree(26, 34, 0.69) +
    pen('M63 47 90 46 87 50 69 51Z', '#493a30') +
    stroke('M77 48V20M78 24 90 47M66 48 75 26', rock) +
    pen('M69 25 76 23Q73 30 76 43L66 44Q65 38 69 25M78 24Q84 35 85 42L79 43Z', '#fff8dc') +
    stroke('M68 30 75 29M67 34 74 33 M67 40 75 39', '#8e7963', 0.72) +
    pen('M56 70 61 65 65 64 71 60 75 58 81 59 82 62 92 56 98 53 108 56 117 51 121 72Z', rock, 0.95)
  );
}
function grove() {
  return [16, 38, 53, 70, 96, 114]
    .map((x, i) => {
      let body = '';
      for (let j = 0; j < 5; j++) {
        const y = j * 16 + 2 * (i % 3);
        body += pen(`M0 ${y}h${i % 2 ? 3 : 4}l-.3 14.6H0Z`, jade, 0.9) + stroke(`M-.7 ${y}h5`, rock);
      }
      const leaf = 'M0 0Q14-11 22-7L10-5Z M0 0Q17-5 21 2L9 1Z M0 0Q11 1 14 13L8 8Z M0 0Q1 8-5 16L-3 5Z';
      return (
        `<g transform="translate(${x},-7) rotate(${i % 2 ? 13 : -8})" opacity="${[0.39, 0.87, 0.48, 0.9, 0.91, 0.64][i]}">` +
        body +
        `<g transform="translate(2 ${i % 2 ? 34 : 21}) scale(${i % 3 ? -1 : 1},1)">` +
        pen(leaf, jade) +
        '</g>' +
        `<g transform="translate(2 ${i % 2 ? 66 : 52}) scale(.75)">` +
        pen(leaf, '#283e32') +
        '</g></g>'
      );
    })
    .join('');
}
function flowers() {
  const branch = pen(
    'M117 67Q77 62 65 42L39 28 37 16 41 26 60 34 51 12 56 15 68 36 77 44 79 21 91 9 82 24 82 44 94 51 113 35 103 51 97 55 119 60Z',
    '#564337'
  );
  const bloom = Array.from({ length: 22 }, (_, i) => {
    const x = 62 + 34 * Math.sin(i * 0.91),
      y = 9 + ((i * 33) % 39) * 0.73;
    return (
      `<g transform="translate(${x} ${y}) rotate(${i * 7})">` +
      pebbles(0, 0, 10, 6, '#e9ac9a78') +
      pen(
        'M0-2C-6-8 4-10 1-2C8-8 9-1 3 0C10 6 3 8 1 2C-4 9-9 5-3 1C-10 0-6-6 0-2',
        i % 2 ? '#c6746a' : '#f5cdbf'
      ) +
      pebbles(0, 0, 1.23, 1.36, '#8b4933') +
      '</g>'
    );
  }).join('');
  return branch + bloom + pen('M33 45q-7-1-6 4q4 1 6-4M54 54q-7-1-6 4q4 1 6-4M36 63q4-5 7-1q-2 3-7 1', plum);
}
const plates = {};
export function sketch(kind) {
  if (!plates[kind]) {
    const winter = kind === 'snow';
    const motif =
      kind === 'bamboo'
        ? grove()
        : kind === 'blossom'
          ? flowers()
          : kind === 'coast'
            ? coast()
            : kind === 'crag' || kind === 'falls'
              ? peak(kind === 'falls')
              : bluff(70, 53, 22, 38, winter ? '#c5cacc' : '#8a9282') +
                pen('M0 68 26 57 58 50 76 52 100 47 116 54V72H0Z', winter ? '#fefdfa' : '#aca57b') +
                tree(43, 54, 0.68, winter) +
                tree(63, 61, 0.55, winter) +
                tree(94, 64, 1.25, winter) +
                tree(82, 67, 0.65, winter) +
                (winter ? pen('M0 72 16 65 24 66 47 61 69 67 91 62 112 65 117 72', '#e1e8eb') : '');
    plates[kind] =
      `<svg aria-hidden="true" viewBox="0 0 116 72" preserveAspectRatio="xMaxYMid slice">` +
      pebbles(58, 19, 8.3, 8.3, winter ? '#b6b9b6' : '#c15439') +
      pen(
        'M1 52 26 27 34 30 40 16 43 24 47 21 54 30 66 34 85 7 93 25 98 17 108 22 116 31 116 56 0 58',
        '#9baba3',
        0.45
      ) +
      pen('M4 35 Q41 29 67 36 T117 31V48 Q84 44 51 41T0 48', '#fff9ea', 0.53) +
      motif +
      '</svg>';
  }
  return plates[kind];
}
