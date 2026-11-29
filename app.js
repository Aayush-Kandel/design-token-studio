const DEFAULTS = {
  primary: '#3774d6',
  bg: '#050608',
  surface: '#111827',
  text: '#e2e4e8',
  radius: '10',
  gap: '14',
  pad: '14',
  fontSize: '16',
  scale: '1.25',
  lineHeight: '1.5',
  font: 'sans',
  shadowX: '0',
  shadowY: '6',
  shadowBlur: '16',
  shadowAlpha: '0.3',
  border: '1'
};

const FONTS = {
  sans: 'system-ui, sans-serif',
  serif: 'Georgia, serif',
  mono: 'monosspace'
};

const STORE_KEY = 'dts-themes';

const PRESETS = {
  midnight: {
    primary: '#3774d6', 
    bg: '#050608', 
    surface: '#111827', 
    text: '#e2e4e8' 
  },
  
  paper: {
    primary: '#2563eb', 
    bg: '#f8fafc', 
    surface: '#ffffff', 
    text: '#0f172a'
  },

  forest: {
    primary: '#22c55e', 
    bg: '#07110b', 
    surface: '#0f2217', 
    text: '#e2f5e9'
  },

  sunset:{
    primary: '#f59e0b', 
    bg: '#160b09', 
    surface: '#261510', 
    text: '#fdf2ec'
  }
};

const getSaved = () => JSON.parse(localStorage.getItem(STORE_KEY) || '{}');

const lum = (hex) => [1, 3, 5]
  .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .reduce((sum, c, idx) => sum + c * [0.3, 0.6, 0.1][idx], 0);

const randHex = () => '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6,'0');

const shade = (hex, amt) => '#' + [1,3,5]
  .map((i) => parseInt(hex.slice(i, i+2), 16)+ amt)
  .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(1, '0'))
  .join('');


class TokenStudio extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.data = { ...DEFAULTS };
    this.fmt = 'css';
  }

  connectedCallback() {
    const s = this.shadowRoot;
    s.innerHTML = `
      <style>
        * { box-sizing: border-box; }

        :host {
          --primary: #3774d6;
          --primary-fg: #ffffff;
          --bg: #050608;
          --surface: #111827;
          --text: #e2e4e8;
          --radius: 10px;
          --gap: 14px;
          --pad: 14px;
          display: block;
          max-width: 1020px;
          margin: 0 auto;
          padding: 32px 24px;
          font-family: system-ui sans-serif;
          background: var(--bg);
          color: var(--text);
        }

        .layout
        {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 24px;
          align-items: start;
        }

        @media (max-width: 760px)
        {
          .layout 
          {
            grid-template-columns: 1fr;
          }
        }


        [hidden]{
          display:none !important;
        }

        nav { 
          display: flex;
          flex-wrap: wrap;
          gap: 8px; 
          margin-bottom: 20px;
        }

        #random-btn {
          margin-left: auto;
        }

        #random-btn, #reset-btn{
          border-color: color-mix(in srgb, var(--text) 30%, transparent);
        }

        button {
          padding: 8px 14px;
          border: 1px solid var(--primary);
          background: none;
          color: inherit;
          border-radius: var(--radius);
          cursor: pointer;
        }

        button.active, #copy-btn { background: var(--primary); color: var(--primary-fg); }

        .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--gap); }

        .card {
          padding: var(--pad);
          background: var(--surface);
          border: 1px solid color-mix(in srgb, var(--text) 20%, transparent);
          border-radius: var(--radius);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        pre { 
          margin: 0;
          background: color-mix(in srgb, var(--text) 8%, var(--bg)); 
          border: 1px solid color-mix(in srgb, var(--text) 15%, transparent);
          padding: 14px; 
          border-radius: calc(var(--radius) * 0.75); 
          font-family: monospace;
          font-size: 13px;
          line-height: 1.5;
          overflow-x: auto; 
        }

        .export-bar, .tabs{
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap:6px;
        }

        hr { 
          border: 0; 
          border-top: 1px solid color-mix(in srgb, var(--text) 20%, transparent); 
          margin: 20px 0; 
        }

        .row { 
          display:flex;
          gap: var(--gap);
          margin-top: var(--gap);
        }
        
        .tag 
        { 
          background: var(--primary); 
          color: var(--primary-fg); 
          padding: 2px 8px; 
          border-radius: 99px; 
          font-size: 12px; 
          width: fit-content; 
        }

        .ghost { border-color: transparent; }

        input[type="text"], select {
          flex: 1;
          padding: 8px;
          border-radius: var(--radius);
          border: 1px solid color-mix(in srgb, var(--text) 25%, transparent);
          background: var(--surface);
          color: inherit;
          font: inherit;
        }

        .preview{
          font-family: var(--font, system-ui, sans-serif);
          font-size: var(--font-size, 16px);
          line-height: var(--line-height, 1.5);
        }

        .preview h3{
          margin:0;
          font-size: calc(var(--font-size, 16px) * var(--scale, 1.25));
        }

        .preview .card {
          border-width: var(--border, 1px);
          box-shadow: var(--shadow, none);
        }

        .preview .alert {
          border-width: var(--border, 1px);
        }

        .saved-list{
          display: flex;
          flex-direction: column;
          gap:8px;
          margin-top: var(--gap);
        }

        .saved-item {
          display: flex;
          gap: 8px;
        }

        .saved-item button:first-child {
          flex:1;
          text-align: left;
        }

        .del-btn {
          border-color: #dc2626;
          color: #dc2626;
        }

        .muted {
          opacity: 0.6;
          font-size: 13px;
        }

        .contrast {
          flex-direction: row;
          justify-content: space-between;
          align-items: center;
          margin-top: var(--gap);
        }

        button:hover {
          opacity: 0.85;
        }

        button:focus-visible, input:focus-visible, select:focus-visible {
          outline: 2px solid var(--primary);
          outline-offset: 2px;
        }

        select {
          background: var(--bg);
        }

        input[type="range"]{
          width: 100%;
          accent-color: var(--primary);
          cursor: pointer;
        }

        input[type="color"]{
          width: 100%;
          height: 36px;
          border: 0;
          padding: 0;
          background: none;
          cursor: pointer;
        }

        .preview-title{
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          opacity: 0.6;
          marigin-bottom: 10px;
        }

        .alert{
          margin-top: var(--gap);
          padding: 12px 14px;
          border-radius: var(--radius);
          border: 1px solid var(--primary);
          background: color-mix(in srgb, var(--primary) 15%, var(--surface));
        }

        .shades{
          display:grid;
          grid-template-columns: repeat(5,1fr);
          gap:6px;
          margin-top: var(--gap);
        }

        .shade{
          padding: 14px 4px;
          border-radius: calc(var(--radius) * 0.75);
          font-size:11px;
          font-family: monospace;
          text-align: center;
          cursor: pointer;
          user-select: none;
        }

      </style>

      <h2>Design Token Studio</h2>
      <nav>
        <button id="b-palette" class="active">Palette</button>
        <button id="b-layout">Layout</button>
        <button id="b-type">Type</button>
        <button id="b-shadow">Shadows</button>
        <button id="b-presets">Presets</button>
        <button id="b-export">Export</button>
        <button id="random-btn">Randomize</button>
        <button id="reset-btn">Reset</button>
      </nav>

      <div class="layout">
        <div>
          <div id="p-palette">
            <div class="grid">
              <label class="card">Primary <input type="color" id="primary"></label>
              <label class="card">Background <input type="color" id="bg"></label>
              <label class="card">Surface <input type="color" id="surface"></label>
              <label class="card">Text <input type="color" id="text"></label>
            </div>

            <div class="card contrast">
              <span>Contrast (Text / Bg)</span>
              <span id="contrast-badge" class="tag"></span>
            </div>

            <div class="shades">
              <div class="shade"></div>
              <div class="shade"></div>
              <div class="shade"></div>
              <div class="shade"></div>
              <div class="shade"></div>
            </div>
          </div>

          <div id="p-layout" class="grid" hidden>
            <label class="card"><span>Radius (<span id="rad-num">10</span>px)</span>
              <input type="range" id="radius" min="0" max="32" value="10">
            </label>

            <label class="card"><span>Gap (<span id="gap-num">14</span>px)</span>
              <input type="range" id="gap" min="4" max="48" value="14">
            </label>

            <label class = "card"><span>Padding (<span id="pad-num">14</span>px)</span>
              <input type="range" id="pad" min="8" max="32" value="14">
            </label>

          </div>

          <div id = "p-type" class = "grid" hidden>
            <label class = "card"><span>Font Size (<span id="fs-num">16</span>px)</span>
              <input type="range" id="fontSize" min="14" max="20" value="16">
            </label>

            <label class="card"><span>Heading Scale (<span id="scale-num">1.25</span>x)</span>
              <input type="range" id="scale" min="1.15" max="1.5" step="0.05" value="1.25">
            </label>

            <label class="card"><span>Line Height (<span id="lh-num">1.5</span>)</span>
              <input type="range" id="lineHeight" min="1.2" max="2.0" step="0.1" value="1.5">
            </label>

            <label class = "card"><span>Font Family</span>
              <select id = "font">
                <option value="sans">Sans-serif</option>
                <option value="serif">Serif</option>
                <option value="mono">Monospace</option>
              </select>
            </label>
          </div>

          <div id="p-shadow" class="grid" hidden>
            <label class = "card"><span>Shadow X (<span id="sx-num">0</span>px)</span>
              <input type="range" id="shadowX" min = "-20" max = "20" value="0">
            </label>
 
            <label class="card"><span>Shadow Y (<span id="sy-num">6</span>px)</span>
              <input type="range" id="shadowY" min="-20" max="20" value="6">
            </label>

            <label class="card"><span>Blur (<span id="sb-num">16</span>px)</span>
              <input type="range" id="shadowBlur" min="0" max="48" value="16">
            </label>

            <label class = "card"><span>Opacity (<span id="sa-num">0.3</span>)</span>
              <input type="range" id="shadowAlpha" min="0" max="1" step="0.05" value="0.3">
            </label>

            <label class="card"><span>Border (<span id="bd-num">1</span>px)</span>
              <input type="range" id="border" min="0" max="6" value="1">
            </label>
          </div>

          // <div class = "row">
          //   <input type="text" id = "theme-name" placeholder="Your theme name...">
          //   <button id= "save-btn" class="active">Save</button>
          // </div>



          <div id = "p-presets" hidden>
            <div class = "grid">
              <button data-preset="midnight">Midnight</button>
              <button data-preset="paper">Paper Light</button>
              <button data-preset="forest">Forest</button>
              <button data-preset="sunset">Sunset</button>
            </div>

            <div class="row">
              <input type="text" id = "theme-name" placeholder="Your theme name...">
              <button id= "save-btn" class="active">Save</button>
            </div>

            <div id="saved-list" class="saved-list"></div>
          </div>

          <div id="p-export" class="card" hidden>
            <div class="export-bar">
              <div class="tabs">
                <button data-fmt="css" class="active">CSS</button>
                <button data-fmt="json">JSON</button>
                <button data-fmt="tw">Tailwind</button>
              </div>
              <button id="copy-btn">Copy</button>
            </div>
            <pre id="css-out"></pre>
          </div>
        </div>

        <div class="preview">
          <div class="preview-title">Live Preview</div>
          <div class="card">
            <span class="tag">Badge</span>
            <strong>Card Title</strong>
            <span>Preview updates live as you tweak tokens.</span>
          </div>

          <div class="row">
            <button class="active">Primary</button>
            <button>Secondary</button>
            <button class="ghost">Ghost</button>
          </div>

          <div class="row">
            <input type="text" placeholder="Type something...">
            <button class="active">Send</button>
          </div>

          <div class="alert">Alert: Check border, tint, and text contrast.</div>
        </div>
      </div>
    `;

    const panels = [
      s.getElementById('p-palette'), 
      s.getElementById('p-layout'), 
      s.getElementById('p-type'), 
      s.getElementById('p-shadow'), 
      s.getElementById('p-presets'), 
      s.getElementById('p-export')
    ];

    const buttons = [
      s.getElementById('b-palette'), 
      s.getElementById('b-layout'), 
      s.getElementById('b-type'), 
      s.getElementById('b-shadow'), 
      s.getElementById('b-presets'), 
      s.getElementById('b-export')
    ];

    buttons.forEach((btn, idx) => {
      btn.onclick = () => {
        panels.forEach((p, i) => { p.hidden = i !== idx; });
        buttons.forEach((b, i) => { b.className = ['', 'active'][Number(i === idx)]; });
      };
    });

    Object.keys(DEFAULTS).forEach((id) => {
      s.getElementById(id).oninput = (e) => {
        this.data[id] = e.target.value;
        this.updateUI();
      };
    });


    const fmtBtns = s.querySelectorAll('[data-fmt]');
    fmtBtns.forEach((btn) => {
      btn.onclick = () => {
        this.fmt = btn.dataset.fmt;
        fmtBtns.forEach((b) => {
          b.className = ['', 'active'][Number(b === btn)];
        });
        this.updateUI();
      };
    });

    const copyBtn = s.getElementById('copy-btn');
    copyBtn.onclick = () => {
      navigator.clipboard.writeText(s.getElementById('css-out').textContent);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
      }, 1000);
    }


    s.getElementById('random-btn').onclick = () => {
      Object.assign(this.data, {primary: randHex(), bg: randHex(), surface: randHex(), text: randHex()});
      this.syncInputs();
    };

    s.getElementById('reset-btn').onclick = () => {
      this.data = {  ...DEFAULTS };
      this.syncInputs();
    };

    s.querySelectorAll('.shade').forEach((box) =>{
      box.onclick = () => {
        navigator.clipboard.writeText(box.dataset.hex);
        box.textContent = 'Copied!';
        setTimeout(() => {
          box.textContent = box.dataset.hex;
        }, 800);
      };
    });

    s.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.onclick = () => {
        Object.assign(this.data, PRESETS[btn.dataset.preset]);
        this.syncInputs();
      };
    });

    s.getElementById('save-btn').onclick = () => {
      const name = s.getElementById('theme-name').value.trim();
      name && this.saveTheme(name);
    };

    s.getElementById('theme-name').onkeydown = (e) => {
      e.key === 'Enter' && s.getElementById('save-btn').click();
    };

    this.renderSaved();
    this.syncInputs();
  }

  syncInputs(){
    Object.entries(this.data).forEach(([id, val]) => {
      this.shadowRoot.getElementById(id).value = val;
    });
    this.updateUI();
  }

  saveTheme(name) {
    const saved = getSaved();
    saved[name] = {...this.data};
    localStorage.setItem(STORE_KEY, JSON.stringify(saved));
    this.shadowRoot.getElementById('theme-name').value = '';
    this.renderSaved();
  }

  renderSaved() {
    const saved = getSaved();
    const list = this.shadowRoot.getElementById('saved-list');

    list.innerHTML = Object.keys(saved).map((name) => `
      <div class = "saved-item">
        <button data-load="${name}">${name}</button>
        <button class="del-btn" data-del="${name}">x</button>
      </div>
    `).join('') || '<span class="muted">No saved themes yet.</span>';

    list.querySelectorAll('[data-load]').forEach((btn) => {
      btn.onclick = () => {
        this.data = { ...DEFAULTS, ...saved[btn.dataset.load] };
        this.syncInputs();
      };
    });

    list.querySelectorAll('[data-del]').forEach((btn) => {
      btn.onclick = () => {
        delete saved[btn.dataset.del];
        localStorage.setItem(STORE_KEY, JSON.stringify(saved));
        this.renderSaved();
      };
    });
  }

  updateUI() {
    const d = this.data;
    const s = this.shadowRoot;
    const fg = ['#000000', '#ffffff'][Number(lum(d.primary) < 0.5)];

    ['primary', 'bg', 'surface', 'text'].forEach((k) => this.style.setProperty(`--${k}`, d[k]));
    document.body.style.background = d.bg;
    document.body.style.margin = '0';
    
    this.style.setProperty('--primary-fg', fg);
    this.style.setProperty('--radius', d.radius + 'px');
    this.style.setProperty('--gap', d.gap + 'px');
    this.style.setProperty('--pad', d.pad + 'px');
    this.style.setProperty('--font-size', d.fontSize + 'px');
    this.style.setProperty('--scale', d.scale);
    this.style.setProperty('--line-height', d.lineHeight);
    
    const shadow = `${d.shadowX}px ${d.shadowY}px ${d.shadowBlur}px rgba(0, 0, 0, ${d.shadowAlpha})`;
    this.style.setProperty('--font', FONTS[d.font]);
    this.style.setProperty('--shadow', shadow);
    this.style.setProperty('--border', d.border + 'px');

    const [l1, l2] = [lum(d.text), lum(d.bg)];
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const score = Number(ratio >= 3) + Number(ratio >= 4.5) + Number(ratio >= 7);

    const badge = s.getElementById('contrast-badge');
    badge.textContent = `${ratio.toFixed(2)}:1 ${['Fail', 'AA Large', 'AA', 'AAA'][score]}`;
    badge.style.background = ['#dc2626', '#ca8a04', '#16a34a', '#16a34a'][score];
    badge.style.color = '#fff';

    const boxes = s.querySelectorAll('.shade');
    [60, 30, 0, -30, -60].forEach((amt, i) => {
      const hex = shade(d.primary, amt);
      boxes[i].dataset.hex = hex;
      boxes[i].style.background = hex;
      boxes[i].style.color = ['#000', '#fff'][Number(lum(hex) < 0.5)];
      boxes[i].textContent = hex;
    });

    s.getElementById('rad-num').textContent = d.radius;
    s.getElementById('gap-num').textContent = d.gap;
    s.getElementById('pad-num').textContent = d.pad;
    s.getElementById('fs-num').textContent = d.fontSize;
    s.getElementById('scale-num').textContent = d.scale;
    s.getElementById('lh-num').textContent = d.lineHeight;
    s.getElementById('sx-num').textContent = d.shadowX;
    s.getElementById('sy-num').textContent = d.shadowY;
    s.getElementById('sb-num').textContent = d.shadowBlur;
    s.getElementById('sa-num').textContent = d.shadowAlpha;
    s.getElementById('bd-num').textContent = d.border;

    const formats = {
      css: `:root {
  --primary: ${d.primary};
  --primary-fg: ${fg};
  --bg: ${d.bg};
  --surface: ${d.surface};
  --text: ${d.text};
  --radius: ${d.radius}px;
  --gap: ${d.gap}px;
  --pad: ${d.pad}px;
  --font-size: ${d.fontSize}px;
  --scale: ${d.scale};
  --line-height: ${d.lineHeight};
  --font: ${FONTS[d.font]};
  --shadow: ${shadow};
  --border: ${d.border}px;
}`,
      json: JSON.stringify({
        primary: d.primary,
        primaryFg: fg,
        bg: d.bg,
        surface: d.surface,
        text: d.text,
        radius: d.radius + 'px',
        gap: d.gap + 'px',
        pad: d.pad + 'px',
        fontSize: d.fontSize + 'px',
        scale: d.scale,
        lineHeight: d.lineHeight,
        font: FONTS[d.font],
        shadow,
        border: d.border + 'px'
      }, null, 2),
      tw: `@theme {
  --color-primary: ${d.primary};
  --color-primary-fg: ${fg};
  --color-bg: ${d.bg};
  --color-surface: ${d.surface};
  --color-text: ${d.text};
  --radius-base: ${d.radius}px;
  --spacing-gap: ${d.gap}px;
  --spacing-pad: ${d.pad}px;
  --text-base: ${d.fontSize}px;
  --leading-base: ${d.lineHeight};
  --font-main: ${FONTS[d.font]};
  --shadow-card: ${shadow};
  --border-width: ${d.border}px;
}`
    };
    s.getElementById('css-out').textContent = formats[this.fmt];

  }
}

customElements.define('token-studio', TokenStudio);
document.body.append(document.createElement('token-studio'));