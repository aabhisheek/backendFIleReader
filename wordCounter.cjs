// wordCounter.js
const { parentPort } = require('worker_threads');

parentPort.on('message', (lines) => {
  let wordCount = 0;
  for (const line of lines) {
    wordCount += line.trim().split(/\s+/).filter(Boolean).length;
  }

  parentPort.postMessage({ wordCount });
});
