// Optional WebAssembly implementation of PaperRenderer. No system library,
// threads or GPU required. JS owns the arena and validates buffer sizes.
typedef unsigned char u8;
typedef unsigned int u32;
// The projected vertex arena holds at most 65536 points.
typedef unsigned short Index;
typedef struct {
  float x, y, z;
} Vec;
typedef struct {
  float u, v;
} UV;
typedef struct {
  double x, y, z, u, v;
} Vertex;
typedef struct {
  int w, h;
  const u8 *rgba;
} Sheet;
typedef struct {
  float *depth;
  u32 *pigment;
  u8 *image;
  int w, h;
} Frame;

#define EXPORT(name) __attribute__((export_name(#name)))
#define NEAR 0.042
#define PI 3.141592653589793
#define abs(x) __builtin_fabs(x)
#define floor(x) __builtin_floor(x)
#define ceil(x) __builtin_ceil(x)
#define sqrt(x) __builtin_sqrt(x)
static inline double min(double a, double b) { return a < b ? a : b; }
static inline double max(double a, double b) { return a > b ? a : b; }
static inline double clamp(double x) { return min(1, max(0, x)); }
static inline double smooth(double x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
static inline double mix(double a, double b, double t) { return a + (b - a) * t; }
static inline int byte(double v) { return v <= 0 ? 0 : v >= 255 ? 255 : (int)(v + 0.5); }

static Frame frame;
static Sheet sheets[4];
static double mat[13][16];
static double params[64];
static int flags;
enum { SHADOW = 1, ACTOR = 2, SPIRIT = 4 };

EXPORT(matrices) double *matrices(void) { return &mat[0][0]; }
EXPORT(parameters) double *parameters(void) { return params; }
EXPORT(texture) void texture(int id, int w, int h, const u8 *pixels) { sheets[id] = (Sheet){w, h, pixels}; }
EXPORT(screen) void screen(int w, int h, float *depth, u32 *pigment, u8 *image) {
  frame = (Frame){depth, pigment, image, w, h};
}

// A scan line covers [left, right) at pixel centres. Keep the division
// by eye distance until after the depth test and step u/z, v/z and 1/z.
static void face(const u8 *t, double x0, double y0, double z0, double u0, double v0, double x1, double y1,
                 double z1, double u1, double v1, double x2, double y2, double z2, double u2, double v2) {
  int w = frame.w, h = frame.h;
  double bottom = max(y0, max(y1, y2)), top = min(y0, min(y1, y2));
  if (bottom < .5 || top > h - .5)
    return;
  int yMin = max(0, ceil(top - .5)), yMax = min(h, ceil(bottom - .5));
  if (yMin >= yMax)
    return;
  double x10 = x1 - x0, y10 = y1 - y0, x20 = x2 - x0, y20 = y2 - y0;
  double area = x10 * y20 - x20 * y10;
  if (abs(area) < .0001)
    return;
  int water = !t[3], shadow = flags & SHADOW, letters = u0 > 1.9;
  int lantern = u0 < .125 && v0 > .75 && v0 < .875;
  int screen = u0 < .125 && v0 > .25 && v0 < .5;
  u32 tag = (water ? 1 : lantern ? 2 : screen ? 3 : flags & SPIRIT ? 4 : 0) << 24;
  if (letters) {
    u0 -= 2;
    u1 -= 2;
    u2 -= 2;
  } else if (area < 0 && !(flags & ACTOR) && u0 > .5 && u0 < 1 && v0 > .5 && v0 < .75) {
    double span = (floor(u0 * 16) * 2 + 1) / 16;
    u0 = span - u0;
    u1 = span - u1;
    u2 = span - u2;
  }
  const Sheet *sheet = sheets + 2 * letters;
  double texArea = abs(((u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0)) * sheet->w * sheet->h);
  if (texArea > abs(area) * 6)
    sheet++;
  int tw = sheet->w, th = sheet->h;
  double q0 = 1 / z0, q1 = 1 / z1, q2 = 1 / z2;
  double du0 = u0 * tw * q0, dv0 = v0 * th * q0;
  double du1 = u1 * tw * q1 - du0, du2 = u2 * tw * q2 - du0, dv1 = v1 * th * q1 - dv0,
         dv2 = v2 * th * q2 - dv0;
  double ax = y20 / area, ay = -x20 / area, bx = -y10 / area, by = x10 / area;
  double dx = ax * (q1 - q0) + bx * (q2 - q0), dy = ay * (q1 - q0) + by * (q2 - q0);
  double ux = ax * du1 + bx * du2, uy = ay * du1 + by * du2;
  double vx = ax * dv1 + bx * dv2, vy = ay * dv1 + by * dv2;
  double m1 = x10 / y10, m2 = x20 / y20, m3 = (x2 - x1) / (y2 - y1);
  float *depth = frame.depth;
  u32 *image = frame.pigment;
  const u8 *rgba = sheet->rgba;
  double red = t[0] / 255., green = t[1] / 255., blue = t[2] / 255.;
  for (int y = yMin; y < yMax; y++) {
    double yy = y + .5, offset = yy - y0;
    int one = (yy >= y0) != (yy >= y1), two = (yy >= y0) != (yy >= y2);
    double a = one ? x0 + offset * m1 : x1 + (yy - y1) * m3;
    double c = two ? x0 + offset * m2 : x1 + (yy - y1) * m3;
    double left = max(0, ceil(min(a, c) - .5)), right = min(w, ceil(max(a, c) - .5));
    if (right <= left)
      continue;
    double start = left + .5 - x0;
    double q = q0 + dy * offset + dx * start;
    double u = du0 + uy * offset + ux * start, v = dv0 + vy * offset + vx * start;
    for (int k = y * w + (int)left, end = y * w + (int)right; k < end; k++, q += dx, u += ux, v += vx) {
      if (q < depth[k] || q <= 0)
        continue;
      if (water && !shadow) {
        depth[k] = q;
        image[k] = tag;
        continue;
      }
      double d = 1 / q;
      u32 col = (u32)(u * d), row = (u32)(v * d);
      if (col >= (u32)tw || row >= (u32)th)
        continue;
      const u8 *px = rgba + 4 * (row * tw + col);
      if (shadow) {
        if (!px[3]) continue;
        double opacity = px[3] * t[3] * .00001538;
        u32 old = image[k];
        int r = mix((old >> 16) & 255, t[0], opacity);
        int g = mix((old >> 8) & 255, t[1], opacity);
        int b = mix(old & 255, t[2], opacity);
        image[k] = (old & 0xff000000) | (r << 16) | (g << 8) | b;
      } else if (px[3] > 111) {
        depth[k] = q;
        image[k] = tag | ((u32)(red * px[0]) << 16) | ((u32)(green * px[1]) << 8) | (u32)(blue * px[2]);
      }
    }
  }
}

static void clip(const Vec *p, const UV *uv, const Index *idx, const u8 *t) {
  Vertex polygon[4];
  int count = 0;
  double w = frame.w * .5, h = frame.h * .5;
  u32 a = idx[2];
  for (int j = 0; j < 3; j++) {
    u32 b = idx[j];
    double da = p[a].z, db = p[b].z;
    int inA = da > NEAR, inB = db > NEAR;
    if (inA != inB) {
      double s = (NEAR - da) / (db - da);
      polygon[count++] =
          (Vertex){w + mix((p[a].x - w) * (inA ? da : 1), (p[b].x - w) * (inB ? db : 1), s) / NEAR,
                   h + mix((p[a].y - h) * (inA ? da : 1), (p[b].y - h) * (inB ? db : 1), s) / NEAR, NEAR,
                   mix(uv[a].u, uv[b].u, s), mix(uv[a].v, uv[b].v, s)};
    }
    if (inB)
      polygon[count++] = (Vertex){p[b].x, p[b].y, db, uv[b].u, uv[b].v};
    a = b;
  }
#define V(i) polygon[i].x, polygon[i].y, polygon[i].z, polygon[i].u, polygon[i].v
  for (int j = 1; j + 1 < count; j++)
    face(t, V(0), V(j), V(j + 1));
#undef V
}

// Conservative visibility of static street blocks. The box can only be
// skipped if even its nearest corner lies behind every covered sample.
// Alpha cutouts leave holes in depth and therefore do not hide a block.
EXPORT(hidden)
int hidden(double x, double y, double z, double X, double Y, double Z) {
  const double *m = mat[0];
  double nearest = 1e6, lo = 2, hi = -2, top = 2, bottom = -2;
  for (int i = 0; i < 8; i++) {
    double a = i & 1 ? X : x, b = i & 2 ? Y : y, c = i & 4 ? Z : z;
    double d = a*m[3] + b*m[7] + c*m[11] + m[15];
    if (d <= NEAR) return 0;
    nearest = min(nearest, d);
    double u = (a*m[0] + b*m[4] + c*m[8] + m[12]) / d;
    double v = -(a*m[1] + b*m[5] + c*m[9] + m[13]) / d;
    lo = min(lo,u); hi = max(hi,u);
    top = min(top,v); bottom = max(bottom,v);
  }
  int l = max(0, floor((1+lo)*.5*frame.w)), r = min(frame.w,ceil((1+hi)*.5*frame.w));
  int t = max(0, floor((1+top)*.5*frame.h)), b = min(frame.h,ceil((1+bottom)*.5*frame.h));
  if ((r-l)*(b-t) > 4200) return 0;
  double q = 1.00001 / nearest;
  for (int j = t; j < b; j++) {
    const float *row = frame.depth + frame.w*j;
    for (int i = l; i < r; i++)
      if (row[i] <= q) return 0;
  }
  return 1;
}

EXPORT(draw)
void draw(const Vec *points, const UV *uv, const u8 *tint, const u8 *joints, const Index *indices, Vec *p,
          int begin, int end, int low, int high, int mode) {
  double w = frame.w * .5, h = frame.h * .5;
  flags = mode;
  for (int i = low; i <= high; i++) {
    const double *a = mat[(mode & ACTOR) ? joints[i] : 0];
    double x = points[i].x, y = points[i].y, z = points[i].z;
    double d = x * a[3] + y * a[7] + z * a[11] + a[15], k = d > NEAR ? 1 / d : 1;
    p[i] = (Vec){w * (1 + k * (x * a[0] + y * a[4] + z * a[8] + a[12])),
                 h * (1 - k * (x * a[1] + y * a[5] + z * a[9] + a[13])), d};
  }
  for (int j = begin; j < end; j += 3) {
    u32 a = indices[j], b = indices[j + 1], c = indices[j + 2];
    double da = p[a].z, db = p[b].z, dc = p[c].z;
    if (da <= NEAR || db <= NEAR || dc <= NEAR) {
      if (da > NEAR || db > NEAR || dc > NEAR)
        clip(p, uv, indices + j, tint + a * 4);
      continue;
    }
    double x = p[a].x, u = p[b].x, l = p[c].x;
    double left = min(x, min(u, l)), right = max(x, max(u, l));
    if (right < .5 || left > w * 2 - .5 || ceil(left - .5) == ceil(right - .5))
      continue;
    double y = p[a].y, s = p[b].y, t = p[c].y;
    double top = min(y, min(s, t)), bottom = max(y, max(s, t));
    if (bottom < .5 || top > h * 2 - .5 || ceil(top - .5) == ceil(bottom - .5))
      continue;
    if (abs((u - x) * (t - y) - (l - x) * (s - y)) < .055)
      continue;
    if (ceil(top - .5) + 1 == ceil(bottom - .5)) {
      // Thin roof strokes frequently straddle a pixel centre on each
      // axis without covering a single sample along their only scan line.
      double yy = ceil(top - .5) + .5;
      int one = (yy >= y) != (yy >= s), two = (yy >= y) != (yy >= t);
      double i = one ? x + (yy - y) * ((u - x) / (s - y)) : u + (yy - s) * ((l - u) / (t - s));
      double j = two ? x + (yy - y) * ((l - x) / (t - y)) : u + (yy - s) * ((l - u) / (t - s));
      if (ceil(i - .5) == ceil(j - .5))
        continue;
    }
    if (right - left <= 12 && bottom - top <= 12) {
      // Cheap rejection for small covered roof, lattice and fabric strokes.
      // Never discard if any covered centre may be in front of the ink.
      int sx = max(0, ceil(left - .5)), sy = max(0, ceil(top - .5));
      int ex = min(frame.w, ceil(right - .5)), ey = min(frame.h, ceil(bottom - .5));
      double nearest = min(da, min(db, dc));
      for (int row = sy; row < ey; row++) {
        float *nearby = frame.depth + row * frame.w;
        for (int col = sx; col < ex; col++)
          if (nearby[col] * nearest <= 1.00001) goto visible;
      }
      continue;
    }
  visible:
    face(tint + a * 4, x, y, da, uv[a].u, uv[a].v, u, s, db, uv[b].u, uv[b].v, l, t, dc, uv[c].u, uv[c].v);
  }
}

// Screen-space washes. The camera has yaw and pitch but no roll.
// Keep one value per channel so the hot path only does multiply-adds.
extern double atan2(double y, double x);
// An interpolated octant covers both the sky and the drying strokes.
// The last entry is duplicated for the diagonal. At 2048 intervals the
// maximum angular interpolation error is below 2e-8 radians.
#define STEPS 2048
static double angles[STEPS + 2];
static inline double bearing(double y, double x) {
  double a = abs(y), b = abs(x);
  if (a == 0) return atan2(y, x);
  double f = (a > b ? b / a : a / b) * STEPS;
  int i = (int)f;
  double angle = mix(angles[i], angles[i + 1], f - i);
  if (a > b) angle = PI * .5 - angle;
  if (x < 0) angle = PI - angle;
  return y < 0 ? -angle : angle;
}
static inline double mountain(const float *sky, int sw, int sh, double lat, double angle, double shift) {
  double u = (angle + shift + .99) / PI;
  int row = clamp(.932 - lat * 1.445) * (sh - 1);
  int col = (1 - abs(u - 2 * floor(u * .5) - 1)) * (sw - 1);
  double primary = sky[row * sw + col];
  if (angle <= .46 || angle >= 3.06)
    return primary;
  double v = (angle + shift - .19) / PI;
  int y = clamp(.895 - lat * 1.72) * (sh - 1);
  int x = (1 - abs(v - 2 * floor(v * .5) - 1)) * (sw - 1);
  return mix(primary, sky[y * sw + x],
             smooth((angle - .46) / .69) * (1 - smooth((angle - 2.31) / .75)) * .73);
}
static inline double square(double v) { return v * v; }
static inline double channel(double color, double tone, double fibre, double shade, double damp, double dusk,
                             double night, double sunTint, double sunAdd, double moonTint, double moonAdd) {
  double base = (mix(color, tone, shade) + fibre) * damp;
  return mix(mix(base, base * sunTint + sunAdd, dusk), mix(base, tone, .57) * moonTint + moonAdd, night);
}

// Depth, colour and the two neighbours that contribute an ink outline
// determine a dry pixel. Water and moving lights must never be frozen.
static inline __attribute__((always_inline))
void applyWash(const u8 *grain, const float *sky, int sw, int sh, const u8 *field, const u8 *age, int n,
               const float *lastDepth, const u32 *lastInk, int reuse, int clear) {
  if (!angles[STEPS]) {
    for (int i = 0; i <= STEPS; i++) angles[i] = atan2(i, STEPS);
    angles[STEPS + 1] = angles[STEPS];
  }
  const int w = frame.w, h = frame.h;
  const u32 *pigment = frame.pigment;
  const float *depth = frame.depth;
  u8 *data = frame.image;
  const double *m = params;
  double xStep = m[16], yStep = m[17], lensX = m[18], lensY = m[19];
  double dusk = m[20], night = m[21], rain = m[22], fog = m[23], motion = m[24], turn = m[25], intro = m[26],
         strength = m[27];
  if (clear) dusk = night = rain = fog = 0;
  double coast = m[28], longitude = m[29], mist = m[30], road = m[31], offset = m[32], cs = m[33], sn = m[34];
  double sx = m[35], sy = m[36], sz = m[37], time = m[38];
  int moving = m[39] != 0, light = m[43] != 0, drying = m[44] != 0;
  int lampChange = (m[45] != m[39]) || (moving && (m[40] != m[46] || m[41] != m[47] || m[42] != m[48]));
  double oldLampZ = m[49], newLampZ = m[50];
  double eyeX = m[12], eyeY = m[13], eyeZ = m[14];
  double hazeR = mix(mix(mix(249, 194, rain * .87 + fog * .52), 248, dusk * .91), 55 + fog * 21, night);
  double hazeG = mix(mix(mix(245, 205, rain * .87 + fog * .52), 184, dusk * .91), 76 + fog * 23, night);
  double hazeB = mix(mix(mix(232, 202, rain * .87 + fog * .52), 139, dusk * .91), 108 + fog * 24, night);
  double density = .023 * mist + .017 * rain + .048 * fog, energy = .59 * dusk + night + .22 * rain;
  double humidity = 1 - .53 * rain - .83 * fog, damp = 1 - .105 * rain - .055 * fog;
  double horizon = (m[9] / m[5] - lensY) / yStep;
  double shift = longitude - .37 * eyeX / 40;
  for (int y = 0, k = 0; y < h; y++) {
    double t = lensY + y * yStep;
    double xx = t * m[4] - m[8], rz0 = t * m[6] - m[10], ry = t * m[5] - m[9];
    double dimY = square(y - h * .5) / (h * h);
    int freshAt = -1;
    double fresh = 0;
    for (int x = 0; x < w; x++, k++) {
      u32 ink = pigment[k], tag = ink >> 24;
      double q = depth[k];
      int side = x ? k - 1 : k, up = y ? k - w : k;
      // Drying affects the view beyond eight units, never the foreground.
      if (reuse && tag != 1 &&
          (!m[51] || (q > 0 && square(8 * q) >= 1 + t * t + square(lensX + x * xStep))) &&
          ink == lastInk[k] && q == lastDepth[k] && pigment[side] == lastInk[side] &&
          pigment[up] == lastInk[up] && depth[side] == lastDepth[side] && depth[up] == lastDepth[up]) {
        // A lamp's reach is less than 2.8 world units. Repaint both its
        // old and its new pool of light when the lamplighter walks.
        if (!lampChange || !q)
          continue;
        double z = 1 / q;
        if (abs(z - oldLampZ) > 2.8 && abs(z - newLampZ) > 2.8)
          continue;
        double X = eyeX + ((lensX + x * xStep) * m[0] + xx) * z;
        double Z = eyeZ + ((lensX + x * xStep) * m[2] + rz0) * z;
        if ((!moving || square(X - m[40]) + square(Z - m[42]) > 7.82) &&
            (!m[45] || square(X - m[46]) + square(Z - m[48]) > 7.82))
          continue;
      }
      double f = lensX + x * xStep, rx = f * m[0] + xx, rz = f * m[2] + rz0;
      double norm = sqrt(1 + t * t + f * f);
      int noise = ((y * 1024 + x) & 1048575) * 4;
      double rough = (grain[noise + 1] - 128) / 255., pulp = (grain[noise] - 128) / 255.;
      double mark = grain[noise + 3] - 128;
      double d = q ? 1 / q : 0, dist = q ? norm * d : 105;
      double r, g, b;
      if (!q) {
        double lat = ry <= 0 ? 0 : bearing(ry, sqrt(max(0, 1 + t * t + f * f - ry * ry)));
        double high = smooth((lat - .04) * 1.45), shade = 0;
        if (lat < .61) {
          if (road < 1)
            shade = mountain(sky, sw, sh, lat, bearing(rx, -rz), shift);
          if (road > 0)
            shade =
                mix(shade, mountain(sky, sw, sh, lat, bearing(rx * cs - rz * sn, -rz * cs - rx * sn), offset),
                    road);
          shade *= smooth((lat + .01) / .14) * (1 - smooth((lat - .51) * 10)) *
                   (1 - .82 * coast * smooth((-rz / norm - .07) / .57));
        }
        r = mix(mix(249, 255 - 36 * high, dusk), 69 - 57 * high, night) - shade * (259 - 154 * night);
        g = mix(mix(245, 211 - 93 * high, dusk), 95 - 74 * high, night) - shade * (250 - 115 * night);
        b = mix(mix(232, 158 - 63 * high, dusk), 125 - 80 * high, night) -
            shade * (238 - 99 * night - 78 * dusk);
        double disc = 1 - (sx * rx + sy * ry + sz * rz) / norm;
        if (disc < .06) {
          double halo = .002 / (disc + .002);
          double circle =
              (disc < .001 + .00055 * dusk + rough * .00011) * humidity * (1 - smooth(shade * 5.9));
          r = mix(r + halo * 83 * (dusk + night), 206 + 49 * (dusk + night), circle);
          g = mix(g + halo * (36 * dusk + 52 * night), 72 + 172 * (dusk + night), circle);
          b = mix(b + halo * 96 * night, 48 + 138 * dusk + 160 * night, circle);
        }
        r = mix(hazeR, r, humidity);
        g = mix(hazeG, g, humidity);
        b = mix(hazeB, b, humidity);
      } else {
        double X = eyeX + rx * d, Y = eyeY + ry * d, Z = eyeZ + rz * d;
        if (tag == 1) {
          double wave =
              grain[(((int)(Z * 68 + time * 7) & 1023) * 1024 + ((int)(X * 32) & 1023)) * 4 + 3] - 128;
          int row = floor(horizon * 2 - y + wave * .193 + .5), other = row * w + x;
          int reflection = row >= 0 && row < y && depth[other] && (pigment[other] >> 24) != 1;
          double amt = .77 - .38 * abs(ry / norm);
          r = (mix(106, reflection ? data[other * 4] : hazeR, amt) + wave * .38) * (1 - .63 * night);
          g = (mix(132, reflection ? data[other * 4 + 1] : hazeG, amt) + wave * .42) *
              (1 - .54 * night - .22 * dusk);
          b = (mix(129, reflection ? data[other * 4 + 2] : hazeB, amt) + wave * .43) *
              (1 - .42 * night - .3 * dusk);
          if (!clear && night + .5 * dusk > .03) {
            double gloss = 0;
            for (int j = 52; j < 64; j += 4) {
              double u = m[j+2], v = m[j+3];
              if (u == 0 && v == 0) break;
              double dx = X - m[j], dz = Z - m[j+1];
              double shine = 1 - square(dx*v - dz*u + wave*.0032)*6.3 - square(dx*u + dz*v)*.188;
              if (shine > 0) gloss += shine*shine;
            }
            double spark = gloss * max(.06, min(1.26,.57+wave*.017)) * (night+.5*dusk);
            r += spark * 255;
            g += spark * 135;
            b += spark * 34;
          }
        } else {
          r = (ink >> 16) & 255;
          g = (ink >> 8) & 255;
          b = ink & 255;
          double tone = .3 * r + .56 * g + .14 * b;
          double shade = .68 * (1 - clamp((r - g - 40) * .0189)) * (1 - night - dusk);
          double pool = grain[4 * (((int)((X + Y * .381) * 246) & 1023) +
                                   ((int)((Z + Y * 1.03) * 246) & 1023) * 1024)] -
                        128;
          double fibre = pool * .304 + mark * .17;
          double a = .45 * shade + .55 * (rain + fog) * .36;
          if (clear) {
            r = mix(r, tone, a) + fibre;
            g = mix(g, tone, a) + fibre;
            b = mix(b, tone, a) + fibre;
          } else {
            r = channel(r, tone, fibre, a, damp, dusk, night, .93, 7, .258, 5);
            g = channel(g, tone, fibre, a, damp, dusk, night, .77, 9, .37, 9);
            b = channel(b, tone, fibre, a, damp, dusk, night, .64, 21, .52, 17);
          }
          if (energy > 0) {
            int ax = X * 3 + 320, az = Z * 3 + 564;
            double glow = (u32)ax < 640 && (u32)az < 976
                              ? field[ax + az * 640] / 255. * (1 - smooth((Y - 2.9) / 2.7))
                              : 0;
            if (moving)
              glow += .918 *
                      square(clamp(1 - (square(X - m[40]) + square(Y - m[41]) + square(Z - m[42])) * .128));
            if (light)
              glow += 1.27 * square(clamp(1 - (square(rx * d) + square(ry * d + .4) + square(rz * d)) / 21));
            glow *= energy * (48 + tone);
            r += glow * .67;
            g += glow * .34;
            b += glow * .114;
            if (tag == 2) {
              double lit = clamp(energy * 1.58);
              r = mix(r, 255, lit);
              g = mix(g, 130 + .6 * (tone - 160), lit);
              b = mix(b, 54, lit);
            } else if (tag == 3) {
              double lit = smooth((tone - 48) * .0103) * clamp(energy) * 183;
              r += lit;
              g += lit * .47;
              b += lit * .14;
            } else if (tag == 4) {
              r = mix(r, tone, .34);
              g = mix(g, tone, .28);
              b = mix(b, tone, .25);
            }
          }
          double line = max(0, (int)((pigment[side] >> 8) & 255) + (int)((pigment[up] >> 8) & 255) -
                                   2 * (int)((ink >> 8) & 255));
          double edge = .99 - min(.39, line * .0026 + max(0, q - min(depth[side], depth[up])) * 1.7);
          r *= edge;
          g *= edge;
          b *= edge;
        }
        double veil = clamp(1 - 1 / (1 + square(density * dist) * (1.1 + density * dist)) - .13 * pulp) * .97;
        r = mix(r, hazeR, veil);
        g = mix(g, hazeG, veil);
        b = mix(b, hazeB, veil);
      }
      if (drying && dist > 8) {
        int column = x & ~3;
        if (column != freshAt) {
          double left = lensX + column * xStep;
          double u = bearing(left * m[0] + xx, -(left * m[2] + rz0)) / (2 * PI) + .5;
          fresh = 1 - age[(int)min(n - 1, u * n)] / 255.;
          freshAt = column;
        }
        double brush = .98 - max(motion * (.56 + pulp * .59) + turn * .28, strength * 1.29 * fresh) + pulp +
                       rough * .31 - intro * (1.37 + .23 * rx / norm);
        double edge = smooth((brush + .41) / .418);
        double fill = smooth((brush - .02) / .56);
        double amount = smooth((dist - 8) / (q ? 19 : 34)) * (.905 - .165 * edge - .74 * fill);
        r = mix(r, hazeR, amount);
        g = mix(g, hazeG, amount);
        b = mix(b, hazeB, amount);
      }
      double grainValue = rough * 13 + pulp * 12 + mark * .084 + (grain[noise + 2] - 128) * .056;
      double dark = 1 - .114 * (dimY + square(x - w * .5) / (w * w));
      data[4 * k] = byte(r * dark + grainValue + 1);
      data[4 * k + 1] = byte(g * dark + grainValue);
      data[4 * k + 2] = byte(b * dark + grainValue - 2);
      data[4 * k + 3] = 255;
    }
  }
}

// Specialize the common dry daylight pass. Other times and weather
// share the same equations, including moving lamps and wet ink.
EXPORT(wash)
void wash(const u8 *grain, const float *sky, int sw, int sh, const u8 *field, const u8 *age, int n,
          const float *lastDepth, const u32 *lastInk, int reuse) {
  if (!(params[20] || params[21] || params[22] || params[23]))
    applyWash(grain, sky, sw, sh, field, age, n, lastDepth, lastInk, reuse, 1);
  else
    applyWash(grain, sky, sw, sh, field, age, n, lastDepth, lastInk, reuse, 0);
}
