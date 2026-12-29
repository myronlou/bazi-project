import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import moment from '../../backend/node_modules/moment-timezone';
import { calculateBazi } from '../../backend/server';
import App from './App';
import landing from './landing.json';

jest.mock('axios', () => ({ post: jest.fn() }));

function checkAttribution() {
  expect(screen.getByRole('link', { name: '@myronlou' })).toHaveAttribute('href', 'https://github.com/myronlou/bazi-project');
  expect(screen.getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/');
}

test('chart opens after calculation, personal context stays local, evidence opens and clearing restores the reading', async () => {
  const zone = 'Asia/Hong_Kong';
  const birth = moment.tz('1991-01-19 20:24', zone);
  const data = calculateBazi(birth, 'male', moment.tz('2026-06-22', zone));
  axios.post.mockResolvedValueOnce({ data });
  const scroll = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  render(<App />);
  checkAttribution();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(landing.heading);
  expect(screen.getByText(landing.intro)).toBeVisible();
  expect(screen.queryByText('八字命盤')).not.toBeInTheDocument();
  expect(screen.queryByText('個人解讀')).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/出生日期/), { target: { value: '19/01/1991' } });
  fireEvent.change(screen.getByLabelText(/出生時間/), { target: { value: '20:24' } });
  fireEvent.click(screen.getByRole('button', { name: '查看我的解讀' }));
  const portrait = await screen.findByRole('heading', { name: '我是怎樣的人？' });
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('我的八字解讀');
  expect(screen.queryByText(landing.intro)).not.toBeInTheDocument();
  checkAttribution();
  const drawer = screen.getByText('八字命盤');
  const reading = screen.getByRole('heading', { name: '個人解讀' });
  expect(screen.getByRole('link', { name: '直接看解讀' })).toHaveAttribute('href', '#' + reading.id);
  const overview = within(screen.getByRole('region', { name: '我是怎樣的人？' }));
  for (const label of ['長處', '機會', '留意', '下一步']) expect(overview.getByText(label)).toBeVisible();
  const chart = screen.getByRole('region', { name: '四柱與歲運' });
  expect(chart).toBeVisible();
  fireEvent.click(drawer);
  expect(chart).not.toBeVisible();
  expect(reading).toBeVisible();
  fireEvent.click(screen.getByRole('link', { name: '命盤' }));
  expect(chart).toBeVisible();
  const selected = screen.getByRole('button', { name: new RegExp(data.daYun[0].startCalendarYear + ' 年起') });
  fireEvent.click(selected);
  fireEvent.click(drawer);
  expect(chart).not.toBeVisible();
  fireEvent.click(drawer);
  expect(selected).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(drawer);
  expect(chart.compareDocumentPosition(reading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(reading.compareDocumentPosition(portrait) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  const warning = screen.getByRole('complementary', { name: '人際與合作' });
  expect(warning).toHaveTextContent('合夥風險');
  fireEvent.click(within(warning).getByText(/合夥風險怎樣出現/));
  fireEvent.click(within(warning).getByText('命盤依據'));
  expect(within(warning).getByText(/比肩|劫財/)).toBeVisible();
  const year = screen.getByRole('region', { name: /今年運勢/ });
  const original = year.textContent;
  const nextDecade = screen.getByRole('region', { name: /下一個十年/ });
  expect(nextDecade).toHaveTextContent(data.daYun.find(d => d.start > data.asOf).pillar);
  const time = within(nextDecade).getByText(/出生地時間/);
  expect(time).not.toBeVisible();
  expect(within(nextDecade).getByText(/歲運推演/)).not.toBeVisible();
  fireEvent.click(within(nextDecade).getByText('為甚麼這樣解讀？'));
  expect(time).toBeVisible();
  expect(within(nextDecade).getByText(/歲運推演/)).toBeVisible();
  expect(within(nextDecade).getByText('下一步')).toBeVisible();
  fireEvent.click(screen.getByText('補充近況'));
  fireEvent.change(screen.getByLabelText('感情狀況'), { target: { value: 'single' } });
  expect(year).not.toHaveTextContent('已有伴侶');
  fireEvent.change(screen.getByLabelText('工作方式'), { target: { value: 'student' } });
  const [primary, other] = within(year).getAllByRole('heading', { name: '學習' });
  expect(primary).toBeVisible();
  expect(other).not.toBeVisible();
  fireEvent.click(within(year).getByText('查看這段的機會和注意事項'));
  expect(other).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: '清除近況' }));
  expect(year.textContent).toEqual(original);
  expect(axios.post).toHaveBeenCalledTimes(1);
  expect(axios.post).toHaveBeenCalledWith('/api/bazi', expect.objectContaining({ birthdate: '1991-01-19' }));
  expect(screen.getByText(/19\/01\/1991.*20:24/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '修改資料' }));
  expect(screen.getByLabelText(/出生日期/)).toHaveValue('19/01/1991');
  scroll.mockRestore();
});

test.each([
  ['05041993', '05/04/1993', '1993-04-05'],
  ['04/05/1993', '04/05/1993', '1993-05-04'],
  ['5/4/1993', '05/04/1993', '1993-04-05'],
  ['29/02/2000', '29/02/2000', '2000-02-29'],
  ['01/01/1890', '01/01/1890', '1890-01-01']
])('interprets %s day first and sends the exact local date', async (entry, display, iso) => {
  axios.post.mockResolvedValueOnce({ data: { success: false, message: '測試完成' } });
  render(<App />);
  const input = screen.getByLabelText(/出生日期/);
  expect(input).toHaveAttribute('placeholder', 'DD/MM/YYYY');
  userEvent.type(input, entry);
  userEvent.tab();
  expect(input).toHaveValue(display);
  fireEvent.click(screen.getByRole('button', { name: '查看我的解讀' }));
  expect(await screen.findByText('測試完成')).toBeInTheDocument();
  expect(axios.post).toHaveBeenCalledWith('/api/bazi', expect.objectContaining({ birthdate: iso }));
});

test('rejects invalid, incomplete and month-first dates and resets the error on correction', () => {
  render(<App />);
  const input = screen.getByLabelText(/出生日期/);
  for (const value of ['31/04/1993', '29/02/1900', '04/16/1993', '31/12/1889', '00/01/1993', '05/04/93']) {
    fireEvent.change(input, { target: { value } });
    fireEvent.click(screen.getByRole('button', { name: '查看我的解讀' }));
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/請按日／月／年/)).toBeVisible();
  }
  expect(axios.post).not.toHaveBeenCalled();
  fireEvent.change(input, { target: { value: '16/04/1993' } });
  expect(input).toHaveAttribute('aria-invalid', 'false');
});

test('the calendar opens on the typed date and its selection returns to day-first text', () => {
  const original = HTMLInputElement.prototype.showPicker;
  const showPicker = jest.fn(function () {
    expect(this.type).toBe('date');
    expect(this.value).toBe('1993-04-05');
    fireEvent.change(this, { target: { value: '1993-05-04' } });
  });
  HTMLInputElement.prototype.showPicker = showPicker;
  try {
    render(<App />);
    const input = screen.getByLabelText(/出生日期/);
    fireEvent.change(input, { target: { value: '05/04/1993' } });
    fireEvent.click(screen.getByRole('button', { name: '開啟日曆' }));
    expect(showPicker).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue('04/05/1993');
  } finally {
    if (original) HTMLInputElement.prototype.showPicker = original;
    else delete HTMLInputElement.prototype.showPicker;
  }
});
