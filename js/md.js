function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inlineMarkdown(s) {
  let t = escapeHtml(s);
  t = t.replace(/`([^`]+)`/g, "<code>$1</code>");
  t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  return t;
}

function escapeAttr(s) {
  return escapeHtml(s).replace(/"/g, "&quot;");
}

function parseQuizBlock(raw) {
  const question = [];
  const options = [];
  let answer = "";
  const why = [];
  let inWhy = false;
  raw.split("\n").forEach((line) => {
    const text = line.trim();
    if (!text) return;
    if (inWhy) {
      why.push(text);
      return;
    }
    const whyLine = text.match(/^why:\s*(.*)$/i);
    if (whyLine) {
      inWhy = true;
      if (whyLine[1]) why.push(whyLine[1]);
      return;
    }
    const answerLine = text.match(/^answer:\s*(.*)$/i);
    if (answerLine) {
      const letter = answerLine[1].trim().match(/^([A-D])/i);
      answer = letter ? letter[1].toUpperCase() : answerLine[1].trim();
      return;
    }
    const option = text.match(/^([A-D])[\.．、]\s*(.*)$/);
    if (option) {
      options.push({ key: option[1].toUpperCase(), text: option[2] });
      return;
    }
    question.push(text);
  });
  return { question: question.join(" "), options: options, answer: answer, why: why.join(" ") };
}

function renderQuizBlock(raw) {
  const quiz = parseQuizBlock(raw);
  const options = quiz.options
    .map(
      (opt) =>
        '<button type="button" class="quiz-opt" data-opt="' +
        escapeAttr(opt.key) +
        '">' +
        escapeHtml(opt.key + ". " + opt.text) +
        "</button>"
    )
    .join("");
  return (
    '<div class="quiz" data-question="' +
    escapeAttr(quiz.question) +
    '" data-answer="' +
    escapeAttr(quiz.answer) +
    '" data-why="' +
    escapeAttr(quiz.why) +
    '"><p class="quiz-q">' +
    escapeHtml(quiz.question) +
    '</p><div class="quiz-options">' +
    options +
    '</div><button type="button" class="quiz-submit">提交</button><div class="quiz-result" hidden></div></div>'
  );
}

function renderMarkdown(src) {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  let html = "";
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim().toLowerCase();
      const buf = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith("```")) {
        buf.push(lines[i]);
        i += 1;
      }
      i += 1;
      if (lang === "quiz") html += renderQuizBlock(buf.join("\n"));
      else html += "<pre><code>" + buf.map(escapeHtml).join("\n") + "</code></pre>";
      continue;
    }
    if (line.startsWith("### ")) {
      html += "<h3>" + inlineMarkdown(line.slice(4)) + "</h3>";
      i += 1;
      continue;
    }
    if (line.startsWith("## ")) {
      html += "<h2>" + inlineMarkdown(line.slice(3)) + "</h2>";
      i += 1;
      continue;
    }
    if (line.startsWith("# ")) {
      html += "<h1>" + inlineMarkdown(line.slice(2)) + "</h1>";
      i += 1;
      continue;
    }
    if (line.startsWith("> ")) {
      html += "<blockquote><p>" + inlineMarkdown(line.slice(2)) + "</p></blockquote>";
      i += 1;
      continue;
    }
    if (line.startsWith("- ")) {
      const items = [];
      while (i < lines.length && lines[i].startsWith("- ")) {
        items.push("<li>" + inlineMarkdown(lines[i].slice(2)) + "</li>");
        i += 1;
      }
      html += "<ul>" + items.join("") + "</ul>";
      continue;
    }
    if (/^\d+\. /.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        items.push("<li>" + inlineMarkdown(lines[i].replace(/^\d+\. /, "")) + "</li>");
        i += 1;
      }
      html += "<ol>" + items.join("") + "</ol>";
      continue;
    }
    if (line.trim() === "") {
      i += 1;
      continue;
    }
    const buf = [line];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith("- ") &&
      !lines[i].startsWith("```") &&
      !lines[i].startsWith("> ") &&
      !/^\d+\. /.test(lines[i])
    ) {
      buf.push(lines[i]);
      i += 1;
    }
    html += "<p>" + inlineMarkdown(buf.join(" ")) + "</p>";
  }
  return html;
}
