// Splits markdown into top-level blocks (paragraphs, headings, lists, code fences),
// so a long article can be laid out page by page. The first "# Title" is dropped,
// because the book prints the title itself.
export const splitMarkdown = (md) => {
  const lines = String(md).replace(/\r/g, '').split('\n');
  const blocks = [];
  let cur = [];
  let fence = false;
  const flush = () => {
    const text = cur.join('\n').trim();
    if (text) blocks.push(text);
    cur = [];
  };
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      if (!fence) flush();
      cur.push(line);
      fence = !fence;
      if (!fence) flush();
      continue;
    }
    if (fence) {
      cur.push(line);
      continue;
    }
    if (!line.trim()) {
      flush();
      continue;
    }
    if (/^#{1,6}\s/.test(line.trim())) {
      flush();
      cur.push(line.trim());
      flush();
      continue;
    }
    cur.push(line);
  }
  flush();
  if (blocks[0] && /^#\s/.test(blocks[0])) blocks.shift();
  return blocks;
};
