// Keep the generating cycle in order. A branch keeps its native element
// (the element of its 本氣), even when a reading discusses a possible 合化.
const elementGroups = [
  { name: '木', stems: '甲乙', branches: '寅卯' },
  { name: '火', stems: '丙丁', branches: '巳午' },
  { name: '土', stems: '戊己', branches: '辰戌丑未' },
  { name: '金', stems: '庚辛', branches: '申酉' },
  { name: '水', stems: '壬癸', branches: '亥子' }
];

export const elements = elementGroups.map(group => group.name).join('');
const byCharacter = new Map(elementGroups.flatMap(({ name, stems, branches }) =>
  [...stems, ...branches].map(character => [character, name])
));

export function element(character) {
  return byCharacter.get(character);
}

export function relativeTo(day, other) {
  const offset = (elements.indexOf(other) - elements.indexOf(day) + 5) % 5;
  return ['比劫', '食傷', '財星', '官殺', '印星'][offset];
}

// Use element names in the chart and the original stem names in the detailed reading.
export function elementLink(first, second, a = first, b = second) {
  switch (relativeTo(first, second)) {
    case '食傷': return a + '生' + b;
    case '財星': return a + '剋' + b;
    case '官殺': return b + '剋' + a;
    case '印星': return b + '生' + a;
    default: return null;
  }
}
