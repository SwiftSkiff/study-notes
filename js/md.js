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

function renderMarkdown(src) {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  let html = "";
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const buf = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith("```")) {
        buf.push(escapeHtml(lines[i]));
        i += 1;
      }
      i += 1;
      html += "<pre><code>" + buf.join("\n") + "</code></pre>";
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
