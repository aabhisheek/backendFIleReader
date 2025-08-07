import fs from 'fs';
import readline from 'readline';
import { EventEmitter } from 'events';
import { Worker } from 'worker_threads';
import path from 'path';


import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));



// Create custom event emitter
class FileProcessor extends EventEmitter {}
const processor = new FileProcessor();

// File path
const filePath = 'largefile.txt'; // Replace with your actual file

// Store lines to send to worker
const lines = [];

// Listen to custom events
processor.on('start', () => {
  console.log('📂 File read started.');
});

processor.on('lineProcessed', (lineNumber) => {
  console.log(`✅ Line ${lineNumber} processed.`);
});

processor.on('countComplete', (count) => {
  console.log(`🧮 Word counting complete. Total words: ${count}`);
});

// Main logic
function processFile(filePath) {
  processor.emit('start');

  const rl = readline.createInterface({
    input: fs.createReadStream(filePath),
    crlfDelay: Infinity
  });

  let lineNumber = 0;

  rl.on('line', (line) => {
    lines.push(line);
    processor.emit('lineProcessed', ++lineNumber);
  });



  rl.on('close', () => {
    // Offload word counting to worker thread
    const worker = new Worker(path.join(__dirname, 'wordCounter.cjs'));

    worker.postMessage(lines);

    worker.on('message', (msg) => {
      processor.emit('countComplete', msg.wordCount);
    });

    worker.on('error', (err) => {
      console.error('Worker thread error:', err);
    });
  });
}

processFile(filePath);
