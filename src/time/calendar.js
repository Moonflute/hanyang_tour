// Civil dates on the dial. A turn crosses directly from 1 BCE to 1 CE.
export const earliest = -300,
  latest = 1944;
export const validYear = (y) => Number.isInteger(y) && y !== 0 && y >= earliest && y <= latest;
export const tooth = (y) => (y < 0 ? y : y - 1);
export function advanceYear(y, delta) {
  const i = Math.max(earliest, Math.min(latest - 1, tooth(y) + delta));
  return i >= 0 ? i + 1 : i;
}
export const dateLabel = (y) => (y < 0 ? '기원전 ' : '') + Math.abs(y) + '년';

// First column is the historical cut, second is the architectural model.
// Do not interpolate sovereignty or drift to the nearest built scene.
const periods = [
  [-300, -300, '고조선'],
  [-194, -120, '위만조선'],
  [-108, 250, '한 군현과 여러 나라'],
  [-37, 250, '부여와 고구려'],
  [204, 250, '삼한과 여러 나라'],
  [314, 372, '삼국과 가야'],
  [427, 372, '고구려의 평양 천도'],
  [475, 476, '한성 함락과 웅진 천도'],
  [538, 476, '백제의 사비 천도'],
  [551, 552, '백제와 신라의 한강'],
  [553, 554, '신라의 한강 하류'],
  [562, 554, '삼국의 대립'],
  [660, 676, '백제 멸망과 부흥 운동'],
  [668, 676, '고구려 멸망 이후'],
  [670, 676, '나당전쟁'],
  [676, 676, '신라와 북방'],
  [698, 830, '신라와 발해'],
  [900, 915, '후삼국과 발해'],
  [911, 915, '태봉과 후백제'],
  [918, 930, '고려 건국과 후삼국'],
  [926, 930, '후삼국과 발해 유민'],
  [936, 1123, '고려'],
  [1231, 1123, '몽골 침입'],
  [1232, 1251, '강화로 옮긴 고려'],
  [1270, 1377, '개경 환도 이후'],
  [1356, 1377, '고려 말기'],
  [1392, 1446, '조선 건국'],
  [1405, 1446, '조선 전기'],
  [1500, 1590, '조선 중기'],
  [1592, 1600, '임진왜란'],
  [1597, 1600, '정유재란'],
  [1599, 1600, '전란 뒤의 조선'],
  [1627, 1600, '정묘호란'],
  [1628, 1600, '조선과 후금'],
  [1636, 1600, '병자호란'],
  [1638, 1796, '조선 후기'],
  [1789, 1796, '수원의 읍치 이전'],
  [1794, 1796, '수원 화성 축성'],
  [1796, 1796, '조선 후기'],
  [1865, 1796, '경복궁 중건'],
  [1867, 1867, '다시 선 경복궁'],
  [1876, 1867, '개항기'],
  [1883, 1887, '세 항구와 한양'],
  [1897, 1887, '대한제국'],
  [1899, 1900, '대한제국과 전차'],
  [1910, 1919, '일제강점기'],
  [1919, 1919, '3·1운동'],
  [1920, 1919, '일제강점기'],
  [1926, 1935, '일제강점기'],
  [1938, 1935, '전시 동원'],
  [1942, 1944, '강제 동원과 배급']
];
export function periodAt(y) {
  for (let i = periods.length - 1; i >= 0; i--) if (y >= periods[i][0]) return periods[i];
}

// Each group points to a record in register.js. The dates of multi-year
// entries are separate teeth. Broad ranges have an approximate guide mark.
const marks = [
  [-300],
  [-194],
  [-108, -107],
  [-82],
  [-37],
  [204],
  [244, 246],
  [313, 314],
  [342],
  [371],
  [396, 400],
  [404],
  [427, 433],
  [475],
  [494, 512],
  [532, 538],
  [551],
  [553],
  [554, 562],
  [586, 612, 645],
  [660, 663],
  [668, 670, 676],
  [698, 735],
  [794, 828],
  [889, 900, 901, 904, 905, 911],
  [918, 919],
  [926, 930],
  [935, 936],
  [993, 1010, 1018, 1019],
  [1107, 1109],
  [1123],
  [1231, 1232],
  [1258, 1269, 1271],
  [1270, 1273],
  [1290, 1356],
  [1359, 1361, 1362],
  [1377, 1388],
  [1392, 1394, 1399, 1405],
  [1433, 1449, 1459],
  [1446],
  [1592, 1593],
  [1597, 1598, 1600],
  [1627, 1636, 1637],
  [1678, 1712],
  [1789, 1794, 1795, 1796],
  [1860, 1861],
  [1865, 1866, 1867, 1871, 1873],
  [1876, 1880, 1883],
  [1887],
  [1894, 1895],
  [1897, 1899, 1900],
  [1904, 1905, 1907, 1909],
  [1910, 1915],
  [1919],
  [1920],
  [1925, 1926, 1927],
  [1931, 1932],
  [1937, 1938, 1939],
  [1942, 1943, 1944],
  [1945]
];
export const marksFor = (id) => marks[id - 1];
export const recordYears = new Map(
  marks.flatMap((group, i) => group.filter(validYear).map((y) => [y, i + 1]))
);
export function nearestRecord(y) {
  let near = earliest;
  for (const d of recordYears.keys())
    if (Math.abs(tooth(d) - tooth(y)) < Math.abs(tooth(near) - tooth(y))) near = d;
  return recordYears.get(near);
}

export function hanOwner(y) {
  if (y < 250 || y >= 900) return '';
  if (y < 314) return '마한의 백제국';
  if (y < 475) return '백제';
  if (y < 551) return '고구려';
  if (y < 553) return '백제';
  return '신라';
}
