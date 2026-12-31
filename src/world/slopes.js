// Shared metric for both halves of a pass. u runs from 0 to 144 in the
// fixed direction of the road, independent of the currently loaded village.
const smooth = (t) => (t < 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const bank = (u) => Math.min(u, 144 - u);
const hills = {
  crag: '등성이',
  snow: '눈고개',
  pine: '솔숲길',
  falls: '계곡길',
  coast: '해안 벼랑',
  bamboo: '대숲길',
  blossom: '꽃고개',
  tea: '차밭 비탈'
};
export const upland = (e) => hills[e.kind];
export const forked = (e) => e.kind !== 'tea' && !!upland(e);
// The inward shore would be behind the neighbouring village gardens.
export const bankSide = (e) => (e.kind === 'coast' || e.index % 2 ? 1 : -1);
// Width at the overlook, length of the first bend, length of the
// descent, and side-to-side sweep. Both towns sample the same curve.
const routeShape = {
  crag: [6.64, 14.6, 12.8, 0.63],
  snow: [6.83, 15.5, 15.6, 0.41],
  pine: [6.12, 13.6, 14.8, 0.42],
  falls: [6.49, 13.6, 14, 0.58],
  coast: [7.04, 16, 15, 0.47],
  bamboo: [6.02, 12.8, 14, 0.57],
  blossom: [6.58, 15, 12.8, 0.44]
};
export function forkWidth(e, u) {
  if (!forked(e)) return 0;
  const a = bank(u);
  const [wide, ascent, descent, sweep] = routeShape[e.kind];
  const curve = Math.sin(a * 0.261 + e.index * 0.83) * sweep;
  return (wide + curve) * smooth((a - 15) / ascent) * smooth((54 - a) / descent);
}
export function extraHeight(e, u) {
  if (!forked(e)) return 0;
  const a = bank(u);
  const rise =
    e.kind === 'crag'
      ? 4.24
      : e.kind === 'falls'
        ? 2.82
        : e.kind === 'snow'
          ? 3.08
          : e.kind === 'coast'
            ? 2.84
            : 2.36;
  return rise * smooth((a - 18) / 14) * smooth((51 - a) / 14);
}
export function alongSlope(e, u, v) {
  if (!forked(e)) return 0;
  const split = forkWidth(e, u);
  return split ? extraHeight(e, u) * smooth((bankSide(e) * v - split * 0.28) / (split * 0.52)) : 0;
}
export function crest(e, u) {
  const a = bank(u);
  if (a <= 11) return 0;
  const f = smooth((a - 11) / 56);
  const rise = { crag: 13.7, snow: 10.8, pine: 6.6, tea: 4.37, bamboo: 4.6, blossom: 6.3 };
  const n = e.seed % 7;
  const ripple = Math.sin(u * 0.17 + n) * 0.42 + 0.176 * Math.cos(u * 0.262 + e.index);
  const folded = smooth((a - 13) / 14);
  if (!rise[e.kind]) {
    const up = e.kind === 'coast' ? 4.3 : 6.41;
    const flat = e.kind === 'coast' ? 0.395 : 0.628;
    return flat * smooth((a - 13) / 24) + (up + ripple) * smooth((a - 12) / 23) * smooth((62 - a) / 25);
  }
  return (rise[e.kind] + (e.index % 3) * 0.74) * f + folded * ripple;
}
export function meander(e, u) {
  const a = bank(u);
  if (a < 11) return 0;
  const side = bankSide(e);
  const n = e.index % 7;
  const w = smooth((a - 11) / 15);
  // Two sharper turns through the bamboo; a long sweep on the
  // headland. On stone, climb the shoulder then bend back at the cairn.
  const phase = u > 72 ? 0.83 : 0;
  const loop =
    e.kind === 'bamboo'
      ? (-2.84 + 1.44 * Math.sin(a * 0.296 + 0.61 + phase)) * side
      : e.kind === 'crag'
        ? (-3.09 + 1.42 * Math.cos(a * 0.247 + n * 0.4 + phase)) * side
        : e.kind === 'coast'
          ? (-3.05 + 1.55 * Math.cos((a - 35) * 0.153 + phase)) * side
          : e.kind === 'snow'
            ? (-3.29 + 1.21 * Math.sin(a * 0.127 + n + phase)) * side
            : forked(e)
              ? (-2.95 + 1.28 * Math.sin(0.163 * u + n) + 0.28 * Math.cos(0.3 * u + n)) * side
              : 2.22 * Math.sin(0.17 * u + n);
  const centre = e.kind === 'falls' || e.kind === 'coast' ? 0 : 3.57 * Math.sin(0.184 * u + n);
  const blend = smooth((a - 45) / 16.5);
  return w * ((1 - blend) * loop + blend * centre);
}
export function ridgeName(e) {
  return {
    crag: '돌계단 능선',
    snow: '전나무 눈길',
    pine: '솔향기 쉼터',
    falls: '물소리 벼랑길',
    coast: '바다 전망대',
    bamboo: '대숲 샛길',
    blossom: '산벚꽃 언덕'
  }[e.kind];
}
export function onSpur(e, u, lateral) {
  const split = forkWidth(e, u);
  return split > 1.64 && lateral * bankSide(e) > split * 0.56;
}
