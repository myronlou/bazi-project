import React, { useEffect, useRef, useState } from 'react';
import { getChart, inBrowser, loadTimezones } from './chartClient';
import { Alert, Autocomplete, Button, CircularProgress, MenuItem, TextField, ThemeProvider, createTheme } from '@mui/material';
import BirthDateField, { birthDateISO, displayDate } from './BirthDateField';
import Chart from './Chart';
import landing from './landing.json';
import './App.css';

const zones = {
  'Asia/Hong_Kong': '香港時間',
  'Asia/Taipei': '臺灣時間',
  'Asia/Shanghai': '中國標準時間',
  'Asia/Tokyo': '日本時間',
  'Asia/Singapore': '新加坡時間',
  'America/New_York': '紐約時間',
  'America/Los_Angeles': '洛杉磯時間',
  'Europe/London': '倫敦時間',
  'Australia/Sydney': '悉尼時間',
  UTC: '世界協調時間'
};
const zoneName = zone => zones[zone] || zone.replaceAll('_', ' ');
const defaultZones = [...new Set([...Object.keys(zones), ...(Intl.supportedValuesOf?.('timeZone') || [])])];

function TimeZone({ value, onChange }) {
  const [options, setOptions] = useState(defaultZones);
  const load = async () => {
    if (options !== defaultZones) return;
    try {
      const data = await loadTimezones();
      setOptions([...new Set([...Object.keys(zones), ...data])]);
    } catch {
      // Built-in IANA zones remain searchable while the server is unavailable.
    }
  };
  return (
    <Autocomplete disableClearable autoHighlight openOnFocus onOpen={load} openText="展開時區" closeText="收起時區"
      value={value} options={options.includes(value) ? options : [value, ...options]}
      onChange={(_, zone) => onChange(zone)} getOptionLabel={zoneName}
      filterOptions={(list, { inputValue }) => {
        const query = inputValue.trim().toLowerCase().replaceAll('_', ' ');
        return list.filter(zone => (zoneName(zone) + ' ' + zone.replaceAll('_', ' ')).toLowerCase().includes(query));
      }}
      renderOption={({ key, ...props }, zone) => (
        <li key={zone} {...props}>{zones[zone] ? zones[zone] + ' · ' : ''}{zone}</li>
      )}
      noOptionsText="找不到時區，請試用英文城市名稱"
      renderInput={props => <TextField {...props} label="出生地時區" />}
    />
  );
}

const theme = createTheme({
  palette: { primary: { main: '#262626' } },
  typography: { fontFamily: 'inherit' },
  shape: { borderRadius: 5 }
});

function BirthForm({ birth, onResult, onCancel }) {
  const [form, setForm] = useState(() => birth
    ? { ...birth, date: displayDate(birth.date) }
    : { date: '', time: '12:00', gender: 'male', timezone: 'Asia/Hong_Kong' });
  const dateInput = useRef(null);
  const [dateError, setDateError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [offsets, setOffsets] = useState(null);
  const update = (key, value) => {
    if (key === 'date') setDateError(false);
    setError(null);
    setOffsets(null);
    setForm({ ...form, [key]: value, occurrence: undefined });
  };
  const field = key => ({
    value: form[key], onChange: e => update(key, e.target.value)
  });

  const handleSubmit = async e => {
    e.preventDefault();
    const birthdate = birthDateISO(form.date);
    if (!birthdate) {
      setDateError(true);
      dateInput.current.focus();
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getChart({
        birthdate, birthtime: form.time, gender: form.gender, timezone: form.timezone, occurrence: form.occurrence
      });
      if (data.success) onResult(data);
      else {
        setOffsets(data.offsets);
        setError(data.message || '無法排盤，請核對出生資料。');
      }
    } catch (err) {
      setOffsets(err.response?.data?.offsets);
      setError(err.response?.data?.message || (inBrowser
        ? '暫時無法在瀏覽器內排盤，請重新載入網頁再試。'
        : '無法連接排盤服務，請稍後再試。'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="panel birth-form" onSubmit={handleSubmit}>
      <div className="section-title">
        <h2>{birth ? '修改出生資料' : '你的出生資料'}</h2>
        {birth && <Button type="button" onClick={onCancel} disabled={loading}>取消修改</Button>}
      </div>
      <div className="birth-fields">
        <BirthDateField value={form.date} onChange={value => update('date', value)}
          inputRef={dateInput} error={dateError} />
        <TextField label="出生時間" type="time" required InputLabelProps={{ shrink: true }} {...field('time')} />
        <TextField label="性別" select {...field('gender')}>
          <MenuItem value="male">男</MenuItem>
          <MenuItem value="female">女</MenuItem>
        </TextField>
        <TimeZone value={form.timezone} onChange={value => update('timezone', value)} />
      </div>
      <p className="fine muted">使用出生地當時的鐘錶時間，按當地夏令時間排盤。時區可輸入英文城市名稱搜尋。</p>
      {inBrowser && <p className="fine muted">排盤在你的瀏覽器內完成，出生資料不會上傳。</p>}
      {offsets && <TextField fullWidth select label="重複時段" value={form.occurrence || ''} required
        onChange={e => { setForm({ ...form, occurrence: e.target.value }); setError(null); }}>
        <MenuItem value="earlier">第一次 · UTC{offsets[0]}</MenuItem>
        <MenuItem value="later">第二次 · UTC{offsets[1]}</MenuItem>
      </TextField>}
      {error && <Alert severity="error">{error}</Alert>}
      <Button className="submit" variant="contained" type="submit" disableElevation disabled={loading}>
        {loading ? <><CircularProgress size={18} color="inherit" />排盤中…</> : '查看我的解讀'}
      </Button>
    </form>
  );
}

function ReadingSection({ result }) {
  const [report, setReport] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const chart = useRef(null);
  const openChart = () => { chart.current.open = true; };

  // Native disclosure preserves the selected year and decade while closed.
  // Also handle history navigation and a repeated click on the same fragment.
  useEffect(() => {
    const reveal = () => {
      if (window.location.hash === '#chart') openChart();
    };
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, []);

  // Keep the chart accessible while loading the interpretation rules.
  useEffect(() => {
    let active = true;
    import('./reading/Reading').then(({ default: Reading, ReadingDetails, buildReading }) => {
      if (active) setReport({ Reading, ReadingDetails, buildReading, data: buildReading(result) });
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [result, attempt]);

  const { Reading, ReadingDetails, data } = report || {};
  return (
    <>
      <details className="chart-drawer" id="chart" ref={chart} open>
        <summary>
          <h2 className="report-heading" id="chart-title"><span aria-hidden="true">01</span>八字命盤</h2>
        </summary>
        <Chart result={result} showReadingLink={Boolean(report)} />
      </details>
      {report ? <Reading data={data} onChart={openChart} onContext={context =>
        setReport({ ...report, data: report.buildReading(result, context) })} /> : failed ? (
        <Alert severity="warning" action={<Button onClick={() => {
          setFailed(false);
          setAttempt(value => value + 1);
        }}>重新載入</Button>}>
          暫時無法載入解讀，命盤仍可查看。
        </Alert>
      ) : (
        <div className="panel pending" role="status">
          <CircularProgress size={22} aria-hidden="true" />
          正在整理你的性格與運勢解讀…
        </div>
      )}
      {report && (
        <section className="panel references" aria-labelledby="reference-title">
          <h2 id="reference-title">進階資料</h2>
          <ReadingDetails data={data} />
        </section>
      )}
    </>
  );
}

function App() {
  const [result, setResult] = useState(null);
  const [editing, setEditing] = useState(false);
  const birth = result?.birth;
  const showReading = result && !editing;
  const heading = useRef(null);

  useEffect(() => {
    if (result) {
      heading.current.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [result, editing]);

  return (
    <ThemeProvider theme={theme}>
      <main className={showReading ? 'page report' : 'page welcome'}>
        <header className="page-title">
          <div>
            <h1 ref={heading} tabIndex={-1}>{showReading ? '我的八字解讀' : landing.heading}</h1>
            {showReading ? (
              <p>{displayDate(birth.date)}　{birth.time} · {zoneName(birth.timezone)}{birth.occurrence && birth.offset && '（UTC' + birth.offset + '）'} · {birth.gender === 'male' ? '男' : '女'}</p>
            ) : (
              <p>{landing.intro}</p>
            )}
          </div>
          {showReading && <Button variant="outlined" onClick={() => setEditing(true)}>修改資料</Button>}
        </header>
        {showReading ? (
          <ReadingSection result={result} />
        ) : (
          <BirthForm birth={birth} onCancel={() => setEditing(false)} onResult={data => {
            // A previous jump to the chart belongs to the previous reading.
            if (birth && window.location.hash) {
              window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
            }
            setResult(data);
            setEditing(false);
          }} />
        )}
        <footer>
          {showReading && <div>傳統命理解讀只供自我觀察。文中的情境因人而異，無法預知實際收支、他人意圖或特定事件。</div>}
          <div className="credit">
            <span>原創解讀 © <a href="https://github.com/myronlou/bazi-project" target="_blank" rel="noopener noreferrer">@myronlou</a></span>
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="license noopener noreferrer" lang="en">CC BY 4.0</a>
            <span>轉載請註明作者與來源</span>
          </div>
        </footer>
      </main>
    </ThemeProvider>
  );
}

export default App;
