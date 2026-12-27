const express = require('express');
const cors = require('cors');
const LunarCalendar = require('lunar-calendar');
const { calculateBazi: chart, springStart, civilInstants, calculateTenGod, chartForInput, timezones } = require('./calculator');

const app = express();
app.use(cors());
app.use(express.json());

// Extra holiday fields belong to the original API only.
function calculateBazi(birth, gender, at) {
  return chart(birth, gender, at, LunarCalendar);
}

app.get('/api/timezones', (req, res) => res.json(timezones()));

app.post('/api/bazi', (req, res) => {
  // Chart results contain the submitted birth details.
  res.set('Cache-Control', 'no-store');
  try {
    const result = chartForInput(req.body, calculateBazi);
    return res.status(result.success ? 200 : 400).json(result);
  } catch (err) {
    return res.status(500).json({ success: false, message: '暫時無法排盤，請核對出生資料後再試。' });
  }
});

module.exports = { app, calculateBazi, springStart, civilInstants, calculateTenGod };

if (require.main === module) {
  const port = process.env.PORT || 5001;
  app.listen(port, () => console.log(`後端運行中: http://localhost:${port}`));
}
