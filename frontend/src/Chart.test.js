import { fireEvent, render, screen, within } from '@testing-library/react';
import moment from '../../backend/node_modules/moment-timezone';
import { calculateBazi } from '../../backend/server';
import Chart from './Chart';
import { element, elements } from './fiveElements';
import { cycleAt } from './timing';

const local = stamp => moment.tz(stamp, 'Asia/Hong_Kong');
const result = calculateBazi(local('1993-04-16 12:00'), 'male', local('2026-06-22'));

test('all 60 pillars keep the stem element and the native element of the branch', () => {
  expect(elements).toBe('木火土金水');
  expect([...'甲乙丙丁戊己庚辛壬癸'].map(element).join('')).toBe('木木火火土土金金水水');
  expect([...'子丑寅卯辰巳午未申酉戌亥'].map(element).join('')).toBe('水土木木土火火土金金土水');
  const periods = result.liuNian.slice(0, 60);
  expect(new Set(periods.map(p => p.pillar)).size).toBe(60);
  for (const period of periods) {
    expect(element(period.pillar[1])).toBe(element(period.fuXing[0].stem));
  }
});

function checkCharacters(container, text) {
  const terms = within(container).getAllByRole('term');
  expect(terms).toHaveLength(text.length);
  terms.forEach((term, i) => {
    const char = text[i];
    const label = char + '屬' + element(char);
    expect(term).toHaveTextContent(char);
    expect(term).toHaveAttribute('data-element', element(char));
    expect(term).toHaveAttribute('title', label);
    expect(term).toHaveAttribute('aria-label', label);
  });
}

test('all columns retain labels but only the four natal columns opt into colour', () => {
  render(<Chart result={result} />);
  const table = within(screen.getByRole('region', { name: '四柱與歲運' }));
  const columns = ['時柱', '日柱', '月柱', '年柱'].map(name => ({
    pillar: result.pillars[name], fuXing: result.shishenDetail[name].branch
  }));
  columns.push(cycleAt(result.daYun, result.asOfMs), result.outlook[0]);
  const row = name => within(table.getByRole('row', { name })).getAllByRole('cell');
  const stems = row(/^天干/);
  const branches = row(/^地支/);
  const hidden = row(/^藏干/);
  columns.forEach(({ pillar, fuXing }, i) => {
    for (const cell of [stems[i], branches[i], hidden[i]]) {
      expect(cell.hasAttribute('data-natal')).toBe(i < 4);
    }
    checkCharacters(stems[i], pillar[0]);
    checkCharacters(branches[i], pillar[1]);
    checkCharacters(hidden[i], fuXing.map(h => h.stem).join(''));
  });
  fireEvent.click(screen.getByText('五行對照'));
  const guide = screen.getByRole('table', { name: '天干地支五行對照' });
  expect(guide).toHaveTextContent('木火土金水');
  expect(guide).toHaveTextContent('辰戌丑未');
});

test('an empty pre-cycle column stays neutral, and period buttons label both characters', () => {
  const infant = calculateBazi(local('2026-01-01 14:14'), 'female', local('2026-01-02'));
  render(<Chart result={infant} />);
  const chart = within(screen.getByRole('region', { name: '四柱與歲運' }));
  expect(chart.getAllByText('—')).toHaveLength(2);
  expect(chart.queryByTitle(/undefined/)).not.toBeInTheDocument();
  const group = within(screen.getByRole('group', { name: '選擇大運以查看流年' }));
  const first = group.getAllByRole('button')[0];
  const { pillar } = infant.daYun[0];
  fireEvent.click(first);
  expect(first).toHaveAttribute('aria-pressed', 'true');
  checkCharacters(first, pillar);
  expect(first).toHaveAccessibleName(expect.stringContaining([...pillar].map(c => c + '屬' + element(c)).join('、')));
  const years = within(screen.getByRole('group', { name: '選擇流年' }));
  const year = years.getAllByRole('button')[0];
  checkCharacters(year, infant.liuNian.find(p => p.year === infant.daYun[0].startSolarYear).pillar);
});
