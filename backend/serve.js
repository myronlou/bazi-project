// Run the built site and API together on the local machine.
const { existsSync } = require('node:fs');
const { join } = require('node:path');

const build = join(__dirname, '..', 'frontend', 'build');
if (!existsSync(join(build, 'index.html'))) {
  console.error('Run "npm run setup" in the project root before starting the site.');
  process.exit(1);
}

const express = require('express');
const { app } = require('./server');
const port = Number(process.env.PORT || 3000);

app.use(express.static(build));
const server = app.listen(port, 'localhost', () => {
  console.log(`BaZi · 八字性格與運勢   http://localhost:${server.address().port}`);
});
server.on('error', error => {
  if (error.code !== 'EADDRINUSE') throw error;
  console.error(`Port ${port} is busy. Stop the other server or set PORT to a free port.`);
  process.exitCode = 1;
});
