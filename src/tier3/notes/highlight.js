// Small syntax highlighter for the notes PDFs (same token rules as the slide engine), returning HTML.
const KW = {
  java: 'abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws try void while var true false record',
  cpp: 'auto bool break case class const continue delete do double else enum false for if int long namespace new nullptr private public return sizeof static struct switch template this true typedef typename unsigned using vector void while queue stack map pair string include',
  js: 'async await break case catch class const continue default do else export extends false finally for from function if import in let new null return switch this throw true try typeof undefined var while of interface type readonly private public implements',
  py: 'and as assert break class continue def del elif else except False finally for from if import in is lambda None not or pass raise return True try while with yield',
  bash: 'sudo if then fi for do done echo cd ls mkdir cp mv rm cat less head tail find grep tar chmod chown useradd usermod userdel groupadd passwd export while case esac function local read return',
  yaml: '', text: '', docker: 'FROM WORKDIR COPY RUN EXPOSE CMD ENV ARG ENTRYPOINT USER AS',
};
KW.python = KW.py;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function highlight(line, lang) {
  const kws = new Set((KW[lang] || '').split(' ').filter(Boolean));
  const comment = { py: '#', python: '#', bash: '#', yaml: '#', docker: '#' }[lang] || '//';
  const ci = line.indexOf(comment);
  // a comment marker inside an open string is not a comment
  const before = ci >= 0 ? line.slice(0, ci) : '';
  const inStr = ci >= 0 && ['"', "'", '`'].some(q => (before.split(q).length - 1) % 2 === 1);
  const code = ci >= 0 && !inStr && !(lang === 'bash' && /\$\{?#|\S#/.test(line.slice(Math.max(0, ci - 1), ci + 1))) ? line.slice(0, ci) : line;
  const rest = code.length < line.length ? line.slice(code.length) : '';
  const re = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$]*|\s+|.)/g;
  let out = '', m;
  while ((m = re.exec(code))) {
    const t = m[0];
    let cls = '';
    if (/^["'`]/.test(t)) cls = 's';
    else if (/^\d/.test(t)) cls = 'n';
    else if (kws.has(t)) cls = 'k';
    else if (/^[A-Za-z_$]/.test(t) && code[m.index + t.length] === '(') cls = 'f';
    out += cls ? `<span class="${cls}">${esc(t)}</span>` : esc(t);
  }
  if (rest) out += `<span class="c">${esc(rest)}</span>`;
  return out || ' ';
}

module.exports = { highlight };
