// Keep the generating cycle in order. A branch keeps its native element
// (the element of its 本氣), even when a reading discusses a possible 合化.
export const elementGroups = [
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
