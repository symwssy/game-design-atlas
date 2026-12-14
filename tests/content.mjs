import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const decoder = new TextDecoder('utf-8', { fatal: true });
const errors = [];

function readContent(path) {
  const text = decoder.decode(readFileSync(join('public', path)));
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    if (/\?{3,}|\uFFFD/.test(line)) {
      errors.push(path + ':' + (index + 1) + ' 疑似中文内容损坏');
    }
  }
  return text;
}

const studies = JSON.parse(readContent('studies.json'));
const statuses = new Set(['已完成', '研究初稿', '设计提案', '待补充']);
for (const study of studies) {
  if (!statuses.has(study.status)) errors.push(study.id + ' 研究状态无效');
  readContent(study.contentPath);
}
for (const path of ['games.json', 'profile.json', 'dimensions.json']) {
  JSON.parse(readContent(path));
}
if (errors.length) throw new Error(errors.join('\n'));
console.log('Checked ' + studies.length + ' articles and archive metadata.');
