(() => {
  "use strict";

  function makeSilentChimeWav() {
    const sampleRate = 8000;
    const count = 1600;
    const bytes = new Uint8Array(44 + count);
    const view = new DataView(bytes.buffer);
    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) bytes[offset + i] = str.charCodeAt(i);
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + count, true);
    writeStr(8, "WAVEfmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    writeStr(36, "data");
    view.setUint32(40, count, true);
    for (let i = 0; i < count; i++) {
      const env = Math.max(0, 1 - i / count);
      bytes[44 + i] = Math.round(128 + 28 * env * Math.sin((2 * Math.PI * 523.25 * i) / sampleRate));
    }
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return "data:audio/wav;base64," + btoa(bin);
  }

  const AUDIO_DEMO = makeSilentChimeWav();

  const VTT_DEMO = "data:text/vtt;charset=utf-8," + encodeURIComponent(
    "WEBVTT\n\n00:00.000 --> 00:05.000\nSample WebVTT subtitle line\n"
  );

  const SVG_DEMO = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="140" viewBox="0 0 320 140">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="#0284c7"/><stop offset="100%" stop-color="#6366f1"/>` +
    `</linearGradient></defs>` +
    `<rect width="320" height="140" rx="12" fill="url(#g)"/>` +
    `<circle cx="70" cy="70" r="30" fill="rgba(255,255,255,0.2)"/>` +
    `<text x="115" y="66" fill="#fff" font-family="system-ui,sans-serif" font-size="18" font-weight="700">SVG Demo Image</text>` +
    `<text x="115" y="88" fill="rgba(255,255,255,0.85)" font-family="system-ui,sans-serif" font-size="12">Works completely offline</text>` +
    `</svg>`
  );

  const SVG_MAP_DEMO = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="100" viewBox="0 0 260 100">` +
    `<rect x="10" y="15" width="100" height="70" rx="8" fill="#0284c7"/>` +
    `<text x="60" y="55" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-size="13" font-weight="700">Rect Area</text>` +
    `<circle cx="195" cy="50" r="38" fill="#f43f5e"/>` +
    `<text x="195" y="55" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-size="13" font-weight="700">Circle</text>` +
    `</svg>`
  );

  const SVG_WIDE = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="100" viewBox="0 0 320 100">` +
    `<rect width="320" height="100" rx="10" fill="#0f766e"/>` +
    `<text x="160" y="56" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-size="15" font-weight="700">Wide Viewport Source</text>` +
    `</svg>`
  );

  const SVG_SMALL = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="100" viewBox="0 0 240 100">` +
    `<rect width="240" height="100" rx="10" fill="#7c3aed"/>` +
    `<text x="120" y="56" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-size="14" font-weight="700">Fallback / Small Image</text>` +
    `</svg>`
  );

  const HTML_TAGS = [
    // 1. Main Root (1)
    {
      tag: "html", category: "Main Root", type: "Container",
      attrs: ["lang", "dir", "xmlns"],
      desc: "Root element of an HTML document; all other elements on the page must be descendants of this element.",
      note: "Structural root tag. The preview sandbox wraps snippets automatically, so structural elements render their visible inner content.",
      code: `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <title>My Document</title>\n  </head>\n  <body>\n    <h3>Root &lt;html&gt; container</h3>\n    <p>Everything in a web page lives inside &lt;html&gt;.</p>\n  </body>\n</html>`
    },

    // 2. Document Metadata (6)
    {
      tag: "base", category: "Document Metadata", type: "Void",
      attrs: ["href", "target"],
      desc: "Specifies the base URL and default link target for all relative URLs in a document (maximum of one per document).",
      note: "Metadata tag inside <head> — it produces no visual box of its own.",
      code: `<head>\n  <base href="https://developer.mozilla.org/en-US/docs/Web/HTML/" target="_blank" />\n</head>\n\n<!-- Relative link resolves against <base href> -->\n<a href="Reference/Elements">Open MDN HTML Elements</a>`
    },
    {
      tag: "head", category: "Document Metadata", type: "Container",
      attrs: ["global attributes"],
      desc: "Contains machine-readable document metadata such as <title>, <meta>, <link>, <style>, and <script>.",
      note: "Metadata container — browsers do not display <head> directly on the page canvas.",
      code: `<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>Portfolio</title>\n</head>\n<p>Check the <code>&lt;head&gt;</code> block on the left: metadata stays invisible to users.</p>`
    },
    {
      tag: "link", category: "Document Metadata", type: "Void",
      attrs: ["rel", "href", "as", "type", "crossorigin", "media"],
      desc: "Defines relationships between the current document and external resources such as CSS stylesheets, icons, and preloaded fonts.",
      note: "Metadata tag — produces no visible element directly.",
      code: `<head>\n  <link rel="stylesheet" href="data:text/css,code%20%7B%20font-weight%3A%20600%3B%20%7D" />\n  <link rel="icon" type="image/svg+xml" href="${SVG_DEMO}" />\n  <link rel="canonical" href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/link" />\n</head>\n<p><code>&lt;link&gt;</code> connects external CSS, favicons, and canonical URLs.</p>`
    },
    {
      tag: "meta", category: "Document Metadata", type: "Void",
      attrs: ["charset", "name", "content", "http-equiv"],
      desc: "Represents metadata that cannot be expressed by other HTML metadata tags (encoding, responsive viewport, SEO description, Open Graph).",
      note: "Metadata tag — used by browsers, search engines, and social media previews.",
      code: `<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <meta name="description" content="Interactive HTML5 element reference." />\n</head>\n<p><code>&lt;meta&gt;</code> configures viewport scaling, charset, and SEO tags.</p>`
    },
    {
      tag: "style", category: "Document Metadata", type: "Container",
      attrs: ["media", "nonce", "blocking"],
      desc: "Contains inline CSS styling declarations applied to the document or part of it.",
      note: "Styles apply live inside the sandbox preview below!",
      code: `<style>\n  .styled-box {\n    padding: 1rem 1.25rem;\n    border-radius: 10px;\n    background: linear-gradient(135deg, #0284c7, #6366f1);\n    color: white;\n    font-weight: 600;\n  }\n</style>\n<div class="styled-box">Styled via the inline &lt;style&gt; tag!</div>`
    },
    {
      tag: "title", category: "Document Metadata", type: "Container",
      attrs: ["global attributes"],
      desc: "Defines the document's title shown in the browser tab, bookmarks, history, and search engine results.",
      note: "Displayed in the browser tab bar rather than inside the page body.",
      code: `<head>\n  <title>HTML5 Tags Explorer | Reference</title>\n</head>\n<p><code>&lt;title&gt;</code> sets the text visible in the browser tab.</p>`
    },

    // 3. Sectioning Root (1)
    {
      tag: "body", category: "Sectioning Root", type: "Container",
      attrs: ["global attributes", "onload"],
      desc: "Represents all visible content of an HTML document. There can only be one <body> element per document.",
      code: `<body>\n  <h2>Document Body</h2>\n  <p>All visible headings, cards, media, and forms belong inside <code>&lt;body&gt;</code>.</p>\n</body>`
    },

    // 4. Content Sectioning (16)
    {
      tag: "address", category: "Content Sectioning", type: "Container",
      attrs: ["global attributes"],
      desc: "Indicates contact information for a person, author, or organization (email, phone, mailing address, links).",
      code: `<address>\n  <strong>Web Standards Team</strong><br />\n  Email: <a href="mailto:hello@example.com">hello@example.com</a><br />\n  42 Developer Lane, Tech Park\n</address>`
    },
    {
      tag: "article", category: "Content Sectioning", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents a self-contained composition intended to be independently distributable or reusable (blog post, news item, widget).",
      code: `<article style="border:1px solid #94a3b8; padding:1rem; border-radius:8px;">\n  <h3>Release Notes v2.0</h3>\n  <p><time datetime="2026-12-17">Dec 17, 2026</time></p>\n  <p>Added live sandbox preview and keyboard navigation.</p>\n</article>`
    },
    {
      tag: "aside", category: "Content Sectioning", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents content only indirectly related to the main content, such as a sidebar, callout note, or glossary box.",
      code: `<aside style="border-left:4px solid #0284c7; padding:0.75rem 1rem; background:rgba(2,132,199,0.08); border-radius:0 8px 8px 0;">\n  <strong>Quick Tip</strong>\n  <p>Use <code>&lt;aside&gt;</code> for sidebars, tips, or related links.</p>\n</aside>`
    },
    {
      tag: "footer", category: "Content Sectioning", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents a footer for its nearest sectioning content or document (copyright, author info, secondary links).",
      code: `<footer style="border-top:1px solid #94a3b8; padding-top:0.75rem; font-size:0.9rem;">\n  <p>&copy; 2026 Example Studio &bull; <a href="#privacy">Privacy</a> &bull; <a href="#terms">Terms</a></p>\n</footer>`
    },
    {
      tag: "header", category: "Content Sectioning", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents introductory content at the top of a document or section, typically headings, logos, or navigation aids.",
      code: `<header style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #94a3b8; padding-bottom:0.5rem;">\n  <h3 style="margin:0;">DevDocs</h3>\n  <nav><a href="#guides">Guides</a> &middot; <a href="#api">API</a></nav>\n</header>`
    },
    {
      tag: "h1", category: "Content Sectioning", type: "Container", mdnSlug: "Heading_Elements",
      attrs: ["global attributes"],
      desc: "Highest-level (Level 1) section heading. Best practice is one primary <h1> per page describing its main topic.",
      code: `<h1>Heading Level 1 (Main Title)</h1>\n<p>Use heading levels sequentially for accessibility and SEO.</p>`
    },
    {
      tag: "h2", category: "Content Sectioning", type: "Container", mdnSlug: "Heading_Elements",
      attrs: ["global attributes"],
      desc: "Level 2 section heading representing major topics directly underneath an <h1>.",
      code: `<h2>Heading Level 2 (Major Section)</h2>\n<p>Organizes large pages into scannable chapters.</p>`
    },
    {
      tag: "h3", category: "Content Sectioning", type: "Container", mdnSlug: "Heading_Elements",
      attrs: ["global attributes"],
      desc: "Level 3 section heading nested underneath an <h2> subsection.",
      code: `<h3>Heading Level 3 (Subsection)</h3>\n<p>Breaks an H2 chapter into focused subtopics.</p>`
    },
    {
      tag: "h4", category: "Content Sectioning", type: "Container", mdnSlug: "Heading_Elements",
      attrs: ["global attributes"],
      desc: "Level 4 section heading nested underneath an <h3> subsection.",
      code: `<h4>Heading Level 4</h4>\n<p>Detailed sub-point inside an H3 section.</p>`
    },
    {
      tag: "h5", category: "Content Sectioning", type: "Container", mdnSlug: "Heading_Elements",
      attrs: ["global attributes"],
      desc: "Level 5 section heading nested underneath an <h4> subsection.",
      code: `<h5>Heading Level 5</h5>\n<p>Deep hierarchy heading for technical docs.</p>`
    },
    {
      tag: "h6", category: "Content Sectioning", type: "Container", mdnSlug: "Heading_Elements",
      attrs: ["global attributes"],
      desc: "Lowest-level (Level 6) section heading in the HTML heading hierarchy.",
      code: `<h6>Heading Level 6 (Smallest)</h6>\n<p>Lowest semantic heading rank.</p>`
    },
    {
      tag: "hgroup", category: "Content Sectioning", type: "Container",
      attrs: ["global attributes"],
      desc: "Groups a single heading (<h1>–<h6>) together with related secondary content such as a subtitle or tagline (<p>).",
      code: `<hgroup>\n  <h2 style="margin-bottom:0.15rem;">Modern HTML5</h2>\n  <p style="margin-top:0; opacity:0.75;">Semantic markup without bloat</p>\n</hgroup>`
    },
    {
      tag: "main", category: "Content Sectioning", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents the dominant, unique content of the <body> (excludes repeated navigation bars, sidebars, and footers).",
      code: `<main style="border:1px dashed #0284c7; padding:1rem; border-radius:8px;">\n  <h2>Dashboard Workspace</h2>\n  <p>Screen readers can jump directly to <code>&lt;main&gt;</code>.</p>\n</main>`
    },
    {
      tag: "nav", category: "Content Sectioning", type: "Container",
      attrs: ["aria-label", "global attributes"],
      desc: "Represents a section whose purpose is to provide navigation links within the current page or across the site.",
      code: `<nav aria-label="Primary" style="display:flex; gap:1rem;">\n  <a href="#home">Home</a>\n  <a href="#docs">Docs</a>\n  <a href="#projects">Projects</a>\n  <a href="#contact">Contact</a>\n</nav>`
    },
    {
      tag: "search", category: "Content Sectioning", type: "Container",
      attrs: ["global attributes"],
      desc: "Semantic container identifying form controls or UI dedicated to performing a search or filtering operation.",
      code: `<search>\n  <form style="display:flex; gap:0.5rem;">\n    <input type="search" name="q" placeholder="Search documentation..." />\n    <button type="submit">Search</button>\n  </form>\n</search>`
    },
    {
      tag: "section", category: "Content Sectioning", type: "Container",
      attrs: ["global attributes"],
      desc: "Generic standalone thematic grouping of content, usually accompanied by a heading.",
      code: `<section style="padding:0.9rem; border:1px solid #94a3b8; border-radius:8px;">\n  <h3>Features</h3>\n  <ul>\n    <li>Semantic structure</li>\n    <li>Better accessibility</li>\n  </ul>\n</section>`
    },

    // 5. Text Content (14)
    {
      tag: "blockquote", category: "Text Content", type: "Container",
      attrs: ["cite"],
      desc: "Indicates that the enclosed content is an extended quotation from another source, visually indented by default.",
      code: `<blockquote cite="https://www.w3.org/" style="border-left:4px solid #6366f1; margin:0; padding:0.5rem 1rem;">\n  <p>The power of the Web is in its universality.</p>\n  <cite>&mdash; Tim Berners-Lee</cite>\n</blockquote>`
    },
    {
      tag: "dd", category: "Text Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Provides the description, definition, or value for the preceding term (<dt>) inside a description list (<dl>).",
      code: `<dl>\n  <dt><strong>HTML</strong></dt>\n  <dd>HyperText Markup Language — structures web content.</dd>\n  <dt><strong>CSS</strong></dt>\n  <dd>Cascading Style Sheets — controls presentation.</dd>\n</dl>`
    },
    {
      tag: "div", category: "Text Content", type: "Container",
      attrs: ["class", "id", "style"],
      desc: "Generic block-level container for flow content with no inherent semantic meaning; used for CSS layout and JS hooks.",
      code: `<div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem;">\n  <div style="padding:1rem; background:#0284c7; color:#fff; border-radius:8px;">Grid Box 1</div>\n  <div style="padding:1rem; background:#6366f1; color:#fff; border-radius:8px;">Grid Box 2</div>\n</div>`
    },
    {
      tag: "dl", category: "Text Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents a description list enclosing term (<dt>) and description (<dd>) pairs, ideal for glossaries or key-value specs.",
      code: `<dl style="display:grid; grid-template-columns:auto 1fr; gap:0.35rem 1rem;">\n  <dt><strong>Version</strong></dt><dd>HTML Living Standard</dd>\n  <dt><strong>License</strong></dt><dd>MIT</dd>\n</dl>`
    },
    {
      tag: "dt", category: "Text Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Specifies a term or key inside a description list (<dl>), followed by one or more <dd> elements.",
      code: `<dl>\n  <dt><strong>API</strong></dt>\n  <dd>Application Programming Interface</dd>\n</dl>`
    },
    {
      tag: "figcaption", category: "Text Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents a visible caption or legend describing the content of its parent <figure> element.",
      code: `<figure style="margin:0;">\n  <img src="${SVG_DEMO}" alt="Demo graphic" style="max-width:100%; border-radius:8px;" />\n  <figcaption style="font-size:0.85rem; opacity:0.8; margin-top:0.4rem;">Figure 1: Sample caption tied to an image.</figcaption>\n</figure>`
    },
    {
      tag: "figure", category: "Text Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents self-contained content (images, diagrams, code blocks) referenced as a single unit with an optional <figcaption>.",
      code: `<figure style="margin:0; border:1px solid #94a3b8; padding:0.75rem; border-radius:8px;">\n  <pre style="margin:0;"><code>const greet = name => \`Hi, \${name}!\`;</code></pre>\n  <figcaption style="margin-top:0.5rem; font-size:0.85rem;">Snippet 1: Arrow function example</figcaption>\n</figure>`
    },
    {
      tag: "hr", category: "Text Content", type: "Void",
      attrs: ["global attributes"],
      desc: "Represents a thematic break between paragraph-level elements (such as a shift in topic or scene change).",
      code: `<p>End of Chapter 1.</p>\n<hr />\n<p>Beginning of Chapter 2.</p>`
    },
    {
      tag: "li", category: "Text Content", type: "Container",
      attrs: ["value"],
      desc: "Represents a single list item inside an <ol>, <ul>, or <menu> element.",
      code: `<ol>\n  <li>Design wireframe</li>\n  <li value="5">Jump index using <code>value="5"</code></li>\n  <li>Deploy to GitHub Pages</li>\n</ol>`
    },
    {
      tag: "menu", category: "Text Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Semantic alternative to <ul> representing an unordered list of interactive toolbar commands or actions.",
      code: `<menu style="display:flex; gap:0.5rem; list-style:none; padding:0;">\n  <li><button type="button" onclick="alert('Copied!')">Copy</button></li>\n  <li><button type="button" onclick="alert('Shared!')">Share</button></li>\n  <li><button type="button" onclick="alert('Deleted!')">Delete</button></li>\n</menu>`
    },
    {
      tag: "ol", category: "Text Content", type: "Container",
      attrs: ["reversed", "start", "type"],
      desc: "Represents an ordered list of items rendered sequentially with numbers, letters, or Roman numerals.",
      code: `<ol type="A" start="2">\n  <li>Second letter (B)</li>\n  <li>Third letter (C)</li>\n  <li>Fourth letter (D)</li>\n</ol>`
    },
    {
      tag: "p", category: "Text Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents a standard paragraph of text or phrasing content.",
      code: `<p>HTML paragraphs create clean block spacing for readable body text.</p>\n<p>This is a second paragraph right below the first.</p>`
    },
    {
      tag: "pre", category: "Text Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Displays preformatted text exactly as written in HTML, preserving spaces, tabs, and line breaks in monospace font.",
      code: `<pre>\n  /\__/\ \n ( o.o )\n  &gt; ^ &lt;\nSpaces and line breaks stay intact!\n</pre>`
    },
    {
      tag: "ul", category: "Text Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents an unordered list of items rendered with bullet markers.",
      code: `<ul>\n  <li>HTML5 semantics</li>\n  <li>Responsive CSS</li>\n  <li>Vanilla JavaScript</li>\n</ul>`
    },

    // 6. Inline Text Semantics (29)
    {
      tag: "a", category: "Inline Text Semantics", type: "Container",
      attrs: ["href", "target", "rel", "download", "hreflang"],
      desc: "Anchor element creating a hyperlink to web pages, files, email addresses, telephone numbers, or same-page sections.",
      code: `<p>\n  Visit <a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer">MDN Web Docs</a>\n  or send <a href="mailto:hello@example.com">an email</a>.\n</p>`
    },
    {
      tag: "abbr", category: "Inline Text Semantics", type: "Container",
      attrs: ["title"],
      desc: "Represents an abbreviation or acronym; hover tooltip shows the full expansion stored in the title attribute.",
      code: `<p>Hover over <abbr title="HyperText Markup Language">HTML</abbr> and <abbr title="Document Object Model">DOM</abbr> to see tooltips.</p>`
    },
    {
      tag: "b", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Draws stylistic attention to text (e.g., keywords or product names) without conveying extra semantic importance.",
      code: `<p>Open the <b>Settings</b> tab and select <b>Appearance</b>.</p>`
    },
    {
      tag: "bdi", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Bidirectional Isolate element — isolates text whose directionality (LTR/RTL) may differ from surrounding text.",
      code: `<ul>\n  <li>User <bdi>Href</bdi>: 60 points</li>\n  <li>User <bdi>إيان</bdi>: 90 points</li>\n</ul>`
    },
    {
      tag: "bdo", category: "Inline Text Semantics", type: "Container",
      attrs: ["dir"],
      desc: "Bidirectional Text Override — explicitly forces text direction to left-to-right (ltr) or right-to-left (rtl).",
      code: `<p>Normal: <code>hello world</code></p>\n<p>Reversed: <bdo dir="rtl">hello world</bdo></p>`
    },
    {
      tag: "br", category: "Inline Text Semantics", type: "Void",
      attrs: ["global attributes"],
      desc: "Produces a line break within text (useful for postal addresses, poems, or multi-line labels).",
      code: `<p>221B Baker Street<br />Marylebone<br />London NW1 6XE</p>`
    },
    {
      tag: "cite", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Marks the title of a cited creative work (book, research paper, article, film, song, or artwork).",
      code: `<p>Recommended read: <cite>Clean Code</cite> by Robert C. Martin.</p>`
    },
    {
      tag: "code", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Displays a short inline fragment of computer code in monospace styling.",
      code: `<p>Initialize a repo with <code>git init</code> and check status using <code>git status</code>.</p>`
    },
    {
      tag: "data", category: "Inline Text Semantics", type: "Container",
      attrs: ["value"],
      desc: "Links human-readable content with a machine-readable translation inside the value attribute.",
      code: `<ul>\n  <li><data value="1042">Wireless Keyboard</data></li>\n  <li><data value="2099">USB-C Hub</data></li>\n</ul>`
    },
    {
      tag: "dfn", category: "Inline Text Semantics", type: "Container",
      attrs: ["title", "id"],
      desc: "Marks the defining instance of a term within its surrounding sentence or paragraph.",
      code: `<p><dfn>Viewport</dfn> is the visible area of a web page inside the browser window.</p>`
    },
    {
      tag: "em", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Marks text with stress emphasis, subtly altering how a sentence reads aloud.",
      code: `<p>I <em>really</em> appreciate clean, semantic HTML.</p>`
    },
    {
      tag: "i", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Sets off idiomatic phrases, technical terms, foreign words, thoughts, or vessel names (italicized by default).",
      code: `<p>The Latin phrase <i>carpe diem</i> translates to "seize the day."</p>`
    },
    {
      tag: "kbd", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents user keyboard input, shortcut keys, or voice commands.",
      code: `<p>Press <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> to open the command palette.</p>`
    },
    {
      tag: "mark", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Highlights text for reference or notation (such as matching search terms in results).",
      code: `<p>Matched query: Semantic <mark>HTML5 tags</mark> improve accessibility.</p>`
    },
    {
      tag: "q", category: "Inline Text Semantics", type: "Container",
      attrs: ["cite"],
      desc: "Represents a short inline quotation; browsers automatically add surrounding quotation marks.",
      code: `<p>As the mentor said, <q>Make it work, then make it fast.</q></p>`
    },
    {
      tag: "rp", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Supplies fallback parentheses around <rt> annotations for browsers without ruby typography support.",
      code: `<p style="font-size:1.5rem;"><ruby>漢<rp>(</rp><rt>Kan</rt><rp>)</rp></ruby><ruby>字<rp>(</rp><rt>ji</rt><rp>)</rp></ruby></p>`
    },
    {
      tag: "rt", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Defines the pronunciation or translation text component inside a <ruby> annotation.",
      code: `<p style="font-size:1.5rem;"><ruby>東京<rt>Tokyo</rt></ruby></p>`
    },
    {
      tag: "ruby", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Displays small pronunciation/reading annotations above or beside East Asian characters.",
      code: `<p style="font-size:1.5rem;"><ruby>日本語<rp>(</rp><rt>Nihongo</rt><rp>)</rp></ruby></p>`
    },
    {
      tag: "s", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Renders strikethrough text for content that is no longer accurate or relevant (use <del> for document edits).",
      code: `<p><s>Regular Price: $79</s> <strong>Sale: $39</strong></p>`
    },
    {
      tag: "samp", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Encloses sample or quoted output generated by a computer program or terminal.",
      code: `<p>Build status: <samp>Compiled successfully in 142ms</samp></p>`
    },
    {
      tag: "small", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents side-comments, fine print, disclaimers, or copyright notices.",
      code: `<p>Free 14-day trial. <small>No credit card required; terms apply.</small></p>`
    },
    {
      tag: "span", category: "Inline Text Semantics", type: "Container",
      attrs: ["class", "id", "style"],
      desc: "Generic inline container for phrasing content; applies styling or scripting hooks without adding line breaks.",
      code: `<p>Server status: <span style="padding:2px 8px; border-radius:999px; background:#059669; color:#fff; font-size:0.8rem;">Online</span></p>`
    },
    {
      tag: "strong", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Indicates content with strong importance, seriousness, or urgency (rendered bold by default).",
      code: `<p><strong>Notice:</strong> Back up your repository before force-pushing.</p>`
    },
    {
      tag: "sub", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Displays inline subscript text lowered below the baseline (e.g., chemical formulas or math indices).",
      code: `<p>Chemical formula for glucose: C<sub>6</sub>H<sub>12</sub>O<sub>6</sub></p>`
    },
    {
      tag: "sup", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Displays inline superscript text raised above the baseline (e.g., exponents, ordinals, footnotes).",
      code: `<p>Pythagorean theorem: a<sup>2</sup> + b<sup>2</sup> = c<sup>2</sup></p>`
    },
    {
      tag: "time", category: "Inline Text Semantics", type: "Container",
      attrs: ["datetime"],
      desc: "Represents a human-readable time or date linked with a machine-readable datetime attribute.",
      code: `<p>Exam scheduled for <time datetime="2027-01-15T09:30">Jan 15, 2027 at 9:30 AM</time>.</p>`
    },
    {
      tag: "u", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents inline text with an unarticulated non-textual annotation (such as marking a misspelled word).",
      code: `<p>Please correct this <u>speling</u> error before publishing.</p>`
    },
    {
      tag: "var", category: "Inline Text Semantics", type: "Container",
      attrs: ["global attributes"],
      desc: "Represents the name of a variable inside a mathematical expression or programming description.",
      code: `<p>The volume of a box is <var>l</var> &times; <var>w</var> &times; <var>h</var>.</p>`
    },
    {
      tag: "wbr", category: "Inline Text Semantics", type: "Void",
      attrs: ["global attributes"],
      desc: "Word Break Opportunity — marks where the browser may optionally wrap a very long word or URL.",
      code: `<p style="max-width:210px; border:1px dashed #94a3b8; padding:0.5rem;">\n  https://example.com/<wbr />very-long-segment/<wbr />explorer.html\n</p>`
    },

    // 7. Image and Multimedia (6)
    {
      tag: "area", category: "Image and Multimedia", type: "Void",
      attrs: ["shape", "coords", "href", "alt", "target"],
      desc: "Defines a clickable geometric hotspot inside an image map (<map>).",
      code: `<img src="${SVG_MAP_DEMO}" usemap="#demoMap" alt="Clickable shapes" />\n<map name="demoMap">\n  <area shape="rect" coords="10,15,110,85" href="#rect" alt="Rectangle" onclick="alert('Clicked Rectangle!'); return false;" />\n  <area shape="circle" coords="195,50,38" href="#circle" alt="Circle" onclick="alert('Clicked Circle!'); return false;" />\n</map>`
    },
    {
      tag: "audio", category: "Image and Multimedia", type: "Container",
      attrs: ["src", "controls", "autoplay", "loop", "muted", "preload"],
      desc: "Embeds playable sound content in a document via src or child <source> elements.",
      code: `<audio controls style="width:100%;">\n  <source src="${AUDIO_DEMO}" type="audio/wav" />\n  Your browser does not support audio playback.\n</audio>\n<p style="font-size:0.8rem; opacity:0.75;">Plays an offline synthesized WAV chime via data URL.</p>`
    },
    {
      tag: "img", category: "Image and Multimedia", type: "Void",
      attrs: ["src", "alt", "width", "height", "loading", "srcset"],
      desc: "Embeds an image into the document with descriptive alt text for accessibility and fallback display.",
      code: `<img src="${SVG_DEMO}" alt="Gradient SVG demo graphic" width="320" height="140" loading="lazy" style="border-radius:10px; max-width:100%;" />`
    },
    {
      tag: "map", category: "Image and Multimedia", type: "Container",
      attrs: ["name"],
      desc: "Container grouping clickable <area> hotspots overlaid onto an <img> via its usemap attribute.",
      code: `<img src="${SVG_MAP_DEMO}" usemap="#shapes" alt="Shape map" />\n<map name="shapes">\n  <area shape="rect" coords="10,15,110,85" href="#" alt="Rectangle" onclick="alert('Rectangle!'); return false;" />\n  <area shape="circle" coords="195,50,38" href="#" alt="Circle" onclick="alert('Circle!'); return false;" />\n</map>`
    },
    {
      tag: "track", category: "Image and Multimedia", type: "Void",
      attrs: ["kind", "src", "srclang", "label", "default"],
      desc: "Child of <audio> or <video> used to attach timed WebVTT subtitles, captions, descriptions, or chapter markers.",
      code: `<video controls width="320" poster="${SVG_DEMO}" preload="none" style="max-width:100%; background:#000; border-radius:8px;">\n  <track kind="subtitles" src="${VTT_DEMO}" srclang="en" label="English" default />\n  Video player with WebVTT subtitle track attached.\n</video>`
    },
    {
      tag: "video", category: "Image and Multimedia", type: "Container",
      attrs: ["src", "controls", "width", "height", "poster", "autoplay", "muted", "loop"],
      desc: "Embeds a native video player supporting multiple codec sources and timed caption tracks.",
      code: `<video controls width="340" poster="${SVG_DEMO}" preload="none" style="max-width:100%; border-radius:8px; background:#000;">\n  <track kind="captions" src="${VTT_DEMO}" srclang="en" label="English" />\n  Your browser does not support video playback.\n</video>`
    },

    // 8. Embedded Content (5)
    {
      tag: "embed", category: "Embedded Content", type: "Void",
      attrs: ["src", "type", "width", "height"],
      desc: "Embeds external content (such as PDF documents or interactive widgets) at a specified location.",
      code: `<embed type="image/svg+xml" src="${SVG_DEMO}" width="320" height="140" />`
    },
    {
      tag: "iframe", category: "Embedded Content", type: "Container",
      attrs: ["src", "srcdoc", "title", "width", "height", "sandbox", "loading"],
      desc: "Embeds another HTML document inside a nested browsing context frame.",
      code: `<iframe\n  title="Nested Demo Frame"\n  width="100%"\n  height="120"\n  style="border:2px solid #0284c7; border-radius:8px;"\n  srcdoc="<body style='font-family:sans-serif; padding:12px;'><strong>Hello from inside an &lt;iframe&gt;!</strong></body>"\n></iframe>`
    },
    {
      tag: "object", category: "Embedded Content", type: "Container",
      attrs: ["data", "type", "width", "height"],
      desc: "Embeds external resources (SVGs, PDFs, media) with nested HTML fallback if loading fails.",
      code: `<object data="${SVG_DEMO}" type="image/svg+xml" width="320" height="140">\n  <p>Fallback content shown if the object fails to load.</p>\n</object>`
    },
    {
      tag: "picture", category: "Embedded Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Responsive image wrapper offering multiple <source> alternatives chosen by viewport width, media query, or format.",
      code: `<picture>\n  <source srcset="${SVG_WIDE}" media="(min-width: 420px)" />\n  <img src="${SVG_SMALL}" alt="Responsive image demo" style="max-width:100%; border-radius:8px;" />\n</picture>`
    },
    {
      tag: "source", category: "Embedded Content", type: "Void",
      attrs: ["src", "srcset", "type", "media", "sizes"],
      desc: "Specifies candidate media resources for <picture>, <audio>, or <video> elements.",
      code: `<picture>\n  <source srcset="${SVG_WIDE}" type="image/svg+xml" />\n  <img src="${SVG_SMALL}" alt="Source demo" style="max-width:100%; border-radius:8px;" />\n</picture>`
    },

    // 9. SVG and MathML (2)
    {
      tag: "svg", category: "SVG and MathML", type: "Special",
      mdnUrl: "https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/svg",
      attrs: ["viewBox", "width", "height", "xmlns", "fill"],
      desc: "Root container defining a coordinate system for crisp, scalable 2D vector graphics rendered directly in HTML.",
      code: `<svg width="240" height="110" viewBox="0 0 240 110" role="img" aria-label="Vector shapes">\n  <rect x="8" y="8" width="224" height="94" rx="14" fill="#0f172a" stroke="#38bdf8" stroke-width="2" />\n  <circle cx="62" cy="55" r="28" fill="#38bdf8" />\n  <polygon points="135,28 168,82 102,82" fill="#f472b6" />\n  <rect x="178" y="34" width="38" height="42" rx="6" fill="#34d399" />\n</svg>`
    },
    {
      tag: "math", category: "SVG and MathML", type: "Special",
      mdnUrl: "https://developer.mozilla.org/en-US/docs/Web/MathML/Reference/Element/math",
      attrs: ["display", "xmlns"],
      desc: "Top-level MathML element used to render structured mathematical formulas natively in HTML.",
      code: `<math display="block" style="font-size:1.35rem;">\n  <mi>x</mi><mo>=</mo>\n  <mfrac>\n    <mrow><mo>&minus;</mo><mi>b</mi><mo>&PlusMinus;</mo><msqrt><msup><mi>b</mi><mn>2</mn></msup><mo>&minus;</mo><mn>4</mn><mi>a</mi><mi>c</mi></msqrt></mrow>\n    <mrow><mn>2</mn><mi>a</mi></mrow>\n  </mfrac>\n</math>`
    },

    // 10. Scripting (3)
    {
      tag: "canvas", category: "Scripting", type: "Container",
      attrs: ["width", "height"],
      desc: "Bitmap drawing surface rendered dynamically via JavaScript 2D Canvas API or WebGL.",
      code: `<canvas id="art" width="300" height="120" style="border:1px solid #94a3b8; border-radius:8px;"></canvas>\n<script>\n  const ctx = document.getElementById("art").getContext("2d");\n  ctx.fillStyle = "#0284c7";\n  ctx.fillRect(16, 20, 120, 80);\n  ctx.fillStyle = "#f43f5e";\n  ctx.beginPath();\n  ctx.arc(215, 60, 38, 0, Math.PI * 2);\n  ctx.fill();\n<\/script>`
    },
    {
      tag: "noscript", category: "Scripting", type: "Container",
      attrs: ["global attributes"],
      desc: "Defines fallback HTML displayed only when scripting is disabled or unsupported in the browser.",
      note: "Hidden whenever JavaScript is enabled (such as in this sandbox preview).",
      code: `<p>JavaScript is active in this preview, so <code>&lt;noscript&gt;</code> stays hidden.</p>\n<noscript>\n  <p>Please enable JavaScript to use interactive features.</p>\n</noscript>`
    },
    {
      tag: "script", category: "Scripting", type: "Container",
      attrs: ["src", "type", "defer", "async", "crossorigin"],
      desc: "Embeds executable client-side JavaScript or loads an external script/module file.",
      code: `<button id="counterBtn">Clicks: 0</button>\n<script>\n  let count = 0;\n  const btn = document.getElementById("counterBtn");\n  btn.addEventListener("click", () => {\n    count++;\n    btn.textContent = "Clicks: " + count;\n  });\n<\/script>`
    },

    // 11. Demarcating Edits (2)
    {
      tag: "del", category: "Demarcating Edits", type: "Container",
      attrs: ["cite", "datetime"],
      desc: "Represents a range of text removed from a document, ideal for version diffs and changelogs.",
      code: `<p>API endpoint: <del datetime="2026-12-01">/v1/users</del> <ins>/v2/users</ins></p>`
    },
    {
      tag: "ins", category: "Demarcating Edits", type: "Container",
      attrs: ["cite", "datetime"],
      desc: "Represents a range of text added to a document, often paired with <del>.",
      code: `<p>Release highlights: added <ins datetime="2026-12-17">live HTML sandbox preview</ins>.</p>`
    },

    // 12. Table Content (10)
    {
      tag: "caption", category: "Table Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Specifies the accessible title/caption of a table; must appear as the first child of <table>.",
      code: `<table>\n  <caption><strong>Semester SGPA Targets</strong></caption>\n  <thead><tr><th>Semester</th><th>Target</th></tr></thead>\n  <tbody>\n    <tr><td>5th Sem</td><td>&ge; 9.0</td></tr>\n    <tr><td>6th Sem</td><td>&ge; 9.0</td></tr>\n  </tbody>\n</table>`
    },
    {
      tag: "col", category: "Table Content", type: "Void",
      attrs: ["span", "style", "class"],
      desc: "Defines column properties inside a <colgroup> for applying shared column widths or background colors.",
      code: `<table>\n  <colgroup>\n    <col style="width:35%; background:rgba(2,132,199,0.12);" />\n    <col style="width:65%;" />\n  </colgroup>\n  <tr><th>Key</th><th>Description</th></tr>\n  <tr><td>Mode</td><td>Interactive Explorer</td></tr>\n</table>`
    },
    {
      tag: "colgroup", category: "Table Content", type: "Container",
      attrs: ["span"],
      desc: "Groups one or more <col> elements within a table to style entire columns at once.",
      code: `<table>\n  <colgroup>\n    <col span="1" style="background:rgba(99,102,241,0.14);" />\n    <col span="2" style="background:rgba(52,211,153,0.12);" />\n  </colgroup>\n  <tr><th>Plan</th><th>Storage</th><th>Price</th></tr>\n  <tr><td>Pro</td><td>100 GB</td><td>$9/mo</td></tr>\n</table>`
    },
    {
      tag: "table", category: "Table Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Root container for structured two-dimensional tabular data arranged into rows and columns.",
      code: `<table>\n  <thead><tr><th>Language</th><th>Role</th></tr></thead>\n  <tbody>\n    <tr><td>HTML</td><td>Structure</td></tr>\n    <tr><td>CSS</td><td>Styling</td></tr>\n    <tr><td>JS</td><td>Interactivity</td></tr>\n  </tbody>\n</table>`
    },
    {
      tag: "tbody", category: "Table Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Encapsulates the primary data rows (<tr>) comprising the body of a <table>.",
      code: `<table>\n  <thead><tr><th>Task</th><th>Status</th></tr></thead>\n  <tbody>\n    <tr><td>Build Explorer</td><td>Done</td></tr>\n    <tr><td>Push to GitHub</td><td>Next</td></tr>\n  </tbody>\n</table>`
    },
    {
      tag: "td", category: "Table Content", type: "Container",
      attrs: ["colspan", "rowspan", "headers"],
      desc: "Table data cell inside a <tr>; supports colspan and rowspan merging.",
      code: `<table>\n  <tr><th>Item</th><th>Qty</th><th>Cost</th></tr>\n  <tr><td>Notebook</td><td>2</td><td>$10</td></tr>\n  <tr><td colspan="2"><strong>Total</strong></td><td><strong>$10</strong></td></tr>\n</table>`
    },
    {
      tag: "tfoot", category: "Table Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Groups summary/footer rows (such as column totals) at the bottom of a table.",
      code: `<table>\n  <thead><tr><th>Expense</th><th>Amount</th></tr></thead>\n  <tbody>\n    <tr><td>Domain</td><td>$12</td></tr>\n    <tr><td>Hosting</td><td>$0</td></tr>\n  </tbody>\n  <tfoot><tr><td><strong>Total</strong></td><td><strong>$12</strong></td></tr></tfoot>\n</table>`
    },
    {
      tag: "th", category: "Table Content", type: "Container",
      attrs: ["scope", "colspan", "rowspan", "abbr"],
      desc: "Table header cell identifying a row or column group (use scope='col' or scope='row' for accessibility).",
      code: `<table>\n  <tr><th scope="col">Day</th><th scope="col">Topic</th></tr>\n  <tr><th scope="row">Mon</th><td>HTML Semantics</td></tr>\n  <tr><th scope="row">Tue</th><td>Forms &amp; Inputs</td></tr>\n</table>`
    },
    {
      tag: "thead", category: "Table Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Groups column header rows (<tr>) at the top of a <table>.",
      code: `<table>\n  <thead><tr><th>ID</th><th>User</th><th>Role</th></tr></thead>\n  <tbody><tr><td>1</td><td>Alex</td><td>Maintainer</td></tr></tbody>\n</table>`
    },
    {
      tag: "tr", category: "Table Content", type: "Container",
      attrs: ["global attributes"],
      desc: "Table row defining a horizontal line of <th> or <td> cells.",
      code: `<table>\n  <tr><th>Tag</th><th>Type</th></tr>\n  <tr><td>&lt;div&gt;</td><td>Container</td></tr>\n  <tr><td>&lt;br&gt;</td><td>Void</td></tr>\n</table>`
    },

    // 13. Forms (14)
    {
      tag: "button", category: "Forms", type: "Container",
      attrs: ["type", "disabled", "name", "value", "form"],
      desc: "Interactive clickable control used to submit forms, reset inputs, or run JavaScript actions.",
      code: `<button type="button" onclick="this.textContent = 'Clicked!'">Click Me</button>\n<button type="button" disabled>Disabled</button>`
    },
    {
      tag: "datalist", category: "Forms", type: "Container",
      attrs: ["id"],
      desc: "Provides native autocomplete suggestions connected to an <input> via matching list and id attributes.",
      code: `<label for="browser">Pick a browser:</label>\n<input list="browsers" id="browser" placeholder="Start typing..." />\n<datalist id="browsers">\n  <option value="Chrome"></option>\n  <option value="Firefox"></option>\n  <option value="Safari"></option>\n  <option value="Edge"></option>\n</datalist>`
    },
    {
      tag: "fieldset", category: "Forms", type: "Container",
      attrs: ["disabled", "form", "name"],
      desc: "Groups related form controls and labels inside a bordered container with an accessible <legend>.",
      code: `<fieldset>\n  <legend>Account Details</legend>\n  <label>Name: <input type="text" placeholder="Ada" /></label><br /><br />\n  <label>Email: <input type="email" placeholder="ada@example.com" /></label>\n</fieldset>`
    },
    {
      tag: "form", category: "Forms", type: "Container",
      attrs: ["action", "method", "enctype", "novalidate", "autocomplete"],
      desc: "Container for interactive controls that collects and submits user input (intercepted safely in this preview).",
      code: `<form style="display:grid; gap:0.6rem; max-width:300px;">\n  <input type="text" name="username" placeholder="Username" required />\n  <input type="email" name="email" placeholder="Email" required />\n  <button type="submit">Submit Form</button>\n</form>`
    },
    {
      tag: "input", category: "Forms", type: "Void",
      attrs: ["type", "name", "value", "placeholder", "required", "min", "max"],
      desc: "Versatile form control supporting text, email, password, number, date, color, range, checkbox, radio, file, and more.",
      code: `<div style="display:grid; gap:0.6rem; max-width:280px;">\n  <input type="text" placeholder="Text input" />\n  <input type="date" />\n  <label>Color: <input type="color" value="#38bdf8" /></label>\n  <label>Range: <input type="range" min="0" max="100" value="65" /></label>\n  <label><input type="checkbox" checked /> Subscribe</label>\n</div>`
    },
    {
      tag: "label", category: "Forms", type: "Container",
      attrs: ["for", "form"],
      desc: "Accessible text caption associated with a form control via matching for and id attributes (or wrapping the input).",
      code: `<label for="city">City Name:</label>\n<input id="city" type="text" placeholder="Enter city" />\n<br /><br />\n<label><input type="checkbox" /> Clicking this text toggles the checkbox</label>`
    },
    {
      tag: "legend", category: "Forms", type: "Container",
      attrs: ["global attributes"],
      desc: "Provides the caption/title rendered on the border of its parent <fieldset>.",
      code: `<fieldset>\n  <legend>Theme Preference</legend>\n  <label><input type="radio" name="t" checked /> Dark</label>\n  <label><input type="radio" name="t" /> Light</label>\n</fieldset>`
    },
    {
      tag: "meter", category: "Forms", type: "Container",
      attrs: ["value", "min", "max", "low", "high", "optimum"],
      desc: "Displays a scalar measurement within a known range (e.g., disk usage, battery, password strength).",
      code: `<label for="disk">Storage Usage (72%):</label><br />\n<meter id="disk" min="0" max="100" low="35" high="80" optimum="20" value="72" style="width:240px;">72%</meter>`
    },
    {
      tag: "optgroup", category: "Forms", type: "Container",
      attrs: ["label", "disabled"],
      desc: "Groups related <option> elements under a labeled non-selectable heading inside a <select> dropdown.",
      code: `<select aria-label="Tech stack">\n  <optgroup label="Frontend">\n    <option>HTML</option>\n    <option>CSS</option>\n  </optgroup>\n  <optgroup label="Backend">\n    <option>Node.js</option>\n    <option>Python</option>\n  </optgroup>\n</select>`
    },
    {
      tag: "option", category: "Forms", type: "Container",
      attrs: ["value", "selected", "disabled", "label"],
      desc: "Defines an individual choice inside <select>, <optgroup>, or <datalist>.",
      code: `<select name="tier">\n  <option value="free">Free</option>\n  <option value="pro" selected>Pro (Default)</option>\n  <option value="ent" disabled>Enterprise (Soon)</option>\n</select>`
    },
    {
      tag: "output", category: "Forms", type: "Container",
      attrs: ["name", "for", "form"],
      desc: "Displays the dynamic result of a calculation or user interaction.",
      code: `<form oninput="sum.value = Number(a.value) + Number(b.value)">\n  <input id="a" type="number" value="12" style="width:65px;" /> +\n  <input id="b" type="number" value="30" style="width:65px;" /> =\n  <strong><output name="sum" for="a b">42</output></strong>\n</form>`
    },
    {
      tag: "progress", category: "Forms", type: "Container",
      attrs: ["value", "max"],
      desc: "Displays a progress indicator bar showing completion status of a task.",
      code: `<label for="dl">Download progress (68%):</label><br />\n<progress id="dl" value="68" max="100" style="width:240px;">68%</progress>`
    },
    {
      tag: "select", category: "Forms", type: "Container",
      attrs: ["name", "multiple", "size", "required", "disabled"],
      desc: "Provides a dropdown selection menu containing <option> or <optgroup> items.",
      code: `<label for="lang">Language:</label>\n<select id="lang">\n  <option value="en">English</option>\n  <option value="hi">Hindi</option>\n  <option value="ja">Japanese</option>\n</select>`
    },
    {
      tag: "textarea", category: "Forms", type: "Container",
      attrs: ["name", "rows", "cols", "placeholder", "maxlength", "readonly"],
      desc: "Multi-line plain-text input box for comments, notes, bios, or messages.",
      code: `<label for="msg">Message:</label><br />\n<textarea id="msg" rows="4" cols="34" placeholder="Write multi-line text here..."></textarea>`
    },

    // 14. Interactive Elements (3)
    {
      tag: "details", category: "Interactive Elements", type: "Container",
      attrs: ["open", "name"],
      desc: "Native expandable disclosure/accordion widget toggled open and closed with zero JavaScript.",
      code: `<details>\n  <summary>Click to expand FAQ answer</summary>\n  <p><code>&lt;details&gt;</code> works natively in modern browsers without JS!</p>\n</details>`
    },
    {
      tag: "dialog", category: "Interactive Elements", type: "Container",
      attrs: ["open"],
      desc: "Native modal or non-modal dialog box controlled via .showModal(), .show(), and .close().",
      code: `<dialog id="modal" style="border:1px solid #0284c7; border-radius:10px; padding:1.1rem;">\n  <h3 style="margin-top:0;">Native Modal Dialog</h3>\n  <p>Built right into HTML5 — press Esc or click Close.</p>\n  <button onclick="document.getElementById('modal').close()">Close</button>\n</dialog>\n<button onclick="document.getElementById('modal').showModal()">Open Dialog Modal</button>`
    },
    {
      tag: "summary", category: "Interactive Elements", type: "Container",
      attrs: ["global attributes"],
      desc: "Visible clickable heading that controls the open/closed state of its parent <details> element.",
      code: `<details open>\n  <summary><strong>System Requirements</strong></summary>\n  <p>Any modern web browser with HTML5 support.</p>\n</details>`
    },

    // 15. Web Components (2)
    {
      tag: "slot", category: "Web Components", type: "Container",
      attrs: ["name"],
      desc: "Placeholder inside a Web Component's Shadow DOM where light-DOM markup is projected.",
      code: `<custom-badge>\n  <span slot="label">Live Web Component Slot!</span>\n</custom-badge>\n<script>\n  customElements.define("custom-badge", class extends HTMLElement {\n    constructor() {\n      super();\n      this.attachShadow({ mode: "open" }).innerHTML =\n        '<span style="display:inline-block;padding:6px 12px;border-radius:999px;background:#6366f1;color:#fff;font-weight:600;"><slot name="label">Default</slot></span>';\n    }\n  });\n<\/script>`
    },
    {
      tag: "template", category: "Web Components", type: "Container",
      attrs: ["shadowrootmode"],
      desc: "Holds inert HTML fragments that are not rendered until cloned and inserted into the DOM via JavaScript.",
      code: `<template id="chip-tpl">\n  <span style="display:inline-block;margin:4px;padding:4px 10px;border-radius:6px;background:#0284c7;color:#fff;"></span>\n</template>\n<div id="mount"></div>\n<script>\n  const tpl = document.getElementById("chip-tpl");\n  ["HTML", "CSS", "JS"].forEach(text => {\n    const node = tpl.content.cloneNode(true);\n    node.querySelector("span").textContent = text;\n    document.getElementById("mount").appendChild(node);\n  });\n<\/script>`
    }
  ];

  window.HTML_TAGS = HTML_TAGS;
})();
