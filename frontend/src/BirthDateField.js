import React, { useRef } from 'react';
import { IconButton, InputAdornment, TextField } from '@mui/material';

// A birth date is a local calendar day. Keep it separate from clocks and time zones.
export const displayDate = iso => iso.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3/$2/$1');

export function birthDateISO(text) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text);
  if (!match) return '';
  const [, day, month, year] = match;
  if (year < 1890 || month < 1 || month > 12 || day < 1 ||
      day > new Date(Date.UTC(year, month, 0)).getUTCDate()) return '';
  return [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
}

function formatEntry(input) {
  // Supply the separators for numeric keyboards. Leave edits in the middle alone.
  if (input.selectionStart !== input.value.length) return input.value;
  return displayDate(input.value.trim())
    .replace(/^(\d{2})(\d{1,6})$/, '$1/$2')
    .replace(/^(\d{1,2}\/\d{2})(\d{1,4})$/, '$1/$2');
}

export default function BirthDateField({ value, onChange, error, inputRef }) {
  const calendar = useRef(null);
  const iso = birthDateISO(value);
  const openCalendar = () => {
    const picker = calendar.current;
    try {
      if (picker.showPicker) return picker.showPicker();
    } catch {
      // Embedded browsers may block showPicker even during a user gesture.
    }
    picker.click();
  };

  return (
    <TextField className="birth-date" label="出生日期（公曆）" required placeholder="DD/MM/YYYY" inputRef={inputRef}
      value={value} onChange={event => onChange(formatEntry(event.target))}
      onBlur={() => { if (iso && value !== displayDate(iso)) onChange(displayDate(iso)); }}
      error={error} helperText={error && '請按日／月／年輸入有效日期，例如 16/04/1993。年份須由 1890 年起。'}
      InputLabelProps={{ shrink: true }}
      inputProps={{ inputMode: 'numeric', 'aria-description': '日、月各兩位數，年份四位數' }}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <input className="birth-calendar" type="date" ref={calendar} tabIndex={-1} aria-hidden="true"
              min="1890-01-01" value={iso} onChange={event => onChange(displayDate(event.target.value))} />
            <IconButton type="button" edge="end" aria-label="開啟日曆" onClick={openCalendar}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M7 3v4M17 3v4M3 10h18" />
              </svg>
            </IconButton>
          </InputAdornment>
        )
      }} />
  );
}
