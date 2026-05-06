#!/usr/bin/env node
const readline = require('readline');

const WORK = 30 * 60;
const BREAK = 5 * 60;

let mode = 'work';
let total = WORK;
let remaining = total;
let timer = null;
let sessions = 0;

function fmt(s) {
  const m = Math.floor(s / 60), sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function draw() {
  const pct = remaining / total;
  const barLen = 30;
  const filled = Math.round(barLen * pct);
  const bar = '█'.repeat(filled) + '░'.repeat(barLen - filled);
  const label = mode === 'work' ? '\x1b[31m工作\x1b[0m' : '\x1b[32m休息\x1b[0m';
  process.stdout.write(`\r  ${label}  ${bar}  ${fmt(remaining)}  `);
}

function tick() {
  if (remaining <= 0) {
    done();
    return;
  }
  remaining--;
  draw();
}

function done() {
  clearInterval(timer);
  timer = null;
  console.log('\n');
  if (mode === 'work') {
    sessions++;
    console.log(`  🔔 完成！休息一下。今日: ${sessions} 个番茄`);
  } else {
    console.log('  🔔 休息结束！');
  }
  prompt();
}

function start() {
  if (timer) { pause(); return; }
  timer = setInterval(tick, 1000);
  tick();
}

function pause() {
  clearInterval(timer);
  timer = null;
  prompt();
}

function reset() {
  clearInterval(timer);
  timer = null;
  remaining = total;
  draw();
  prompt();
}

function switchMode(m) {
  clearInterval(timer);
  timer = null;
  mode = m;
  total = m === 'work' ? WORK : BREAK;
  remaining = total;
  draw();
  console.log('');
  prompt();
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

function prompt() {
  const hint = timer ? '[s]暂停 [r]重置' : '[s]开始 [r]重置';
  rl.question(`  ${hint} [w]工作 [b]休息 [q]退出 > `, (ans) => {
    const a = ans.trim().toLowerCase();
    if (a === 's') start();
    else if (a === 'r') reset();
    else if (a === 'w') switchMode('work');
    else if (a === 'b') switchMode('break');
    else if (a === 'q') { console.log('\n  拜拜\n'); process.exit(0); }
    else prompt();
  });
}

console.log('\n  🍅 番茄时钟 - 终端版\n');
draw();
console.log('');
prompt();
