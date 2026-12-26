// World coordinates are metres. North is the negative Z direction.

export const river = {
  z: -36,
  half: 5,
  level: -1.08
};
const royalShelter=[[0,-19.8,2.1,2.5],[0,-82,10.7,2.9],[0,-97.8,5.43,2.026],
    [0,-111.5,5.413,2.037],[0,-138,9.58,5.78],[-37.05,-138,9.41,6.617]];
export const shelter=({x,z},roofs=royalShelter)=>{
  let cover=0;
  for(const [u,v,w,h] of roofs){
    cover=Math.max(cover,Math.min(1,w+.23-Math.abs(x-u),h+.19-Math.abs(z-v)));
  }
  return cover;
};
export const isWaterBlock = ([, back, , front]) =>
  back === river.z - river.half && front === river.z + river.half;
export const bridges = [
  {
    name: '징검다리',
    x: -17,
    half: 1.05,
    span: 5.4,
    rise: 0.07,
    kind: 'slab'
  },
  {
    name: '무지개다리',
    x: 0,
    half: 2.06,
    span: 5.84,
    rise: 1.04,
    kind: 'arch'
  },
  {
    name: '나무다리',
    x: 17,
    half: 1.41,
    span: 5.58,
    rise: 0.24,
    kind: 'timber'
  }
];
export const deck = (bridge, z) => {
  const t = Math.min(1, Math.abs(z) / bridge.span);
  return 0.024 + bridge.rise * (1 - t * t);
};

export function elevation({ x, z }) {
  const bridge = bridges.find((n) => Math.abs(x - n.x) < n.half + 0.1 && Math.abs(z - river.z) < n.span);
  return bridge ? deck(bridge, z - river.z) : 0;
}
export const market = {
  x: 0,
  z: 13.19,
  yaw: 0,
  pitch: 0.072
};
export const start = {
  x: -8.8,
  z: -27.78,
  yaw: 0.777,
  pitch: -0.006
};
export const places = [
  {
    name: '운종가',
    x: 0,
    z: 5,
    arrival: market
  },
  {
    name: '숭례문',
    x: 0,
    z: -20,
    arrival: {
      x: 0,
      z: -6.45,
      yaw: 0,
      pitch: 0.23
    }
  },
  {
    name: '서쪽 골목',
    x: -13.83,
    z: -2,
    arrival: {
      x: -13.98,
      z: 9.9,
      yaw: 0,
      pitch: 0.036
    }
  },
  {
    name: '동쪽 골목',
    x: 13.83,
    z: -2,
    arrival: {
      x: 13.62,
      z: -8.18,
      yaw: Math.PI,
      pitch: 0.036
    }
  },
  {
    name: '명월정',
    x: 0,
    z: 18.49,
    arrival: {
      x: 0,
      z: 9.95,
      yaw: Math.PI,
      pitch: 0.137
    }
  },
  {
    name: '버들냇가',
    x: -16.35,
    z: -32,
    arrival: start
  },
  {
    name: '무지개다리',
    x: 0,
    z: -36,
    arrival: {
      x: 0,
      z: -26.85,
      yaw: 0,
      pitch: 0.041
    }
  },
  {
    name: '나무다리',
    x: 17,
    z: -36,
    arrival: {
      x: 16.94,
      z: -44.21,
      yaw: Math.PI,
      pitch: -0.02
    }
  },
  {
    name: '대숲길',
    x: -17,
    z: -52.8,
    arrival: {
      x: -17,
      z: -43.85,
      yaw: 0,
      pitch: 0.06
    }
  },
  {
    name: '등불 골목',
    x: 0,
    z: -52.8,
    arrival: {
      x: 0,
      z: -43.57,
      yaw: 0,
      pitch: 0.129
    }
  },
  {
    name: '우물가',
    x: 17,
    z: -52.8,
    arrival: {
      x: 17.12,
      z: -45.15,
      yaw: 0.092,
      pitch: 0
    }
  }
];

export function area({ x, z }) {
  if (z < -43.3 && x < 11) return x < -11 ? '대숲길' : '등불 골목';
  if (z < -44.9) return '우물가';
  const bridge = bridges.find((n) => Math.abs(n.x - x) < n.half && Math.abs(z - river.z) < n.span + 3.46);
  if (bridge) return bridge.name;
  if (z < -27.08) return '버들냇가';
  if (z < -21.73) return '성문 밖';
  if (z < -6.25 && Math.abs(x) < 6.32) return '숭례문 앞';
  if (z > 13.64 && Math.abs(x) < 6.26) return '명월정';
  if (x > 9.41) return '동쪽 골목';
  if (x < -9.41) return '서쪽 골목';
  return '운종가';
}
