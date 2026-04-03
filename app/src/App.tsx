import { NavLink, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import MarkdownIt from 'markdown-it';
import { DIAGRAMS } from './diagrams';
import './App.css';

type Difficulty = 'beginner' | 'intermediate' | 'advanced';

type ArticleMeta = {
  slug: string;
  title: string;
  category: string;
  tags: string[];
  icon: string;
  path: string;
  panic?: boolean;
  bigType?: boolean;
  prereqs?: string[];
  next?: string[];

  // Feature #5 metadata
  minutes?: number;
  difficulty?: Difficulty;
  materials?: string[];
};

type IconName =
  | 'bolt'
  | 'droplet'
  | 'flame'
  | 'tent'
  | 'bio'
  | 'sprout'
  | 'map'
  | 'bag'
  | 'list'
  | 'note'
  | 'wrench'
  | 'gear'
  | 'book';

function Icon({ name }: { name: IconName | string }) {
  const n = String(name);
  return <span className={`ico ico-${n}`} aria-hidden />;
}

type NavItem = { to: string; icon: string; label: string; end?: boolean };
type NavCategoryDef = { label: string; icon: string; items: NavItem[] };

function NavCategory({ label, icon, items }: NavCategoryDef) {
  const [open, setOpen] = useState(() => {
    try {
      const saved = localStorage.getItem(`nav_${label}`);
      return saved === '1';
    } catch { return false; }
  });

  useEffect(() => {
    try { localStorage.setItem(`nav_${label}`, open ? '1' : '0'); } catch {}
  }, [open, label]);

  return (
    <div className="navCategory">
      <button className={`navCategoryHeader ${open ? 'open' : ''}`} onClick={() => setOpen(!open)}>
        <Icon name={icon} />
        <span>{label}</span>
        <span className="navCategoryArrow">{open ? '▾' : '▸'}</span>
      </button>
      {open && (
        <div className="navCategoryItems">
          {items.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `navItem navItemChild ${isActive ? 'active' : ''}`}>
              <Icon name={item.icon} /> {item.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

const NAV_CATEGORIES: NavCategoryDef[] = [
  {
    label: 'Knowledge',
    icon: 'book',
    items: [
      { to: '/', icon: 'book', label: 'Library', end: true },
      { to: '/quick', icon: 'bolt', label: 'Quick Index' },
      { to: '/panic', icon: 'bolt', label: 'Panic Mode' },
      { to: '/pdfs', icon: 'book', label: 'PDF Vault' },
      { to: '/flashcards', icon: 'note', label: 'Flashcards' },
      { to: '/diagrams', icon: 'wrench', label: 'Diagrams' },
      { to: '/paths', icon: 'sprout', label: 'Paths' },
    ],
  },
  {
    label: 'Ops & Planning',
    icon: 'list',
    items: [
      { to: '/checklists', icon: 'list', label: 'Checklists' },
      { to: '/notes', icon: 'note', label: 'Notes' },
      { to: '/par', icon: 'list', label: 'Minimums' },
      { to: '/scavenging', icon: 'bag', label: 'Scavenging' },
    ],
  },
  {
    label: 'Supplies',
    icon: 'bag',
    items: [
      { to: '/inventory', icon: 'bag', label: 'Inventory' },
      { to: '/pantry', icon: 'bag', label: 'Pantry' },
      { to: '/packs', icon: 'bag', label: 'Packs' },
    ],
  },
  {
    label: 'Resources',
    icon: 'bolt',
    items: [
      { to: '/water', icon: 'droplet', label: 'Water Ops' },
      { to: '/fuel', icon: 'flame', label: 'Fuel' },
      { to: '/power', icon: 'bolt', label: 'Power' },
    ],
  },
  {
    label: 'Food & Farm',
    icon: 'sprout',
    items: [
      { to: '/planting', icon: 'sprout', label: 'Planting' },
      { to: '/forage', icon: 'sprout', label: 'Forage' },
      { to: '/livestock', icon: 'sprout', label: 'Livestock' },
      { to: '/cooking', icon: 'flame', label: 'Cooking' },
    ],
  },
  {
    label: 'Equipment',
    icon: 'wrench',
    items: [
      { to: '/parts', icon: 'gear', label: 'Parts' },
      { to: '/maintenance', icon: 'wrench', label: 'Maintenance' },
    ],
  },
  {
    label: 'Tools',
    icon: 'wrench',
    items: [
      { to: '/tools', icon: 'wrench', label: 'Livestock Calculator' },
    ],
  },
  {
    label: 'Health',
    icon: 'bio',
    items: [
      { to: '/illness', icon: 'bio', label: 'Illness' },
    ],
  },
  {
    label: 'Comms',
    icon: 'note',
    items: [
      { to: '/radio', icon: 'note', label: 'Radio Log' },
      { to: '/wifi', icon: 'gear', label: 'Wifi Log' },
    ],
  },
];

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="crt">
      <div className="app">
        <aside className="sidebar">
          <div className="brand">
            <div className="brandTitle">WASTELAND GUIDE</div>
            <div className="brandSub">offline field manual</div>
          </div>

          <nav className="nav">
            {/* Top-level standalone items */}
            <NavLink to="/maps" className={({ isActive }) => `navItem ${isActive ? 'active' : ''}`}>
              <Icon name="map" /> Maps
            </NavLink>
            <NavLink to="/alerts" className={({ isActive }) => `navItem ${isActive ? 'active' : ''}`}>
              <Icon name="bolt" /> Alerts
            </NavLink>

            <div className="navDivider" />

            {/* Collapsible categories */}
            {NAV_CATEGORIES.map(cat => (
              <NavCategory key={cat.label} {...cat} />
            ))}

            <div className="navDivider" />

            {/* Bottom standalone items */}
            <NavLink to="/settings" className={({ isActive }) => `navItem ${isActive ? 'active' : ''}`}>
              <Icon name="gear" /> Settings
            </NavLink>
          </nav>

          <div className="sidebarFooter">
            <div className="tiny">TIP: Use Search in Library. Everything is local.</div>
          </div>
        </aside>

        <main className="main">
          <header className="topbar">
            <div className="topbarLeft">STATUS: <span className="ok">OPERATIONAL</span></div>
            <div className="topbarRight">MODE: OFFLINE</div>
          </header>

          <div className="content">{children}</div>
        </main>
      </div>
    </div>
  );
}

function QuickIndex() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Array<{ id: string; title: string; tags: string[]; actions: Array<{ type: 'open' | 'route'; label: string; target: string }> }>>([]);
  const [q, setQ] = useState('');

  useEffect(() => {
    window.wsg.quickIndex.list().then(setItems);
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter(i => (`${i.title} ${(i.tags||[]).join(' ')}`.toLowerCase().includes(needle)));
  }, [items, q]);

  function run(a: { type: 'open' | 'route'; target: string }) {
    if (a.type === 'open') navigate(`/library/${a.target}`);
    else navigate(a.target);
  }

  return (
    <section>
      <div className="panelHeader">
        <div>
          <div className="kicker">FAST LAUNCH</div>
          <h1>Quick Index</h1>
        </div>
        <div className="controls">
          <input className="input" placeholder="Search situations…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      <div className="stack">
        {filtered.map(i => (
          <div key={i.id} className="cardWide">
            <div className="cardTitle">{i.title}</div>
            <div className="pillRow" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
              {(i.actions || []).map(a => (
                <button key={a.label} className="btn" onClick={() => run(a)}>
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function PanicHub() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<ArticleMeta[]>([]);

  useEffect(() => {
    window.wsg.content.listArticles().then((all) => {
      setArticles(all.filter((a: any) => a.panic));
    });
  }, []);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <div className="kicker">HIGH STRESS / LOW TIME</div>
          <h1>Panic Mode</h1>
        </div>
        <div className="tiny">Giant type + minimal steps. Toggle “Stress Mode” inside guides.</div>
      </div>

      <div className="grid">
        {articles.map(a => (
          <button key={a.slug} className="card" onClick={() => navigate(`/library/${a.slug}`)}>
            <div className="cardIcon"><Icon name={a.icon} /></div>
            <div className="cardTitle">{a.title}</div>
            <div className="cardMeta">{a.category}</div>
          </button>
        ))}
      </div>
    </section>
  );
}

function Library() {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<ArticleMeta[]>([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('ALL');
  const [results, setResults] = useState<Array<{ slug: string; title: string; category: string; snippet: string; score: number }>>([]);

  // Feature #5 filters
  const [timeBucket, setTimeBucket] = useState<'ANY' | 'LT30' | '30TO60' | 'GT60'>('ANY');
  const [difficulty, setDifficulty] = useState<'ANY' | Difficulty>('ANY');
  const [noTools, setNoTools] = useState(false);
  const [materialNeedle, setMaterialNeedle] = useState('');

  useEffect(() => {
    window.wsg.content.listArticles().then(setArticles);
  }, []);

  const categories = useMemo(() => {
    const set = new Set(articles.map(a => a.category));
    return ['ALL', ...Array.from(set).sort()];
  }, [articles]);

  useEffect(() => {
    // Offline FTS search (falls back to browse when q empty)
    window.wsg.search.query(q, { limit: 40, category: cat === 'ALL' ? null : cat }).then(setResults);
  }, [q, cat]);

  const filtered = useMemo(() => {
    // Base list: use FTS results when searching, otherwise show all articles.
    const needle = q.trim();
    let base: ArticleMeta[];
    if (!needle) {
      base = articles;
    } else {
      const bySlug = new Map(articles.map(a => [a.slug, a]));
      base = results.map(r => bySlug.get(r.slug)).filter(Boolean) as ArticleMeta[];
    }

    // Apply Feature #5 filters on top.
    const matNeedle = materialNeedle.trim().toLowerCase();

    return base.filter(a => {
      if (cat !== 'ALL' && a.category !== cat) return false;

      if (difficulty !== 'ANY') {
        if ((a.difficulty || 'beginner') !== difficulty) return false;
      }

      if (timeBucket !== 'ANY') {
        const m = a.minutes ?? null;
        if (m === null) return false;
        if (timeBucket === 'LT30' && !(m < 30)) return false;
        if (timeBucket === '30TO60' && !(m >= 30 && m <= 60)) return false;
        if (timeBucket === 'GT60' && !(m > 60)) return false;
      }

      const mats = Array.isArray(a.materials) ? a.materials : [];
      const hasTools = mats.length > 0;
      if (noTools && hasTools) return false;

      if (matNeedle) {
        const hay = mats.join(' ').toLowerCase();
        if (!hay.includes(matNeedle)) return false;
      }

      return true;
    });
  }, [articles, q, results, cat, timeBucket, difficulty, noTools, materialNeedle]);

  return (
    <section>
      <div className="panelHeader">
        <h1>Library</h1>
        <div className="controls" style={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <input
            className="input"
            placeholder="Search… (water, fire, sanitation)"
            value={q}
            onChange={e => setQ(e.target.value)}
          />

          <select className="select" value={cat} onChange={e => setCat(e.target.value)}>
            {categories.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select className="select" value={timeBucket} onChange={e => setTimeBucket(e.target.value as any)}>
            <option value="ANY">Any time</option>
            <option value="LT30">&lt; 30 min</option>
            <option value="30TO60">30–60 min</option>
            <option value="GT60">&gt; 60 min</option>
          </select>

          <select className="select" value={difficulty} onChange={e => setDifficulty(e.target.value as any)}>
            <option value="ANY">Any difficulty</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <label className="pill" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
            <input type="checkbox" checked={noTools} onChange={e => setNoTools(e.target.checked)} />
            No tools
          </label>

          <input
            className="input"
            placeholder="Materials filter… (tarp, jar, compass)"
            value={materialNeedle}
            onChange={e => setMaterialNeedle(e.target.value)}
          />
        </div>
      </div>

      <div className="grid">
        {filtered.map(a => {
          const r = results.find(x => x.slug === a.slug);
          return (
            <button key={a.slug} className="card" onClick={() => navigate(`/library/${a.slug}`)}>
              <div className="cardIcon"><Icon name={a.icon} /></div>
              <div className="cardTitle">{a.title}</div>
              <div className="cardMeta">
                {a.category}
                {q.trim() && r?.snippet ? (
                  <div className="snippet" dangerouslySetInnerHTML={{ __html: r.snippet }} />
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ArticleView() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [article, setArticle] = useState<any>(null);
  const [index, setIndex] = useState<ArticleMeta[]>([]);
  const md = useMemo(() => new MarkdownIt({ html: false, linkify: true }), []);
  const [stressMode, setStressMode] = useState<boolean>(() => {
    try { return localStorage.getItem('wsg_stressMode') === '1'; } catch { return false; }
  });
  const [highlights, setHighlights] = useState<Array<{ id: number; quote: string; note: string; createdAt: string }>>([]);
  const [selection, setSelection] = useState('');

  useEffect(() => {
    window.wsg.content.listArticles().then(setIndex);
  }, []);

  useEffect(() => {
    if (!slug) return;
    window.wsg.content.getArticle(slug).then(setArticle);
    window.wsg.highlights.list(slug).then(setHighlights);
  }, [slug]);

  useEffect(() => {
    function onSelChange() {
      const s = window.getSelection?.()?.toString() || '';
      setSelection(s.trim().slice(0, 400));
    }
    document.addEventListener('selectionchange', onSelChange);
    return () => document.removeEventListener('selectionchange', onSelChange);
  }, []);

  useEffect(() => {
    try { localStorage.setItem('wsg_stressMode', stressMode ? '1' : '0'); } catch {}
  }, [stressMode]);

  if (!article) {
    return (
      <section>
        <div className="panelHeader">
          <h1>Loading…</h1>
        </div>
      </section>
    );
  }

  const bigType = !!article.bigType;
  const useBig = bigType && stressMode;

  return (
    <section>
      <div className="panelHeader">
        <div>
          <div className="kicker">{article.category}</div>
          <h1>{article.title}</h1>
        </div>
        <div className="controls">
          {bigType ? (
            <button className={`btn ${stressMode ? '' : 'ghost'}`} onClick={() => setStressMode(s => !s)}>
              {stressMode ? 'Stress Mode: ON' : 'Stress Mode: OFF'}
            </button>
          ) : null}

          <button
            className={`btn ${selection ? '' : 'ghost'}`}
            disabled={!selection}
            onClick={async () => {
              if (!slug) return;
              const note = prompt('Add an optional note for this highlight (or leave blank):') || '';
              await window.wsg.highlights.add({ slug, quote: selection, note });
              setHighlights(await window.wsg.highlights.list(slug));
              try { window.getSelection?.()?.removeAllRanges(); } catch {}
              setSelection('');
            }}
            title={selection ? 'Save selected text as a highlight' : 'Select text in the article to enable'}
          >
            {selection ? 'Save Highlight' : 'Highlight'}
          </button>

          <div className="pillRow">
            {(article.tags || []).map((t: string) => (
              <span key={t} className="pill">{t}</span>
            ))}
          </div>
        </div>
      </div>
      {(Array.isArray(highlights) && highlights.length) ? (
        <div className="cardWide" style={{ marginBottom: 12 }}>
          <div className="kicker" style={{ marginBottom: 8 }}>HIGHLIGHTS</div>
          <div className="stack">
            {highlights.map(h => (
              <div key={h.id} className="cardWide" style={{ background: 'rgba(6,16,11,.35)' }}>
                <div className="cardWideHeader">
                  <div>
                    <div className="tiny">{String(h.createdAt).slice(0, 19).replace('T', ' ')}</div>
                  </div>
                  <button className="btn ghost" onClick={async () => {
                    await window.wsg.highlights.remove(h.id);
                    if (slug) setHighlights(await window.wsg.highlights.list(slug));
                  }}>Remove</button>
                </div>
                <blockquote style={{ margin: 0 }}>
                  <div style={{ whiteSpace: 'pre-wrap' }}>{h.quote}</div>
                </blockquote>
                {h.note ? <div className="tiny" style={{ marginTop: 8 }}>Note: {h.note}</div> : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {(Array.isArray(article.prereqs) && article.prereqs.length) || (Array.isArray(article.next) && article.next.length) ? (
        <div className="cardWide" style={{ marginBottom: 12 }}>
          {Array.isArray(article.prereqs) && article.prereqs.length ? (
            <div style={{ marginBottom: 10 }}>
              <div className="kicker" style={{ marginBottom: 6 }}>PREREQUISITES</div>
              <div className="pillRow" style={{ justifyContent: 'flex-start' }}>
                {article.prereqs.map((s: string) => {
                  const meta = index.find(a => a.slug === s);
                  return (
                    <button key={s} className="btn ghost" onClick={() => navigate(`/library/${s}`)}>
                      {meta?.title || s}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {Array.isArray(article.next) && article.next.length ? (
            <div>
              <div className="kicker" style={{ marginBottom: 6 }}>NEXT</div>
              <div className="pillRow" style={{ justifyContent: 'flex-start' }}>
                {article.next.map((s: string) => {
                  const meta = index.find(a => a.slug === s);
                  return (
                    <button key={s} className="btn" onClick={() => navigate(`/library/${s}`)}>
                      {meta?.title || s}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <article
        className={`markdown ${useBig ? 'bigType' : ''}`}
        dangerouslySetInnerHTML={{ __html: md.render(article.body || '') }}
      />
    </section>
  );
}

function PdfVault() {
  const navigate = useNavigate();
  const [pdfs, setPdfs] = useState<Array<{ id: number; title: string; tags: string[]; addedAt: string }>>([]);
  const [q, setQ] = useState('');

  async function refresh() {
    const rows = await window.wsg.pdfs.list();
    setPdfs(rows);
  }

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return pdfs;
    return pdfs.filter(p => (
      `${p.title} ${(p.tags || []).join(' ')}`.toLowerCase().includes(needle)
    ));
  }, [pdfs, q]);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>PDF Vault</h1>
          <div className="tiny">Field manuals, references, anything you want available offline.</div>
        </div>
        <div className="controls">
          <input className="input" placeholder="Search PDFs/tags…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn" onClick={async () => { await window.wsg.pdfs.import(); await refresh(); }}>Import PDF</button>
        </div>
      </div>

      <div className="stack">
        {filtered.map(p => (
          <div key={p.id} className="cardWide">
            <div className="cardWideHeader">
              <div>
                <div className="cardTitle" style={{ cursor: 'pointer' }} onClick={() => navigate(`/pdfs/${p.id}`)}>{p.title}</div>
                <div className="cardMeta">Added {String(p.addedAt).slice(0, 10)}</div>
              </div>
              <div className="controls">
                <button className="btn" onClick={() => navigate(`/pdfs/${p.id}`)}>Open</button>
                <button className="btn ghost" onClick={async () => { await window.wsg.pdfs.remove(p.id); await refresh(); }}>Remove</button>
              </div>
            </div>

            <PdfTagsEditor pdfId={p.id} tags={p.tags || []} onChange={async (tags) => { await window.wsg.pdfs.setTags({ id: p.id, tags }); await refresh(); }} />
          </div>
        ))}
      </div>
    </section>
  );
}

function PdfTagsEditor({ pdfId, tags, onChange }: { pdfId: number; tags: string[]; onChange: (tags: string[]) => void }) {
  const [draft, setDraft] = useState((tags || []).join(', '));
  useEffect(() => { setDraft((tags || []).join(', ')); }, [pdfId]);

  return (
    <div>
      <div className="kicker" style={{ marginBottom: 6 }}>TAGS</div>
      <div className="formRow" style={{ margin: 0 }}>
        <input className="input" style={{ flex: 1 }} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="comma,separated,tags" />
        <button
          className="btn"
          onClick={() => {
            const next = draft.split(',').map(s => s.trim()).filter(Boolean);
            onChange(next);
          }}
        >
          Save Tags
        </button>
      </div>
      <div className="pillRow" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
        {(tags || []).map(t => <span className="pill" key={t}>{t}</span>)}
      </div>
    </div>
  );
}

function PdfViewer() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const pdfId = Number(slug);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1.25);
  const [pageNum, setPageNum] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [title, setTitle] = useState('PDF');
  const [baseUrl, setBaseUrl] = useState<string>('');

  useEffect(() => {
    window.wsg.maps.status().then(s => setBaseUrl(s.baseUrl));
    window.wsg.pdfs.list().then(list => {
      const p = list.find(x => x.id === pdfId);
      if (p) setTitle(p.title);
    });
  }, [pdfId]);

  useEffect(() => {
    if (!baseUrl || !pdfId) return;

    (async () => {
      // pdfjs worker setup (bundled)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pdfjsLib: any = await import('pdfjs-dist');
      // @ts-ignore
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

      const url = `${baseUrl}/pdf/${pdfId}`;
      const doc = await pdfjsLib.getDocument(url).promise;
      setPageCount(doc.numPages);
      const page = await doc.getPage(pageNum);
      const viewport = page.getViewport({ scale: zoom });

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({ canvasContext: ctx, viewport }).promise;
    })();
  }, [baseUrl, pdfId, zoom, pageNum]);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <div className="kicker">PDF</div>
          <h1>{title}</h1>
        </div>
        <div className="controls">
          <button className="btn ghost" onClick={() => navigate('/pdfs')}>Back</button>
          <button className="btn ghost" onClick={() => setZoom(z => Math.max(0.5, +(z - 0.25).toFixed(2)))}>-</button>
          <div className="pill">Zoom {Math.round(zoom * 100)}%</div>
          <button className="btn ghost" onClick={() => setZoom(z => Math.min(3, +(z + 0.25).toFixed(2)))}>+</button>
          <button className="btn ghost" disabled={pageNum <= 1} onClick={() => setPageNum(p => Math.max(1, p - 1))}>Prev</button>
          <div className="pill">Page {pageNum}/{pageCount}</div>
          <button className="btn ghost" disabled={pageNum >= pageCount} onClick={() => setPageNum(p => Math.min(pageCount, p + 1))}>Next</button>
        </div>
      </div>

      <div className="cardWide" style={{ overflow: 'auto', padding: 0 }}>
        <div style={{ padding: 12 }}>
          <canvas ref={canvasRef} style={{ maxWidth: '100%', height: 'auto', borderRadius: 12, border: '1px solid rgba(70,255,177,.15)' }} />
        </div>
      </div>
    </section>
  );
}

function Flashcards() {
  const [decks, setDecks] = useState<Array<{ deck: string; count: number; due: number }>>([]);
  const [deck, setDeck] = useState<string>('Critical Rules');
  const [due, setDue] = useState<any[]>([]);
  const [showBack, setShowBack] = useState(false);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');

  async function refreshDecks() {
    const d = await window.wsg.flashcards.decks();
    setDecks(d);
    if (d.length && !d.find(x => x.deck === deck)) setDeck(d[0].deck);
  }

  async function refreshDue() {
    setDue(await window.wsg.flashcards.due(deck));
    setShowBack(false);
  }

  useEffect(() => {
    refreshDecks();
  }, []);

  useEffect(() => {
    refreshDue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck]);

  const card = due[0] || null;

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Flashcards</h1>
          <div className="tiny">Spaced repetition, fully offline.</div>
        </div>
        <div className="controls">
          <select className="select" value={deck} onChange={(e) => setDeck(e.target.value)}>
            {decks.map(d => (
              <option key={d.deck} value={d.deck}>{d.deck} ({d.due}/{d.count} due)</option>
            ))}
          </select>
          <button className="btn ghost" onClick={refreshDue}>Refresh</button>
        </div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker" style={{ marginBottom: 8 }}>ADD CARD</div>
        <div className="formCol">
          <input className="input" placeholder="Front" value={front} onChange={(e) => setFront(e.target.value)} />
          <textarea className="textarea" placeholder="Back" value={back} onChange={(e) => setBack(e.target.value)} />
          <button className="btn" onClick={async () => {
            if (!front.trim() || !back.trim()) return;
            await window.wsg.flashcards.add({ deck, front, back });
            setFront(''); setBack('');
            await refreshDecks();
            await refreshDue();
          }}>Add</button>
        </div>
      </div>

      <div className="cardWide">
        <div className="kicker">REVIEW</div>
        {!card ? (
          <div className="tiny" style={{ marginTop: 10 }}>No cards due in this deck.</div>
        ) : (
          <div style={{ marginTop: 10 }}>
            <div className="cardTitle">{card.front}</div>
            {showBack ? (
              <div className="markdown" style={{ marginTop: 10 }}>
                <div style={{ whiteSpace: 'pre-wrap' }}>{card.back}</div>
              </div>
            ) : (
              <button className="btn" style={{ marginTop: 10 }} onClick={() => setShowBack(true)}>Show Answer</button>
            )}

            {showBack ? (
              <div className="formRow" style={{ marginTop: 12 }}>
                {[{ g: 0, t: 'Again' }, { g: 3, t: 'Good' }, { g: 5, t: 'Easy' }].map(x => (
                  <button
                    key={x.g}
                    className="btn"
                    onClick={async () => {
                      await window.wsg.flashcards.review({ id: card.id, grade: x.g });
                      await refreshDecks();
                      await refreshDue();
                    }}
                  >
                    {x.t}
                  </button>
                ))}
                <div className="tiny" style={{ marginLeft: 'auto' }}>{due.length} due</div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}

function Diagrams() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const categories = useMemo(() => ['ALL', ...Array.from(new Set(DIAGRAMS.map(d => d.category))).sort()], []);
  const [cat, setCat] = useState('ALL');

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return DIAGRAMS.filter(d => {
      if (cat !== 'ALL' && d.category !== cat) return false;
      if (!needle) return true;
      return `${d.title} ${d.category}`.toLowerCase().includes(needle);
    });
  }, [q, cat]);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Diagrams</h1>
          <div className="tiny">Offline diagrams. Zoom, pan, and toggle labels.</div>
        </div>
        <div className="controls">
          <input className="input" placeholder="Search diagrams…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="select" value={cat} onChange={(e) => setCat(e.target.value)}>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="grid">
        {filtered.map(d => (
          <button key={d.id} className="card" onClick={() => navigate(`/diagrams/${d.id}`)}>
            <div className="cardIcon"><Icon name="wrench" /></div>
            <div className="cardTitle">{d.title}</div>
            <div className="cardMeta">{d.category}</div>
          </button>
        ))}
      </div>
    </section>
  );
}

function DiagramViewer() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const diag = DIAGRAMS.find(d => d.id === slug);

  const wrapRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>('');
  const [zoom, setZoom] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ down: boolean; x: number; y: number; ox: number; oy: number }>({ down: false, x: 0, y: 0, ox: 0, oy: 0 });
  const [articleIndex, setArticleIndex] = useState<ArticleMeta[]>([]);

  useEffect(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setShowLabels(true);
  }, [slug]);

  useEffect(() => {
    window.wsg.content.listArticles().then(setArticleIndex);
  }, []);

  useEffect(() => {
    if (!diag) return;
    fetch(diag.svgPath).then(r => r.text()).then(setSvg);
  }, [diag]);

  if (!diag) {
    return (
      <section>
        <div className="panelHeader">
          <h1>Diagram not found</h1>
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="panelHeader">
        <div>
          <div className="kicker">DIAGRAM</div>
          <h1>{diag.title}</h1>
        </div>
        <div className="controls">
          <button className="btn ghost" onClick={() => navigate('/diagrams')}>Back</button>
          <button className="btn ghost" onClick={() => setZoom(z => Math.max(0.5, +(z - 0.25).toFixed(2)))}>-</button>
          <div className="pill">Zoom {Math.round(zoom * 100)}%</div>
          <button className="btn ghost" onClick={() => setZoom(z => Math.min(3, +(z + 0.25).toFixed(2)))}>+</button>
          {diag.hasLabels ? (
            <button className={`btn ${showLabels ? '' : 'ghost'}`} onClick={() => setShowLabels(s => !s)}>
              Labels: {showLabels ? 'ON' : 'OFF'}
            </button>
          ) : null}
        </div>
      </div>

      <div className="cardWide" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          ref={wrapRef}
          className={showLabels ? 'diagramHost' : 'diagramHost hideLabels'}
          style={{
            position: 'relative',
            height: 'calc(100vh - 230px)',
            minHeight: 420,
            background: 'rgba(6,16,11,.55)',
            cursor: dragRef.current.down ? 'grabbing' : 'grab',
          }}
          onMouseDown={(e) => {
            dragRef.current = { down: true, x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
          }}
          onMouseUp={() => { dragRef.current.down = false; }}
          onMouseLeave={() => { dragRef.current.down = false; }}
          onMouseMove={(e) => {
            if (!dragRef.current.down) return;
            const dx = e.clientX - dragRef.current.x;
            const dy = e.clientY - dragRef.current.y;
            setOffset({ x: dragRef.current.ox + dx, y: dragRef.current.oy + dy });
          }}
          onDoubleClick={() => { setZoom(1); setOffset({ x: 0, y: 0 }); }}
        >
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
            <div
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                transformOrigin: 'center',
                filter: 'drop-shadow(0 0 24px rgba(70,255,177,.12))',
              }}
              dangerouslySetInnerHTML={{ __html: svg || '' }}
            />
          </div>

          <div className="coordBox" style={{ right: 12, left: 'auto' }}>
            Drag to pan • Double-click to reset
          </div>
        </div>
      </div>

      <div className="cardWide" style={{ marginTop: 12 }}>
        <div className="kicker">RELATED</div>
        <div className="pillRow" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
          {diag.relatedSlugs.map(s => {
            const meta = articleIndex.find(a => a.slug === s);
            return (
              <button key={s} className="btn" onClick={() => navigate(`/library/${s}`)}>
                {meta?.title || s}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Paths() {
  const navigate = useNavigate();
  const [paths, setPaths] = useState<Array<{ id: number; slug: string; title: string; description: string }>>([]);

  useEffect(() => {
    window.wsg.paths.list().then(setPaths);
  }, []);

  return (
    <section>
      <div className="panelHeader">
        <h1>Skill Paths</h1>
        <div className="tiny">Long-term progression. Track steps. Stay consistent.</div>
      </div>

      <div className="stack">
        {paths.map((p) => (
          <div key={p.id} className="cardWide" style={{ cursor: 'pointer' }} onClick={() => navigate(`/paths/${p.slug}`)}>
            <div className="cardTitle">{p.title}</div>
            <div className="cardMeta">{p.description}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function PathDetail() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const [path, setPath] = useState<any>(null);

  async function refresh() {
    if (!slug) return;
    setPath(await window.wsg.paths.get(slug));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (!path) {
    return (
      <section>
        <div className="panelHeader">
          <h1>Loading…</h1>
        </div>
      </section>
    );
  }

  const steps = Array.isArray(path.steps) ? path.steps : [];
  const doneCount = steps.filter((s: any) => s.progress?.done).length;

  return (
    <section>
      <div className="panelHeader">
        <div>
          <div className="kicker">PATH</div>
          <h1>{path.title}</h1>
          <div className="tiny">{path.description}</div>
        </div>
        <div className="controls">
          <div className="pill">{doneCount}/{steps.length} complete</div>
          <button className="btn ghost" onClick={() => navigate('/paths')}>Back</button>
        </div>
      </div>

      <div className="stack">
        {steps.map((s: any) => (
          <div key={s.id} className="cardWide">
            <div className="formRow" style={{ margin: 0, justifyContent: 'space-between' }}>
              <label className={`listItem ${s.progress?.done ? 'done' : ''}`} style={{ flex: 1, margin: 0 }}>
                <input
                  type="checkbox"
                  checked={!!s.progress?.done}
                  onChange={async () => {
                    await window.wsg.paths.setDone({ pathId: path.id, stepId: s.id, done: !s.progress?.done });
                    await refresh();
                  }}
                />
                <span style={{ flex: 1 }}>
                  <strong>Step {s.stepIndex}:</strong> {s.title}
                  {s.minutes ? <span className="tiny"> — {s.minutes} min</span> : null}
                </span>
              </label>
              {s.articleSlug ? (
                <button className="btn" onClick={() => navigate(`/library/${s.articleSlug}`)}>Open</button>
              ) : null}
            </div>

            {Array.isArray(s.materials) && s.materials.length ? (
              <div className="pillRow" style={{ justifyContent: 'flex-start', marginTop: 10 }}>
                {s.materials.map((m: string) => <span className="pill" key={m}>{m}</span>)}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}

function Alerts() {
  const [data, setData] = useState<{ parAlerts: any[]; expiringSoon: any[] }>({ parAlerts: [], expiringSoon: [] });

  async function refresh() {
    setData(await window.wsg.alerts.get());
  }

  useEffect(() => {
    refresh();
  }, []);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Alerts</h1>
          <div className="tiny">Offline dashboard: minimums + expirations.</div>
        </div>
        <div className="controls">
          <button className="btn ghost" onClick={refresh}>Refresh</button>
        </div>
      </div>

      <div className="stack">
        <div className="cardWide">
          <div className="kicker">MINIMUMS (PAR LEVELS)</div>
          {data.parAlerts.length === 0 ? (
            <div className="tiny" style={{ marginTop: 10 }}>All minimums met.</div>
          ) : (
            <div className="table" style={{ marginTop: 10 }}>
              <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                <div>Item</div><div>Category</div><div>Have</div><div>Minimum</div>
              </div>
              {data.parAlerts.map((a: any) => (
                <div key={a.id} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                  <div>{a.name}</div>
                  <div>{a.category}</div>
                  <div>{a.have} {a.unit}</div>
                  <div>{a.minQty} {a.unit}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="cardWide">
          <div className="kicker">EXPIRING SOON (30 DAYS)</div>
          {data.expiringSoon.length === 0 ? (
            <div className="tiny" style={{ marginTop: 10 }}>No inventory items expiring in the next 30 days.</div>
          ) : (
            <div className="table" style={{ marginTop: 10 }}>
              <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                <div>Item</div><div>Category</div><div>Qty</div><div>Expires</div>
              </div>
              {data.expiringSoon.map((it: any) => (
                <div key={it.id} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                  <div>{it.name}</div>
                  <div>{it.category}</div>
                  <div>{it.qty} {it.unit}</div>
                  <div>{String(it.expiresAt).slice(0, 10)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function WaterOps() {
  const [containers, setContainers] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [cDraft, setCDraft] = useState({ name: '', volumeLiters: 10, location: '', lastSanitizedAt: '', notes: '' });
  const [bDraft, setBDraft] = useState({ liters: 5, source: 'Tap', method: 'boil', containerId: '', treatedAt: '', notes: '' });

  async function refresh() {
    setContainers(await window.wsg.water.containersList());
    setBatches(await window.wsg.water.batchesList());
  }

  useEffect(() => { refresh(); }, []);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Water Ops</h1>
          <div className="tiny">Container registry + treatment batch log.</div>
        </div>
        <div className="controls">
          <button className="btn ghost" onClick={refresh}>Refresh</button>
        </div>
      </div>

      <div className="stack">
        <div className="cardWide">
          <div className="kicker">CONTAINERS</div>
          <div className="formRow">
            <input className="input" placeholder="Name" value={cDraft.name} onChange={(e) => setCDraft(d => ({ ...d, name: e.target.value }))} />
            <input className="input" type="number" step="0.1" placeholder="Liters" value={cDraft.volumeLiters} onChange={(e) => setCDraft(d => ({ ...d, volumeLiters: Number(e.target.value) }))} />
            <input className="input" placeholder="Location" value={cDraft.location} onChange={(e) => setCDraft(d => ({ ...d, location: e.target.value }))} />
            <input className="input" type="date" value={cDraft.lastSanitizedAt} onChange={(e) => setCDraft(d => ({ ...d, lastSanitizedAt: e.target.value }))} />
            <button className="btn" onClick={async () => {
              await window.wsg.water.containersUpsert({ ...cDraft, lastSanitizedAt: cDraft.lastSanitizedAt || null });
              setCDraft({ name: '', volumeLiters: 10, location: '', lastSanitizedAt: '', notes: '' });
              await refresh();
            }}>Add</button>
          </div>

          <div className="table">
            <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
              <div>Name</div><div>Liters</div><div>Location</div><div>Sanitized</div><div></div>
            </div>
            {containers.map(c => (
              <div key={c.id} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
                <div>{c.name}</div>
                <div>{c.volumeLiters}</div>
                <div>{c.location}</div>
                <div>{c.lastSanitizedAt ? String(c.lastSanitizedAt).slice(0,10) : '-'}</div>
                <div><button className="btn ghost" onClick={async () => { await window.wsg.water.containersRemove(c.id); await refresh(); }}>Remove</button></div>
              </div>
            ))}
          </div>
        </div>

        <div className="cardWide">
          <div className="kicker">TREATMENT BATCH LOG</div>
          <div className="formRow">
            <input className="input" type="number" step="0.1" placeholder="Liters" value={bDraft.liters} onChange={(e) => setBDraft(d => ({ ...d, liters: Number(e.target.value) }))} />
            <input className="input" placeholder="Source" value={bDraft.source} onChange={(e) => setBDraft(d => ({ ...d, source: e.target.value }))} />
            <select className="select" value={bDraft.method} onChange={(e) => setBDraft(d => ({ ...d, method: e.target.value }))}>
              <option value="boil">boil</option>
              <option value="filter">filter</option>
              <option value="chemical">chemical</option>
              <option value="combined">combined</option>
              <option value="unknown">unknown</option>
            </select>
            <select className="select" value={bDraft.containerId} onChange={(e) => setBDraft(d => ({ ...d, containerId: e.target.value }))}>
              <option value="">(no container)</option>
              {containers.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
            </select>
            <input className="input" type="datetime-local" value={bDraft.treatedAt} onChange={(e) => setBDraft(d => ({ ...d, treatedAt: e.target.value }))} />
            <button className="btn" onClick={async () => {
              await window.wsg.water.batchesAdd({
                ...bDraft,
                containerId: bDraft.containerId ? Number(bDraft.containerId) : null,
                treatedAt: bDraft.treatedAt ? new Date(bDraft.treatedAt).toISOString() : new Date().toISOString(),
              });
              setBDraft({ liters: 5, source: 'Tap', method: 'boil', containerId: '', treatedAt: '', notes: '' });
              await refresh();
            }}>Log</button>
          </div>

          <div className="table">
            <div className="tr th" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr' }}>
              <div>Date</div><div>Liters</div><div>Source</div><div>Method</div><div></div>
            </div>
            {batches.map(b => (
              <div key={b.id} className="tr" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr' }}>
                <div>{String(b.treatedAt).slice(0,16).replace('T',' ')}</div>
                <div>{b.liters}</div>
                <div>{b.source}</div>
                <div>{b.method}{b.containerName ? ` → ${b.containerName}` : ''}</div>
                <div><button className="btn ghost" onClick={async () => { await window.wsg.water.batchesRemove(b.id); await refresh(); }}>Remove</button></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Fuel() {
  const [rows, setRows] = useState<any[]>([]);
  const [draft, setDraft] = useState({ type: 'propane', qty: 0, unit: 'lb', location: '', notes: '' });

  async function refresh() { setRows(await window.wsg.fuel.list()); }
  useEffect(() => { refresh(); }, []);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Fuel</h1>
          <div className="tiny">Track propane/wood/charcoal/kerosene/etc.</div>
        </div>
        <div className="controls"><button className="btn ghost" onClick={refresh}>Refresh</button></div>
      </div>

      <div className="cardWide">
        <div className="formRow">
          <select className="select" value={draft.type} onChange={(e) => setDraft(d => ({ ...d, type: e.target.value }))}>
            {['propane','wood','charcoal','kerosene','gasoline','other'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <input className="input" type="number" step="0.1" value={draft.qty} onChange={(e) => setDraft(d => ({ ...d, qty: Number(e.target.value) }))} />
          <input className="input" value={draft.unit} onChange={(e) => setDraft(d => ({ ...d, unit: e.target.value }))} placeholder="unit" />
          <input className="input" value={draft.location} onChange={(e) => setDraft(d => ({ ...d, location: e.target.value }))} placeholder="location" />
          <button className="btn" onClick={async () => { await window.wsg.fuel.upsert(draft); setDraft({ type: 'propane', qty: 0, unit: 'lb', location: '', notes: '' }); await refresh(); }}>Add</button>
        </div>

        <div className="table">
          <div className="tr th" style={{ gridTemplateColumns: '1fr 1fr 1fr 2fr 1fr' }}>
            <div>Type</div><div>Qty</div><div>Unit</div><div>Location</div><div></div>
          </div>
          {rows.map(r => (
            <div key={r.id} className="tr" style={{ gridTemplateColumns: '1fr 1fr 1fr 2fr 1fr' }}>
              <div>{r.type}</div>
              <div>{r.qty}</div>
              <div>{r.unit}</div>
              <div>{r.location}</div>
              <div><button className="btn ghost" onClick={async () => { await window.wsg.fuel.remove(r.id); await refresh(); }}>Remove</button></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Minimums() {
  const [rows, setRows] = useState<any[]>([]);
  const [draft, setDraft] = useState({ name: '', category: 'General', minQty: 1, unit: 'each', aliases: '', notes: '' });

  async function refresh() { setRows(await window.wsg.par.list()); }
  useEffect(() => { refresh(); }, []);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Minimums</h1>
          <div className="tiny">Set minimum quantities (par levels). Alerts will fire when below.</div>
        </div>
        <div className="controls"><button className="btn ghost" onClick={refresh}>Refresh</button></div>
      </div>

      <div className="cardWide">
        <div className="formRow">
          <input className="input" placeholder="Item" value={draft.name} onChange={(e) => setDraft(d => ({ ...d, name: e.target.value }))} />
          <input className="input" placeholder="Category" value={draft.category} onChange={(e) => setDraft(d => ({ ...d, category: e.target.value }))} />
          <input className="input" type="number" step="0.1" value={draft.minQty} onChange={(e) => setDraft(d => ({ ...d, minQty: Number(e.target.value) }))} />
          <input className="input" value={draft.unit} onChange={(e) => setDraft(d => ({ ...d, unit: e.target.value }))} />
          <input className="input" placeholder="Aliases (comma-separated)" value={draft.aliases} onChange={(e) => setDraft(d => ({ ...d, aliases: e.target.value }))} />
          <button className="btn" onClick={async () => {
            const aliases = draft.aliases.split(',').map(s => s.trim()).filter(Boolean);
            await window.wsg.par.upsert({ ...draft, aliases });
            setDraft({ name: '', category: 'General', minQty: 1, unit: 'each', aliases: '', notes: '' });
            await refresh();
          }}>Add</button>
        </div>

        <div className="table">
          <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
            <div>Item</div><div>Category</div><div>Min</div><div>Unit</div><div></div>
          </div>
          {rows.map(r => (
            <div key={r.id} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
              <div>
                {r.name}
                {Array.isArray(r.aliases) && r.aliases.length ? <div className="tiny">Aliases: {r.aliases.join(', ')}</div> : null}
              </div>
              <div>{r.category}</div>
              <div>{r.minQty}</div>
              <div>{r.unit}</div>
              <div><button className="btn ghost" onClick={async () => { await window.wsg.par.remove(r.id); await refresh(); }}>Remove</button></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pantry() {
  const [rows, setRows] = useState<any[]>([]);
  const [useNext, setUseNext] = useState<any[]>([]);
  const [draft, setDraft] = useState({ name: '', category: 'Food', qty: 1, unit: 'each', acquiredAt: '', expiresAt: '', location: '', notes: '' });

  async function refresh() {
    setRows(await window.wsg.pantry.list());
    setUseNext(await window.wsg.pantry.useNext(30));
  }

  useEffect(() => { refresh(); }, []);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Pantry Rotation</h1>
          <div className="tiny">FIFO lots. “Use next” prioritizes earliest expiry, then oldest acquired.</div>
        </div>
        <div className="controls"><button className="btn ghost" onClick={refresh}>Refresh</button></div>
      </div>

      <div className="stack">
        <div className="cardWide">
          <div className="kicker">ADD LOT</div>
          <div className="formRow">
            <input className="input" placeholder="Item" value={draft.name} onChange={(e) => setDraft(d => ({ ...d, name: e.target.value }))} />
            <input className="input" placeholder="Category" value={draft.category} onChange={(e) => setDraft(d => ({ ...d, category: e.target.value }))} />
            <input className="input" type="number" step="0.1" value={draft.qty} onChange={(e) => setDraft(d => ({ ...d, qty: Number(e.target.value) }))} />
            <input className="input" placeholder="Unit" value={draft.unit} onChange={(e) => setDraft(d => ({ ...d, unit: e.target.value }))} />
            <input className="input" type="date" value={draft.acquiredAt} onChange={(e) => setDraft(d => ({ ...d, acquiredAt: e.target.value }))} />
            <input className="input" type="date" value={draft.expiresAt} onChange={(e) => setDraft(d => ({ ...d, expiresAt: e.target.value }))} />
            <input className="input" placeholder="Location" value={draft.location} onChange={(e) => setDraft(d => ({ ...d, location: e.target.value }))} />
            <button className="btn" onClick={async () => {
              await window.wsg.pantry.upsert({
                ...draft,
                acquiredAt: draft.acquiredAt ? new Date(draft.acquiredAt).toISOString() : new Date().toISOString(),
                expiresAt: draft.expiresAt ? new Date(draft.expiresAt).toISOString() : null,
              });
              setDraft({ name: '', category: 'Food', qty: 1, unit: 'each', acquiredAt: '', expiresAt: '', location: '', notes: '' });
              await refresh();
            }}>Add</button>
          </div>
        </div>

        <div className="cardWide">
          <div className="kicker">USE NEXT</div>
          <div className="table" style={{ marginTop: 10 }}>
            <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
              <div>Item</div><div>Qty</div><div>Acquired</div><div>Expires</div><div>Location</div>
            </div>
            {useNext.map(u => (
              <div key={u.id} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
                <div>{u.name}</div>
                <div>{u.qty} {u.unit}</div>
                <div>{String(u.acquiredAt).slice(0,10)}</div>
                <div>{u.expiresAt ? String(u.expiresAt).slice(0,10) : '-'}</div>
                <div>{u.location}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="cardWide">
          <div className="kicker">ALL LOTS</div>
          <div className="table" style={{ marginTop: 10 }}>
            <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr' }}>
              <div>Item</div><div>Qty</div><div>Acquired</div><div>Expires</div><div>Location</div><div></div>
            </div>
            {rows.map(r => (
              <div key={r.id} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr' }}>
                <div>{r.name}</div>
                <div>{r.qty} {r.unit}</div>
                <div>{String(r.acquiredAt).slice(0,10)}</div>
                <div>{r.expiresAt ? String(r.expiresAt).slice(0,10) : '-'}</div>
                <div>{r.location}</div>
                <div><button className="btn ghost" onClick={async () => { await window.wsg.pantry.remove(r.id); await refresh(); }}>Remove</button></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Maintenance() {
  const [rows, setRows] = useState<any[]>([]);
  const [draft, setDraft] = useState({ tool: '', action: 'sharpen', performedAt: '', notes: '' });

  async function refresh() { setRows(await window.wsg.maintenance.list()); }
  useEffect(() => { refresh(); }, []);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Maintenance Log</h1>
          <div className="tiny">Record sharpening, oiling, repairs, replacements.</div>
        </div>
        <div className="controls"><button className="btn ghost" onClick={refresh}>Refresh</button></div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">LOG EVENT</div>
        <div className="formRow">
          <input className="input" placeholder="Tool (knife, saw, generator)" value={draft.tool} onChange={(e) => setDraft(d => ({ ...d, tool: e.target.value }))} />
          <input className="input" placeholder="Action" value={draft.action} onChange={(e) => setDraft(d => ({ ...d, action: e.target.value }))} />
          <input className="input" type="datetime-local" value={draft.performedAt} onChange={(e) => setDraft(d => ({ ...d, performedAt: e.target.value }))} />
          <button className="btn" onClick={async () => {
            await window.wsg.maintenance.add({
              ...draft,
              performedAt: draft.performedAt ? new Date(draft.performedAt).toISOString() : new Date().toISOString(),
            });
            setDraft({ tool: '', action: 'sharpen', performedAt: '', notes: '' });
            await refresh();
          }}>Add</button>
        </div>
      </div>

      <div className="cardWide">
        <div className="kicker">RECENT</div>
        <div className="table" style={{ marginTop: 10 }}>
          <div className="tr th" style={{ gridTemplateColumns: '1.5fr 1fr 1fr 1fr' }}>
            <div>Tool</div><div>Action</div><div>Date</div><div></div>
          </div>
          {rows.map(r => (
            <div key={r.id} className="tr" style={{ gridTemplateColumns: '1.5fr 1fr 1fr 1fr' }}>
              <div>{r.tool}</div>
              <div>{r.action}</div>
              <div>{String(r.performedAt).slice(0,16).replace('T',' ')}</div>
              <div><button className="btn ghost" onClick={async () => { await window.wsg.maintenance.remove(r.id); await refresh(); }}>Remove</button></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RadioLog() {
  const [rows, setRows] = useState<any[]>([]);
  const [draft, setDraft] = useState({ channel: 'GMRS', direction: 'out', party: '', message: '', loggedAt: '' });

  async function refresh() { setRows(await window.wsg.radio.list()); }
  useEffect(() => { refresh(); }, []);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Radio Log</h1>
          <div className="tiny">Keep comms accountable: who, when, what.</div>
        </div>
        <div className="controls"><button className="btn ghost" onClick={refresh}>Refresh</button></div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">NEW ENTRY</div>
        <div className="formRow">
          <input className="input" placeholder="Channel" value={draft.channel} onChange={(e) => setDraft(d => ({ ...d, channel: e.target.value }))} />
          <select className="select" value={draft.direction} onChange={(e) => setDraft(d => ({ ...d, direction: e.target.value }))}>
            <option value="out">out</option>
            <option value="in">in</option>
          </select>
          <input className="input" placeholder="Party" value={draft.party} onChange={(e) => setDraft(d => ({ ...d, party: e.target.value }))} />
          <input className="input" placeholder="Message" value={draft.message} onChange={(e) => setDraft(d => ({ ...d, message: e.target.value }))} style={{ flex: 1 }} />
          <input className="input" type="datetime-local" value={draft.loggedAt} onChange={(e) => setDraft(d => ({ ...d, loggedAt: e.target.value }))} />
          <button className="btn" onClick={async () => {
            await window.wsg.radio.add({
              ...draft,
              loggedAt: draft.loggedAt ? new Date(draft.loggedAt).toISOString() : new Date().toISOString(),
            });
            setDraft({ channel: 'GMRS', direction: 'out', party: '', message: '', loggedAt: '' });
            await refresh();
          }}>Add</button>
        </div>
      </div>

      <div className="cardWide">
        <div className="kicker">RECENT</div>
        <div className="table" style={{ marginTop: 10 }}>
          <div className="tr th" style={{ gridTemplateColumns: '1fr .7fr 1fr 2fr 1fr' }}>
            <div>Channel</div><div>Dir</div><div>Party</div><div>Message</div><div></div>
          </div>
          {rows.map(r => (
            <div key={r.id} className="tr" style={{ gridTemplateColumns: '1fr .7fr 1fr 2fr 1fr' }}>
              <div>{r.channel}</div>
              <div>{r.direction}</div>
              <div>{r.party}</div>
              <div>{r.message}</div>
              <div><button className="btn ghost" onClick={async () => { await window.wsg.radio.remove(r.id); await refresh(); }}>Remove</button></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Power() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [profileId, setProfileId] = useState<number | null>(null);
  const [loads, setLoads] = useState<any[]>([]);

  const [pDraft, setPDraft] = useState({ name: 'Base Load', batteryWh: 1200, inverterEfficiency: 0.85 });
  const [lDraft, setLDraft] = useState({ name: '', watts: 10, hoursPerDay: 24, priority: 3, enabled: true });

  async function refreshProfiles() {
    const ps = await window.wsg.power.profilesList();
    setProfiles(ps);
    if (!profileId && ps.length) setProfileId(ps[0].id);
  }

  async function refreshLoads(pid: number) {
    setLoads(await window.wsg.power.loadsList(pid));
  }

  useEffect(() => {
    refreshProfiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (profileId) refreshLoads(profileId);
  }, [profileId]);

  const activeProfile = profiles.find(p => p.id === profileId) || null;

  const calc = useMemo(() => {
    if (!activeProfile) return null;
    const eff = Number(activeProfile.inverterEfficiency || 0.85);
    const usableWh = Number(activeProfile.batteryWh || 0) * eff;

    const enabledLoads = (loads || []).filter(l => l.enabled);
    const dailyWh = enabledLoads.reduce((sum, l) => sum + Number(l.watts || 0) * Number(l.hoursPerDay || 0), 0);
    const avgW = dailyWh / 24;
    const hours = avgW > 0 ? usableWh / avgW : Infinity;

    // Cut list: sort by priority (higher number = less important) then watts*hours
    const cut = [...enabledLoads].sort((a,b) => {
      if (a.priority !== b.priority) return b.priority - a.priority;
      const ea = Number(a.watts||0)*Number(a.hoursPerDay||0);
      const eb = Number(b.watts||0)*Number(b.hoursPerDay||0);
      return eb - ea;
    });

    return { eff, usableWh, dailyWh, avgW, hours, cut };
  }, [activeProfile, loads]);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Power Planner</h1>
          <div className="tiny">Battery Wh + inverter efficiency → runtime estimates + cut list.</div>
        </div>
        <div className="controls">
          <select className="select" value={profileId ?? ''} onChange={(e) => setProfileId(Number(e.target.value))}>
            {profiles.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button className="btn ghost" onClick={async () => { await refreshProfiles(); if (profileId) await refreshLoads(profileId); }}>Refresh</button>
        </div>
      </div>

      <div className="stack">
        <div className="cardWide">
          <div className="kicker">PROFILE</div>
          <div className="formRow">
            <input className="input" value={pDraft.name} onChange={(e) => setPDraft(d => ({ ...d, name: e.target.value }))} placeholder="Profile name" />
            <input className="input" type="number" step="1" value={pDraft.batteryWh} onChange={(e) => setPDraft(d => ({ ...d, batteryWh: Number(e.target.value) }))} placeholder="Battery Wh" />
            <input className="input" type="number" step="0.01" value={pDraft.inverterEfficiency} onChange={(e) => setPDraft(d => ({ ...d, inverterEfficiency: Number(e.target.value) }))} placeholder="Efficiency (0-1)" />
            <button className="btn" onClick={async () => { await window.wsg.power.profilesUpsert(pDraft); await refreshProfiles(); }}>Save/New</button>
            {activeProfile ? (
              <button className="btn ghost" onClick={() => setPDraft({ name: activeProfile.name, batteryWh: activeProfile.batteryWh, inverterEfficiency: activeProfile.inverterEfficiency })}>Load</button>
            ) : null}
          </div>

          {calc && (
            <div className="table" style={{ marginTop: 10 }}>
              <div className="tr th" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
                <div>Usable</div><div>Daily</div><div>Avg W</div><div>Runtime</div>
              </div>
              <div className="tr" style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
                <div>{Math.round(calc.usableWh)} Wh</div>
                <div>{Math.round(calc.dailyWh)} Wh/day</div>
                <div>{Math.round(calc.avgW)} W</div>
                <div>{calc.hours === Infinity ? '∞' : `${calc.hours.toFixed(1)} h`}</div>
              </div>
            </div>
          )}
        </div>

        <div className="cardWide">
          <div className="kicker">LOADS</div>
          {!profileId ? <div className="tiny" style={{ marginTop: 10 }}>Create/select a profile first.</div> : (
            <>
              <div className="formRow">
                <input className="input" placeholder="Load name" value={lDraft.name} onChange={(e) => setLDraft(d => ({ ...d, name: e.target.value }))} />
                <input className="input" type="number" step="1" value={lDraft.watts} onChange={(e) => setLDraft(d => ({ ...d, watts: Number(e.target.value) }))} />
                <input className="input" type="number" step="0.5" value={lDraft.hoursPerDay} onChange={(e) => setLDraft(d => ({ ...d, hoursPerDay: Number(e.target.value) }))} />
                <select className="select" value={lDraft.priority} onChange={(e) => setLDraft(d => ({ ...d, priority: Number(e.target.value) }))}>
                  {[1,2,3,4,5].map(p => <option key={p} value={p}>Priority {p}</option>)}
                </select>
                <label className="pill" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                  <input type="checkbox" checked={lDraft.enabled} onChange={(e) => setLDraft(d => ({ ...d, enabled: e.target.checked }))} />
                  Enabled
                </label>
                <button className="btn" onClick={async () => {
                  if (!profileId) return;
                  await window.wsg.power.loadsUpsert({ profileId, ...lDraft });
                  setLDraft({ name: '', watts: 10, hoursPerDay: 24, priority: 3, enabled: true });
                  await refreshLoads(profileId);
                }}>Add</button>
              </div>

              <div className="table">
                <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr' }}>
                  <div>Load</div><div>W</div><div>h/day</div><div>Priority</div><div>On</div><div></div>
                </div>
                {loads.map(l => (
                  <div key={l.id} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr' }}>
                    <div>{l.name}</div>
                    <div>{l.watts}</div>
                    <div>{l.hoursPerDay}</div>
                    <div>{l.priority}</div>
                    <div>{l.enabled ? 'YES' : 'NO'}</div>
                    <div><button className="btn ghost" onClick={async () => { await window.wsg.power.loadsRemove(l.id); await refreshLoads(profileId); }}>Remove</button></div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {calc ? (
          <div className="cardWide">
            <div className="kicker">CUT LIST (LOWEST VALUE FIRST)</div>
            <div className="tiny" style={{ marginTop: 6 }}>Sorts by priority (5 → 1), then energy use. Use this to extend runtime.</div>
            <div className="table" style={{ marginTop: 10 }}>
              <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                <div>Load</div><div>Priority</div><div>Wh/day</div><div>Toggle</div>
              </div>
              {calc.cut.map((l: any) => (
                <div key={l.id} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                  <div>{l.name}</div>
                  <div>{l.priority}</div>
                  <div>{Math.round(Number(l.watts||0)*Number(l.hoursPerDay||0))}</div>
                  <div>
                    <button className="btn ghost" onClick={async () => {
                      if (!profileId) return;
                      await window.wsg.power.loadsUpsert({ ...l, profileId, enabled: !l.enabled });
                      await refreshLoads(profileId);
                    }}>
                      {l.enabled ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function FrostPresetManager({ onApply }: { onApply: (lastFrost: string, firstFrost: string) => void }) {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<any[]>([]);
  const [draft, setDraft] = useState({ label: '', lastFrost: '', firstFrost: '' });

  async function refresh() {
    setRows(await window.wsg.planting.frostPresetsList(q.trim() || undefined));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(() => refresh(), 150);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="cardWide" style={{ marginTop: 10 }}>
      <div className="kicker">FROST PRESET DATASET (OFFLINE)</div>
      <div className="tiny" style={{ marginTop: 6 }}>This is your local lookup table. Add entries for your city/ZIP/area name (whatever you call it), then apply.</div>

      <div className="formRow" style={{ marginTop: 10 }}>
        <input className="input" placeholder="Search label…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn ghost" onClick={refresh}>Search</button>
      </div>

      <div className="formRow" style={{ marginTop: 10 }}>
        <input className="input" placeholder="Label (e.g., 90026 / Echo Park)" value={draft.label} onChange={(e) => setDraft(d => ({ ...d, label: e.target.value }))} />
        <input className="input" style={{ width: 170 }} type="date" value={draft.lastFrost} onChange={(e) => setDraft(d => ({ ...d, lastFrost: e.target.value }))} />
        <input className="input" style={{ width: 170 }} type="date" value={draft.firstFrost} onChange={(e) => setDraft(d => ({ ...d, firstFrost: e.target.value }))} />
        <button className="btn" onClick={async () => {
          if (!draft.label.trim() || !draft.lastFrost || !draft.firstFrost) return;
          await window.wsg.planting.frostPresetsAdd(draft);
          setDraft({ label: '', lastFrost: '', firstFrost: '' });
          await refresh();
        }}>Add</button>
      </div>

      {rows.length ? (
        <div className="table" style={{ marginTop: 10 }}>
          <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
            <div>Label</div><div>Last frost</div><div>First frost</div><div></div><div></div>
          </div>
          {rows.map(r => (
            <div key={r.id} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
              <div>{r.label}</div>
              <div>{String(r.lastFrost).slice(0,10)}</div>
              <div>{String(r.firstFrost).slice(0,10)}</div>
              <div><button className="btn ghost" onClick={() => onApply(String(r.lastFrost).slice(0,10), String(r.firstFrost).slice(0,10))}>Apply</button></div>
              <div><button className="btn ghost" onClick={async () => { await window.wsg.planting.frostPresetsRemove(r.id); await refresh(); }}>Remove</button></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="tiny" style={{ marginTop: 10 }}>No presets yet. Add one above.</div>
      )}
    </div>
  );
}

function PlantingPlanner() {
  type CropPreset = {
    key: string;
    name: string;
    kind: 'direct' | 'transplant' | 'either';

    // Spring schedule (relative to LAST frost)
    startIndoorsWeeks?: number; // weeks before last frost
    transplantWeeks?: number; // weeks relative to last frost (0 = last frost)
    directSowFromWeeks?: number; // weeks relative to last frost (can be negative)
    directSowToWeeks?: number;

    // Fall schedule (relative to FIRST frost) — "latest" dates
    fallStartIndoorsWeeks?: number; // weeks before first frost
    fallTransplantWeeks?: number; // weeks before first frost
    fallDirectSowFromWeeks?: number; // weeks before first frost (earliest)
    fallDirectSowToWeeks?: number;   // weeks before first frost (latest)

    // Yield assumptions (very rough). Used by Yield Estimator.
    yieldLbPerCell?: number;
    kcalPerLb?: number;

    notes?: string;
  };

  const CROPS: CropPreset[] = [
    // Warm season (spring only for now)
    { key: 'tomato', name: 'Tomato', kind: 'transplant', startIndoorsWeeks: 6, transplantWeeks: 0, yieldLbPerCell: 10, kcalPerLb: 82, notes: 'Warm season. Transplant after last frost.' },
    { key: 'pepper', name: 'Pepper', kind: 'transplant', startIndoorsWeeks: 8, transplantWeeks: 0, yieldLbPerCell: 3, kcalPerLb: 120, notes: 'Warm season. Slow starter.' },
    { key: 'cucumber', name: 'Cucumber', kind: 'either', startIndoorsWeeks: 3, transplantWeeks: 0, directSowFromWeeks: 1, directSowToWeeks: 3, yieldLbPerCell: 8, kcalPerLb: 68, notes: 'Warm season. Direct sow once soil is warm.' },
    { key: 'zucchini', name: 'Zucchini/Squash', kind: 'either', startIndoorsWeeks: 3, transplantWeeks: 0, directSowFromWeeks: 1, directSowToWeeks: 3, yieldLbPerCell: 12, kcalPerLb: 76 },
    { key: 'bean', name: 'Beans', kind: 'direct', directSowFromWeeks: 1, directSowToWeeks: 4, yieldLbPerCell: 2, kcalPerLb: 150, notes: 'Direct sow after soil warms.' },
    { key: 'corn', name: 'Corn', kind: 'direct', directSowFromWeeks: 2, directSowToWeeks: 4, yieldLbPerCell: 3, kcalPerLb: 430 },

    // Cool season (supports fall planning)
    { key: 'carrot', name: 'Carrot', kind: 'direct', directSowFromWeeks: -2, directSowToWeeks: 4, fallDirectSowFromWeeks: 12, fallDirectSowToWeeks: 8, yieldLbPerCell: 1.5, kcalPerLb: 186, notes: 'Cool season. Fall timing depends on variety.' },
    { key: 'beet', name: 'Beet', kind: 'direct', directSowFromWeeks: -2, directSowToWeeks: 4, fallDirectSowFromWeeks: 10, fallDirectSowToWeeks: 6, yieldLbPerCell: 2, kcalPerLb: 195 },
    { key: 'pea', name: 'Peas', kind: 'direct', directSowFromWeeks: -6, directSowToWeeks: -2, fallDirectSowFromWeeks: 10, fallDirectSowToWeeks: 8, yieldLbPerCell: 1.5, kcalPerLb: 190, notes: 'Cool season.' },
    { key: 'lettuce', name: 'Lettuce', kind: 'either', startIndoorsWeeks: 4, transplantWeeks: -2, directSowFromWeeks: -4, directSowToWeeks: 2, fallStartIndoorsWeeks: 8, fallTransplantWeeks: 4, fallDirectSowFromWeeks: 8, fallDirectSowToWeeks: 4, yieldLbPerCell: 1, kcalPerLb: 70 },
    { key: 'spinach', name: 'Spinach', kind: 'direct', directSowFromWeeks: -6, directSowToWeeks: -2, fallDirectSowFromWeeks: 10, fallDirectSowToWeeks: 6, yieldLbPerCell: 1, kcalPerLb: 105 },
    { key: 'kale', name: 'Kale', kind: 'either', startIndoorsWeeks: 6, transplantWeeks: -2, directSowFromWeeks: -4, directSowToWeeks: 2, fallStartIndoorsWeeks: 10, fallTransplantWeeks: 6, fallDirectSowFromWeeks: 12, fallDirectSowToWeeks: 8, yieldLbPerCell: 2, kcalPerLb: 220 },
    { key: 'broccoli', name: 'Broccoli', kind: 'transplant', startIndoorsWeeks: 6, transplantWeeks: -2, fallStartIndoorsWeeks: 14, fallTransplantWeeks: 8, yieldLbPerCell: 1.5, kcalPerLb: 150, notes: 'Fall broccoli often needs more lead time.' },
    { key: 'onion', name: 'Onion', kind: 'transplant', startIndoorsWeeks: 10, transplantWeeks: -4, yieldLbPerCell: 2, kcalPerLb: 180, notes: 'Many onions are day-length sensitive. Treat as spring-focused.' },
  ];

  const FROST_PRESETS: Array<{ label: string; lastFrost: string; firstFrost: string }> = [
    { label: 'Los Angeles (coastal-ish) — sample', lastFrost: '2026-02-01', firstFrost: '2026-12-15' },
    { label: 'San Francisco — sample', lastFrost: '2026-02-15', firstFrost: '2026-12-01' },
    { label: 'Seattle — sample', lastFrost: '2026-04-01', firstFrost: '2026-11-01' },
    { label: 'Denver — sample', lastFrost: '2026-05-15', firstFrost: '2026-10-01' },
    { label: 'Chicago — sample', lastFrost: '2026-04-30', firstFrost: '2026-10-15' },
    { label: 'Dallas — sample', lastFrost: '2026-03-15', firstFrost: '2026-11-20' },
    { label: 'NYC — sample', lastFrost: '2026-04-15', firstFrost: '2026-11-10' },
  ];

  const [profiles, setProfiles] = useState<any[]>([]);
  const [profileId, setProfileId] = useState<number | null>(null);
  const [profileDraft, setProfileDraft] = useState({ name: 'Home', lastFrost: '', firstFrost: '' });
  const [selected, setSelected] = useState<Record<string, any>>({});
  const [season, setSeason] = useState<'spring' | 'fall'>('spring');
  const [editKey, setEditKey] = useState<string | null>(null);

  function addDays(dateStr: string, days: number) {
    const d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  async function refreshProfiles() {
    const ps = await window.wsg.planting.profilesList();
    setProfiles(ps);
    if (!profileId && ps.length) setProfileId(ps[0].id);
    if (!ps.length) {
      const created = await window.wsg.planting.profilesUpsert({ name: 'Home', lastFrost: null, firstFrost: null });
      const ps2 = await window.wsg.planting.profilesList();
      setProfiles(ps2);
      setProfileId(created.id);
    }
  }

  async function refreshSelected(pid: number) {
    const rows = await window.wsg.planting.selectedList(pid);
    const map: Record<string, any> = {};
    for (const r of rows) map[r.cropKey] = r.overrides || {};
    setSelected(map);
  }

  useEffect(() => {
    refreshProfiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const p = profiles.find(x => x.id === profileId);
    if (p) setProfileDraft({ name: p.name || 'Home', lastFrost: (p.lastFrost || '').slice(0, 10), firstFrost: (p.firstFrost || '').slice(0, 10) });
    if (profileId) refreshSelected(profileId);
  }, [profileId, profiles]);

  const activeProfile = profiles.find(p => p.id === profileId) || null;
  const lastFrost = profileDraft.lastFrost;
  const firstFrost = profileDraft.firstFrost;

  const schedule = useMemo(() => {
    const anchor = season === 'spring' ? lastFrost : firstFrost;
    if (!anchor) return [] as Array<{ key: string; name: string; startIndoors?: string; transplant?: string; directSowWindow?: string; notes?: string }>;

    return CROPS
      .filter(c => selected[c.key])
      .map(c => {
        const ov = selected[c.key] || {};
        const succEvery = Number(ov.successionEveryWeeks || 0);
        const succCount = Number(ov.successionCount || 0);

        function addSuccession(windowText?: string, from?: string, to?: string) {
          if (!from || !to) return windowText;
          if (!succEvery || !succCount) return windowText;
          const dates: string[] = [];
          let cur = from;
          for (let i = 0; i < succCount; i++) {
            dates.push(cur);
            cur = addDays(cur, succEvery * 7);
            if (cur > to) break;
          }
          return windowText ? `${windowText} (succession: ${dates.join(', ')})` : `succession: ${dates.join(', ')}`;
        }

        // Pick which set of fields to use based on season.
        if (season === 'spring') {
          const startW = ov.startIndoorsWeeks ?? c.startIndoorsWeeks;
          const transW = ov.transplantWeeks ?? c.transplantWeeks;
          const dsFrom = ov.directSowFromWeeks ?? c.directSowFromWeeks;
          const dsTo = ov.directSowToWeeks ?? c.directSowToWeeks;

          const startIndoors = typeof startW === 'number' ? addDays(anchor, -startW * 7) : undefined;
          const transplant = typeof transW === 'number' ? addDays(anchor, transW * 7) : undefined;

          const dsFromDate = (typeof dsFrom === 'number') ? addDays(anchor, dsFrom * 7) : undefined;
          const dsToDate = (typeof dsTo === 'number') ? addDays(anchor, dsTo * 7) : undefined;
          const baseWindow = (dsFromDate && dsToDate) ? `${dsFromDate} → ${dsToDate}` : undefined;
          const directSowWindow = addSuccession(baseWindow, dsFromDate, dsToDate);

          return { key: c.key, name: c.name, startIndoors, transplant, directSowWindow, notes: c.notes };
        }

        // Fall: numbers are "weeks before first frost".
        const startW = ov.fallStartIndoorsWeeks ?? c.fallStartIndoorsWeeks;
        const transW = ov.fallTransplantWeeks ?? c.fallTransplantWeeks;
        const dsFrom = ov.fallDirectSowFromWeeks ?? c.fallDirectSowFromWeeks;
        const dsTo = ov.fallDirectSowToWeeks ?? c.fallDirectSowToWeeks;

        const startIndoors = typeof startW === 'number' ? addDays(anchor, -startW * 7) : undefined;
        const transplant = typeof transW === 'number' ? addDays(anchor, -transW * 7) : undefined;

        const dsFromDate = (typeof dsFrom === 'number') ? addDays(anchor, -dsFrom * 7) : undefined;
        const dsToDate = (typeof dsTo === 'number') ? addDays(anchor, -dsTo * 7) : undefined;
        const baseWindow = (dsFromDate && dsToDate) ? `${dsFromDate} → ${dsToDate}` : undefined;
        const directSowWindow = addSuccession(baseWindow, dsFromDate, dsToDate);

        return { key: c.key, name: c.name, startIndoors, transplant, directSowWindow, notes: c.notes };
      })
      .sort((a, b) => (a.startIndoors || a.transplant || '9999').localeCompare(b.startIndoors || b.transplant || '9999'));
  }, [season, lastFrost, firstFrost, selected]);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Planting Planner</h1>
          <div className="tiny">Offline frost-date planner. Pick crops → get a start/transplant/direct-sow window. Includes fall planning + succession + bed map + export.</div>
        </div>
        <div className="controls">
          <select className="select" value={profileId ?? ''} onChange={(e) => setProfileId(Number(e.target.value))}>
            {profiles.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button className="btn ghost" onClick={async () => { await refreshProfiles(); if (profileId) await refreshSelected(profileId); }}>Refresh</button>
          <button className="btn" onClick={() => {
            const anchor = season === 'spring' ? profileDraft.lastFrost : profileDraft.firstFrost;
            const title = `Planting Plan — ${profileDraft.name} (${season.toUpperCase()})`;
            const lines = [
              title,
              `Generated: ${new Date().toISOString()}`,
              season === 'spring' ? `Last frost: ${profileDraft.lastFrost || '(unset)'}` : `First frost: ${profileDraft.firstFrost || '(unset)'}`,
              '',
              ...schedule.map(r => `${r.name}: Start indoors ${r.startIndoors || '—'} | Transplant ${r.transplant || '—'} | Direct sow ${r.directSowWindow || '—'}`),
            ];
            const html = `<!doctype html><html><head><meta charset='utf-8'/><title>${title}</title>
              <style>body{font-family:system-ui, -apple-system, Segoe UI, Roboto, sans-serif; padding:24px;} h1{margin:0 0 8px;} .meta{color:#555; margin-bottom:16px;} pre{white-space:pre-wrap; font-size:12px;}</style>
            </head><body>
              <h1>${title}</h1>
              <div class='meta'>${anchor ? '' : '<b>WARNING:</b> frost date missing — schedule may be empty.'}</div>
              <pre>${lines.join('\n')}</pre>
              <script>window.print();</script>
            </body></html>`;
            const w = window.open('', '_blank');
            if (w) { w.document.open(); w.document.write(html); w.document.close(); }
          }}>Export/Print</button>
        </div>
      </div>

      <div className="stack">
        <div className="cardWide">
          <div className="kicker">FROST DATES</div>
          <div className="formRow">
            <input className="input" value={profileDraft.name} onChange={(e) => setProfileDraft(d => ({ ...d, name: e.target.value }))} placeholder="Profile name" />
            <label className="pill">Last frost <input className="input" style={{ width: 170, marginLeft: 10 }} type="date" value={profileDraft.lastFrost} onChange={(e) => setProfileDraft(d => ({ ...d, lastFrost: e.target.value }))} /></label>
            <label className="pill">First frost <input className="input" style={{ width: 170, marginLeft: 10 }} type="date" value={profileDraft.firstFrost} onChange={(e) => setProfileDraft(d => ({ ...d, firstFrost: e.target.value }))} /></label>

            <select className="select" value={season} onChange={(e) => setSeason(e.target.value as any)}>
              <option value="spring">Spring plan (from last frost)</option>
              <option value="fall">Fall plan (to first frost)</option>
            </select>

            <button className="btn" onClick={async () => {
              if (!profileId) return;
              await window.wsg.planting.profilesUpsert({ id: profileId, ...profileDraft, lastFrost: profileDraft.lastFrost || null, firstFrost: profileDraft.firstFrost || null });
              await refreshProfiles();
            }}>Save</button>
            {activeProfile ? (
              <button className="btn ghost" onClick={() => setProfileDraft({ name: activeProfile.name || 'Home', lastFrost: (activeProfile.lastFrost || '').slice(0, 10), firstFrost: (activeProfile.firstFrost || '').slice(0, 10) })}>Load</button>
            ) : null}
          </div>

          <div className="formRow" style={{ marginTop: 10 }}>
            <select className="select" defaultValue="" onChange={(e) => {
              const i = Number(e.target.value);
              if (Number.isNaN(i)) return;
              const p = FROST_PRESETS[i];
              if (!p) return;
              setProfileDraft(d => ({ ...d, lastFrost: p.lastFrost, firstFrost: p.firstFrost }));
            }}>
              <option value="">Apply frost-date preset…</option>
              {FROST_PRESETS.map((p, i) => <option key={p.label} value={i}>{p.label}</option>)}
            </select>
            <div className="tiny">Presets are now stored locally (SQLite). Search/add/remove below — still 100% offline.</div>
          </div>

          <FrostPresetManager onApply={(lf, ff) => setProfileDraft(d => ({ ...d, lastFrost: lf, firstFrost: ff }))} />

          {season === 'spring' && !profileDraft.lastFrost ? <div className="tiny" style={{ marginTop: 8 }}>Set <b>Last frost</b> to generate a schedule.</div> : null}
          {season === 'fall' && !profileDraft.firstFrost ? <div className="tiny" style={{ marginTop: 8 }}>Set <b>First frost</b> to generate a schedule.</div> : null}
        </div>

        <div className="cardWide">
          <div className="kicker">CROPS</div>
          <div className="tiny" style={{ marginTop: 6 }}>These are offline presets. We can add region presets + fall planting next.</div>
          <div className="table" style={{ marginTop: 10 }}>
            <div className="tr th" style={{ gridTemplateColumns: '.5fr 2fr 3fr 1fr' }}>
              <div>Use</div><div>Crop</div><div>Notes</div><div></div>
            </div>
            {CROPS.map(c => {
              const on = !!selected[c.key];
              const isEditing = editKey === c.key;
              const ov = selected[c.key] || {};
              return (
                <div key={c.key} className="tr" style={{ gridTemplateColumns: '.5fr 2fr 3fr 1fr' }}>
                  <div>
                    <input type="checkbox" checked={on} onChange={async (e) => {
                      if (!profileId) return;
                      const checked = e.target.checked;
                      if (checked) {
                        await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: {} });
                      } else {
                        await window.wsg.planting.selectedRemove({ profileId, cropKey: c.key });
                        if (editKey === c.key) setEditKey(null);
                      }
                      await refreshSelected(profileId);
                    }} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div>{c.name}</div>
                      {on ? <button className="btn ghost" onClick={() => setEditKey(isEditing ? null : c.key)}>{isEditing ? 'Close' : 'Tweak'}</button> : null}
                    </div>
                    {isEditing ? (
                      <div className="tiny" style={{ marginTop: 8 }}>
                        <div className="kicker" style={{ marginBottom: 6 }}>Overrides (weeks)</div>
                        <div className="formRow" style={{ marginBottom: 8 }}>
                          <label className="pill">Succession every
                            <input className="input" style={{ width: 90, marginLeft: 10 }} type="number" step="1" value={ov.successionEveryWeeks ?? ''}
                              onChange={async (e) => {
                                if (!profileId) return;
                                const v = e.target.value === '' ? undefined : Number(e.target.value);
                                await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: { ...ov, successionEveryWeeks: Number.isFinite(v as any) ? v : undefined } });
                                await refreshSelected(profileId);
                              }} />
                          </label>
                          <label className="pill">takes
                            <input className="input" style={{ width: 90, marginLeft: 10 }} type="number" step="1" value={ov.successionCount ?? ''}
                              onChange={async (e) => {
                                if (!profileId) return;
                                const v = e.target.value === '' ? undefined : Number(e.target.value);
                                await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: { ...ov, successionCount: Number.isFinite(v as any) ? v : undefined } });
                                await refreshSelected(profileId);
                              }} />
                          </label>
                          <div className="tiny">Optional. Adds repeated sow dates within the direct-sow window (best for greens/roots).</div>
                        </div>

                        <div className="formRow" style={{ marginBottom: 8 }}>
                          <label className="pill">Yield lb/cell
                            <input className="input" style={{ width: 90, marginLeft: 10 }} type="number" step="0.1" value={ov.yieldLbPerCell ?? c.yieldLbPerCell ?? ''}
                              onChange={async (e) => {
                                if (!profileId) return;
                                const v = e.target.value === '' ? undefined : Number(e.target.value);
                                await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: { ...ov, yieldLbPerCell: Number.isFinite(v as any) ? v : undefined } });
                                await refreshSelected(profileId);
                              }} />
                          </label>
                          <label className="pill">kcal/lb
                            <input className="input" style={{ width: 90, marginLeft: 10 }} type="number" step="1" value={ov.kcalPerLb ?? c.kcalPerLb ?? ''}
                              onChange={async (e) => {
                                if (!profileId) return;
                                const v = e.target.value === '' ? undefined : Number(e.target.value);
                                await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: { ...ov, kcalPerLb: Number.isFinite(v as any) ? v : undefined } });
                                await refreshSelected(profileId);
                              }} />
                          </label>
                          <div className="tiny">These are rough assumptions used by Yield Estimator. Override for your varieties/spacing.</div>
                        </div>

                        {season === 'spring' ? (
                          <div className="formRow">
                            <label className="pill">Start indoors
                              <input className="input" style={{ width: 90, marginLeft: 10 }} type="number" step="1" value={ov.startIndoorsWeeks ?? c.startIndoorsWeeks ?? ''}
                                onChange={async (e) => {
                                  if (!profileId) return;
                                  const v = e.target.value === '' ? undefined : Number(e.target.value);
                                  await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: { ...ov, startIndoorsWeeks: Number.isFinite(v as any) ? v : undefined } });
                                  await refreshSelected(profileId);
                                }} />
                            </label>
                            <label className="pill">Transplant
                              <input className="input" style={{ width: 90, marginLeft: 10 }} type="number" step="1" value={ov.transplantWeeks ?? c.transplantWeeks ?? ''}
                                onChange={async (e) => {
                                  if (!profileId) return;
                                  const v = e.target.value === '' ? undefined : Number(e.target.value);
                                  await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: { ...ov, transplantWeeks: Number.isFinite(v as any) ? v : undefined } });
                                  await refreshSelected(profileId);
                                }} />
                            </label>
                            <label className="pill">Direct sow from
                              <input className="input" style={{ width: 90, marginLeft: 10 }} type="number" step="1" value={ov.directSowFromWeeks ?? c.directSowFromWeeks ?? ''}
                                onChange={async (e) => {
                                  if (!profileId) return;
                                  const v = e.target.value === '' ? undefined : Number(e.target.value);
                                  await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: { ...ov, directSowFromWeeks: Number.isFinite(v as any) ? v : undefined } });
                                  await refreshSelected(profileId);
                                }} />
                            </label>
                            <label className="pill">to
                              <input className="input" style={{ width: 90, marginLeft: 10 }} type="number" step="1" value={ov.directSowToWeeks ?? c.directSowToWeeks ?? ''}
                                onChange={async (e) => {
                                  if (!profileId) return;
                                  const v = e.target.value === '' ? undefined : Number(e.target.value);
                                  await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: { ...ov, directSowToWeeks: Number.isFinite(v as any) ? v : undefined } });
                                  await refreshSelected(profileId);
                                }} />
                            </label>
                          </div>
                        ) : (
                          <div className="formRow">
                            <label className="pill">Fall start indoors
                              <input className="input" style={{ width: 90, marginLeft: 10 }} type="number" step="1" value={ov.fallStartIndoorsWeeks ?? c.fallStartIndoorsWeeks ?? ''}
                                onChange={async (e) => {
                                  if (!profileId) return;
                                  const v = e.target.value === '' ? undefined : Number(e.target.value);
                                  await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: { ...ov, fallStartIndoorsWeeks: Number.isFinite(v as any) ? v : undefined } });
                                  await refreshSelected(profileId);
                                }} />
                            </label>
                            <label className="pill">Fall transplant
                              <input className="input" style={{ width: 90, marginLeft: 10 }} type="number" step="1" value={ov.fallTransplantWeeks ?? c.fallTransplantWeeks ?? ''}
                                onChange={async (e) => {
                                  if (!profileId) return;
                                  const v = e.target.value === '' ? undefined : Number(e.target.value);
                                  await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: { ...ov, fallTransplantWeeks: Number.isFinite(v as any) ? v : undefined } });
                                  await refreshSelected(profileId);
                                }} />
                            </label>
                            <label className="pill">Fall direct sow from
                              <input className="input" style={{ width: 90, marginLeft: 10 }} type="number" step="1" value={ov.fallDirectSowFromWeeks ?? c.fallDirectSowFromWeeks ?? ''}
                                onChange={async (e) => {
                                  if (!profileId) return;
                                  const v = e.target.value === '' ? undefined : Number(e.target.value);
                                  await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: { ...ov, fallDirectSowFromWeeks: Number.isFinite(v as any) ? v : undefined } });
                                  await refreshSelected(profileId);
                                }} />
                            </label>
                            <label className="pill">to
                              <input className="input" style={{ width: 90, marginLeft: 10 }} type="number" step="1" value={ov.fallDirectSowToWeeks ?? c.fallDirectSowToWeeks ?? ''}
                                onChange={async (e) => {
                                  if (!profileId) return;
                                  const v = e.target.value === '' ? undefined : Number(e.target.value);
                                  await window.wsg.planting.selectedSet({ profileId, cropKey: c.key, overrides: { ...ov, fallDirectSowToWeeks: Number.isFinite(v as any) ? v : undefined } });
                                  await refreshSelected(profileId);
                                }} />
                            </label>
                          </div>
                        )}
                      </div>
                    ) : null}
                  </div>
                  <div className="tiny">{c.notes || ''}</div>
                  <div />
                </div>
              );
            })}
          </div>
        </div>

        <div className="cardWide">
          <div className="kicker">SCHEDULE</div>
          {schedule.length === 0 ? (
            <div className="tiny" style={{ marginTop: 10 }}>Select crops above to generate a schedule.</div>
          ) : (
            <div className="table" style={{ marginTop: 10 }}>
              <div className="tr th" style={{ gridTemplateColumns: '1.5fr 1fr 1fr 1.5fr' }}>
                <div>Crop</div><div>Start indoors</div><div>Transplant</div><div>Direct sow window</div>
              </div>
              {schedule.map(r => (
                <div key={r.key} className="tr" style={{ gridTemplateColumns: '1.5fr 1fr 1fr 1.5fr' }}>
                  <div>{r.name}</div>
                  <div>{r.startIndoors || '—'}</div>
                  <div>{r.transplant || '—'}</div>
                  <div className="tiny">{r.directSowWindow || '—'}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <BedMap profileId={profileId} crops={CROPS} />
        <YieldEstimator profileId={profileId} crops={CROPS} selectedOverrides={selected} />
      </div>
    </section>
  );
}

function YieldEstimator({
  profileId,
  crops,
  selectedOverrides,
}: {
  profileId: number | null;
  crops: Array<{ key: string; name: string; yieldLbPerCell?: number; kcalPerLb?: number }>;
  selectedOverrides: Record<string, any>;
}) {
  const [cells, setCells] = useState<any[]>([]);

  async function refresh() {
    if (!profileId) return;
    setCells(await window.wsg.planting.bedCellsList(profileId));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId]);

  const rows = useMemo(() => {
    if (!profileId) return [] as Array<{ cropKey: string; crop: string; cells: number; lb: number; kcal: number }>;

    const counts = new Map<string, number>();
    for (const c of cells) {
      if (!c.cropKey) continue;
      counts.set(c.cropKey, (counts.get(c.cropKey) || 0) + 1);
    }

    const out: Array<{ cropKey: string; crop: string; cells: number; lb: number; kcal: number }> = [];
    for (const [cropKey, n] of counts.entries()) {
      const preset = crops.find(x => x.key === cropKey);
      const ov = selectedOverrides[cropKey] || {};
      const lbPerCell = Number(ov.yieldLbPerCell ?? preset?.yieldLbPerCell ?? 0);
      const kcalPerLb = Number(ov.kcalPerLb ?? preset?.kcalPerLb ?? 0);
      const lb = n * (Number.isFinite(lbPerCell) ? lbPerCell : 0);
      const kcal = lb * (Number.isFinite(kcalPerLb) ? kcalPerLb : 0);
      out.push({ cropKey, crop: preset?.name || cropKey, cells: n, lb, kcal });
    }
    return out.sort((a, b) => b.kcal - a.kcal);
  }, [profileId, cells, crops, selectedOverrides]);

  const totals = useMemo(() => {
    const totalLb = rows.reduce((s, r) => s + r.lb, 0);
    const totalKcal = rows.reduce((s, r) => s + r.kcal, 0);
    const daysAt2000 = totalKcal / 2000;
    return { totalLb, totalKcal, daysAt2000 };
  }, [rows]);

  if (!profileId) return null;

  return (
    <div className="cardWide">
      <div className="kicker">YIELD ESTIMATOR (V0)</div>
      <div className="tiny" style={{ marginTop: 6 }}>
        Uses your Bed Map crop assignments × (lb/cell) × (kcal/lb). This is a rough planner, not agronomy gospel.
      </div>

      {rows.length === 0 ? (
        <div className="tiny" style={{ marginTop: 10 }}>Assign crops in the Bed Map above to estimate yields.</div>
      ) : (
        <>
          <div className="table" style={{ marginTop: 10 }}>
            <div className="tr th" style={{ gridTemplateColumns: '2fr .8fr 1fr 1fr' }}>
              <div>Crop</div><div>Cells</div><div>Weight</div><div>Calories</div>
            </div>
            {rows.map(r => (
              <div key={r.cropKey} className="tr" style={{ gridTemplateColumns: '2fr .8fr 1fr 1fr' }}>
                <div>{r.crop}</div>
                <div>{r.cells}</div>
                <div>{r.lb.toFixed(1)} lb</div>
                <div>{Math.round(r.kcal).toLocaleString()} kcal</div>
              </div>
            ))}
            <div className="tr th" style={{ gridTemplateColumns: '2fr .8fr 1fr 1fr' }}>
              <div>TOTAL</div><div></div><div>{totals.totalLb.toFixed(1)} lb</div><div>{Math.round(totals.totalKcal).toLocaleString()} kcal</div>
            </div>
          </div>
          <div className="tiny" style={{ marginTop: 8 }}>At 2,000 kcal/day, that’s ~{totals.daysAt2000.toFixed(1)} days of calories.</div>
        </>
      )}
    </div>
  );
}

function BedMap({ profileId, crops }: { profileId: number | null; crops: Array<{ key: string; name: string }> }) {
  const [plan, setPlan] = useState<any | null>(null);
  const [cells, setCells] = useState<any[]>([]);
  const [draft, setDraft] = useState({ name: 'Main beds', rows: 4, cols: 4 });
  const [paintCrop, setPaintCrop] = useState<string>('');

  async function refresh() {
    if (!profileId) return;
    const p = await window.wsg.planting.bedPlanGet(profileId);
    if (p) {
      setPlan(p);
      setDraft({ name: p.name || 'Main beds', rows: Number(p.rows || 4), cols: Number(p.cols || 4) });
    } else {
      const created = await window.wsg.planting.bedPlanUpsert({ profileId, name: 'Main beds', rows: 4, cols: 4 });
      const p2 = await window.wsg.planting.bedPlanGet(profileId);
      setPlan(p2 || created);
    }
    setCells(await window.wsg.planting.bedCellsList(profileId));
  }

  useEffect(() => { refresh(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [profileId]);

  const cellMap = useMemo(() => {
    const m = new Map<string, any>();
    for (const c of cells) m.set(`${c.r},${c.c}`, c);
    return m;
  }, [cells]);

  const cropName = (key: string | null) => {
    if (!key) return '';
    return crops.find(c => c.key === key)?.name || key;
  };

  if (!profileId) return null;

  return (
    <div className="cardWide">
      <div className="kicker">BED MAP (V0)</div>
      <div className="tiny" style={{ marginTop: 6 }}>Simple grid mapping tied to this planting profile. Click cells to assign a crop. (Next: multiple beds, notes, rotations.)</div>

      <div className="formRow" style={{ marginTop: 10 }}>
        <input className="input" value={draft.name} onChange={(e) => setDraft(d => ({ ...d, name: e.target.value }))} />
        <input className="input" type="number" min={1} max={20} value={draft.rows} onChange={(e) => setDraft(d => ({ ...d, rows: Number(e.target.value) }))} />
        <input className="input" type="number" min={1} max={20} value={draft.cols} onChange={(e) => setDraft(d => ({ ...d, cols: Number(e.target.value) }))} />
        <button className="btn" onClick={async () => { await window.wsg.planting.bedPlanUpsert({ profileId, ...draft }); await refresh(); }}>Save grid</button>
        <button className="btn ghost" onClick={async () => { await window.wsg.planting.bedCellsClear(profileId); await refresh(); }}>Clear cells</button>
      </div>

      <div className="formRow" style={{ marginTop: 10 }}>
        <select className="select" value={paintCrop} onChange={(e) => setPaintCrop(e.target.value)}>
          <option value="">Paint crop…</option>
          {crops.map(c => <option key={c.key} value={c.key}>{c.name}</option>)}
          <option value="__CLEAR__">(clear cell)</option>
        </select>
        <div className="tiny">Select a crop, then click cells.</div>
      </div>

      {plan ? (
        <div style={{ marginTop: 12, display: 'grid', gap: 6 }}>
          {Array.from({ length: plan.rows }).map((_, r) => (
            <div key={r} style={{ display: 'grid', gridTemplateColumns: `repeat(${plan.cols}, 1fr)`, gap: 6 }}>
              {Array.from({ length: plan.cols }).map((__, c) => {
                const cell = cellMap.get(`${r},${c}`);
                const k = cell?.cropKey ?? null;
                return (
                  <button
                    key={c}
                    className="btn ghost"
                    style={{ textAlign: 'left', padding: 10, minHeight: 46 }}
                    onClick={async () => {
                      if (!paintCrop) return;
                      const newKey = paintCrop === '__CLEAR__' ? null : paintCrop;
                      await window.wsg.planting.bedCellSet({ profileId, r, c, cropKey: newKey, note: '' });
                      await refresh();
                    }}
                    title={k ? cropName(k) : '(empty)'}
                  >
                    <div className="tiny">{r + 1},{c + 1}</div>
                    <div style={{ fontSize: 12 }}>{k ? cropName(k) : '—'}</div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Inventory() {
  const [items, setItems] = useState<any[]>([]);
  const [draft, setDraft] = useState({ name: '', category: 'General', qty: 1, unit: 'each', location: '', expiresAt: '', notes: '' });

  async function refresh() {
    setItems(await window.wsg.inventory.list());
  }

  useEffect(() => {
    refresh();
  }, []);

  async function add() {
    if (!draft.name.trim()) return;
    await window.wsg.inventory.upsert({ ...draft, expiresAt: draft.expiresAt || null });
    setDraft({ name: '', category: 'General', qty: 1, unit: 'each', location: '', expiresAt: '', notes: '' });
    await refresh();
  }

  return (
    <section>
      <div className="panelHeader">
        <h1>Inventory</h1>
        <div className="tiny">Track food, meds, tools. Stored locally in SQLite.</div>
      </div>

      <div className="formRow">
        <input className="input" placeholder="Item" value={draft.name} onChange={e => setDraft(d => ({ ...d, name: e.target.value }))} />
        <input className="input" placeholder="Category" value={draft.category} onChange={e => setDraft(d => ({ ...d, category: e.target.value }))} />
        <input className="input" type="number" step="0.1" placeholder="Qty" value={draft.qty} onChange={e => setDraft(d => ({ ...d, qty: Number(e.target.value) }))} />
        <input className="input" placeholder="Unit" value={draft.unit} onChange={e => setDraft(d => ({ ...d, unit: e.target.value }))} />
        <button className="btn" onClick={add}>Add</button>
      </div>

      <div className="table">
        <div className="tr th">
          <div>Name</div><div>Category</div><div>Qty</div><div>Unit</div><div>Location</div><div>Expires</div><div></div>
        </div>
        {items.map(it => (
          <div className="tr" key={it.id}>
            <div>{it.name}</div>
            <div>{it.category}</div>
            <div>{it.qty}</div>
            <div>{it.unit}</div>
            <div>{it.location}</div>
            <div>{it.expiresAt ? String(it.expiresAt).slice(0, 10) : '-'}</div>
            <div>
              <button className="btn ghost" onClick={async () => { await window.wsg.inventory.remove(it.id); await refresh(); }}>Remove</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Checklists() {
  const [lists, setLists] = useState<any[]>([]);
  const [newName, setNewName] = useState('');
  const [templates, setTemplates] = useState<Array<{ id: string; name: string; items: string[] }>>([]);
  const [templateId, setTemplateId] = useState<string>('');

  async function refresh() {
    setLists(await window.wsg.checklists.list());
  }
  useEffect(() => {
    refresh();
    window.wsg.templates.checklists().then((t) => {
      setTemplates(t);
      if (t.length) setTemplateId(t[0].id);
    });
  }, []);

  async function create() {
    const nm = newName.trim() || 'New Checklist';
    await window.wsg.checklists.create(nm);
    setNewName('');
    await refresh();
  }

  async function createFromTemplate() {
    const tpl = templates.find(t => t.id === templateId);
    if (!tpl) return;
    const cl = await window.wsg.checklists.create(tpl.name);
    for (const it of tpl.items) {
      // eslint-disable-next-line no-await-in-loop
      await window.wsg.checklists.addItem({ checklistId: cl.id, text: it });
    }
    await refresh();
  }

  return (
    <section>
      <div className="panelHeader">
        <h1>Checklists</h1>
        <div className="controls">
          <input className="input" placeholder="New checklist name" value={newName} onChange={e => setNewName(e.target.value)} />
          <button className="btn" onClick={create}>Create</button>
        </div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker" style={{ marginBottom: 8 }}>TEMPLATES</div>
        <div className="formRow" style={{ margin: 0 }}>
          <select className="select" value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
            {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <button className="btn" onClick={createFromTemplate}>Create from Template</button>
          <div className="tiny">(Pack list, bug-out, winter prep, canning day)</div>
        </div>
      </div>

      <div className="stack">
        {lists.map(cl => (
          <ChecklistCard key={cl.id} checklist={cl} onChange={refresh} />
        ))}
      </div>
    </section>
  );
}

function ChecklistCard({ checklist, onChange }: { checklist: any; onChange: () => void }) {
  const [text, setText] = useState('');
  const [name, setName] = useState(String(checklist.name || ''));
  const [editingTitle, setEditingTitle] = useState(false);

  useEffect(() => {
    setName(String(checklist.name || ''));
  }, [checklist.name]);

  const items = Array.isArray(checklist.items) ? checklist.items : [];

  return (
    <div className="cardWide">
      <div className="cardWideHeader">
        <div style={{ width: '100%' }}>
          {editingTitle ? (
            <div className="formRow" style={{ margin: 0 }}>
              <input className="input" value={name} onChange={e => setName(e.target.value)} style={{ flex: 1 }} />
              <button
                className="btn"
                onClick={async () => {
                  await window.wsg.checklists.rename({ checklistId: checklist.id, name });
                  setEditingTitle(false);
                  onChange();
                }}
              >
                Save
              </button>
              <button className="btn ghost" onClick={() => { setName(String(checklist.name || '')); setEditingTitle(false); }}>Cancel</button>
            </div>
          ) : (
            <div className="formRow" style={{ margin: 0, justifyContent: 'space-between' }}>
              <div>
                <div className="cardTitle">{checklist.name}</div>
                <div className="cardMeta">Created {String(checklist.createdAt).slice(0, 10)}</div>
              </div>
              <button className="btn ghost" onClick={() => setEditingTitle(true)}>Edit Title</button>
            </div>
          )}
        </div>
      </div>

      <div className="formRow">
        <input className="input" placeholder="Add item…" value={text} onChange={e => setText(e.target.value)} />
        <button
          className="btn"
          onClick={async () => {
            if (!text.trim()) return;
            await window.wsg.checklists.addItem({ checklistId: checklist.id, text });
            setText('');
            onChange();
          }}
        >
          Add
        </button>

        <div className="tiny" style={{ marginLeft: 'auto' }}>{items.filter((i: any) => i.done).length}/{items.length} done</div>
      </div>

      <div className="list">
        {items.map((it: any) => (
          <div key={it.id} className={`listItem ${it.done ? 'done' : ''}`}>
            <input
              type="checkbox"
              checked={!!it.done}
              onChange={async () => {
                await window.wsg.checklists.toggleItem({ itemId: it.id, done: !it.done });
                onChange();
              }}
            />
            <span style={{ flex: 1 }}>{it.text}</span>
            <button
              className="btn ghost"
              onClick={async () => {
                await window.wsg.checklists.removeItem({ itemId: it.id });
                onChange();
              }}
              title="Remove item"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Notes() {
  const [notes, setNotes] = useState<any[]>([]);
  const [draft, setDraft] = useState({ title: '', body: '' });

  async function refresh() {
    setNotes(await window.wsg.notes.list());
  }
  useEffect(() => { refresh(); }, []);

  return (
    <section>
      <div className="panelHeader">
        <h1>Notes</h1>
        <div className="tiny">Personal annotations. Stored locally.</div>
      </div>

      <div className="cardWide">
        <div className="formCol">
          <input className="input" placeholder="Title" value={draft.title} onChange={e => setDraft(d => ({ ...d, title: e.target.value }))} />
          <textarea className="textarea" placeholder="Write your own SOPs, recipes, routes, contacts…" value={draft.body} onChange={e => setDraft(d => ({ ...d, body: e.target.value }))} />
          <button className="btn" onClick={async () => { await window.wsg.notes.upsert({ ...draft, tags: [] }); setDraft({ title: '', body: '' }); await refresh(); }}>Save Note</button>
        </div>
      </div>

      <div className="stack">
        {notes.map(n => (
          <div className="cardWide" key={n.id}>
            <div className="cardWideHeader">
              <div>
                <div className="cardTitle">{n.title}</div>
                <div className="cardMeta">Updated {String(n.updatedAt).slice(0, 19).replace('T', ' ')}</div>
              </div>
              <button className="btn ghost" onClick={async () => { await window.wsg.notes.remove(n.id); await refresh(); }}>Remove</button>
            </div>
            <pre className="noteBody">{n.body}</pre>
          </div>
        ))}
      </div>
    </section>
  );
}

function Maps() {
  const [searchParams] = useSearchParams();
  const flyToRef = useRef<{ lat: number; lon: number } | null>(null);

  const mapRef = useRef<HTMLDivElement>(null);
  const [_mapStatus, setMapStatus] = useState<{ ok: boolean; baseUrl: string } | null>(null);
  const [packs, setPacks] = useState<any[]>([]);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [defaultCenter, setDefaultCenter] = useState<{ lat: number; lon: number } | false | null>(null);

  const [markers, setMarkers] = useState<Array<{ id: number; name: string; type: string; lat: number; lon: number; note: string; tags?: string[] }>>([]);
  const [newMarker, setNewMarker] = useState({ name: '', type: 'general', note: '', tags: '' });
  const [pendingCoord, setPendingCoord] = useState<{ lat: number; lng: number } | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any[]>([]);

  useEffect(() => {
    window.wsg.maps.status().then(setMapStatus);
    window.wsg.maps.listPacks().then(setPacks);

    // Parse desired fly-to from URL (perfect navigation target)
    const latQ = searchParams.get('lat');
    const lonQ = searchParams.get('lon');
    const lat = latQ != null ? Number(latQ) : NaN;
    const lon = lonQ != null ? Number(lonQ) : NaN;
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      flyToRef.current = { lat, lon };
    }

    // Load default map center from settings (home location)
    window.wsg.settings.get('homeLocation').then((v) => {
      if (v && Number.isFinite(Number(v.lat)) && Number.isFinite(Number(v.lon))) {
        setDefaultCenter({ lat: Number(v.lat), lon: Number(v.lon) });
      } else {
        setDefaultCenter(false);
      }
    }).catch(() => setDefaultCenter(false));

    // Load markers from SQLite
    window.wsg.maps.markersList().then((ms) => {
      setMarkers((ms || []).map(m => ({ id: m.id, name: m.name, type: m.type || 'general', note: m.note || '', lat: m.lat, lon: m.lon, tags: m.tags || [] })));
    });

    // One-time: migrate any old localStorage markers into SQLite (best effort)
    try {
      const saved = localStorage.getItem('wsg_markers');
      if (saved) {
        const legacy = JSON.parse(saved);
        if (Array.isArray(legacy) && legacy.length) {
          Promise.all(legacy.map((m: any) => window.wsg.maps.markersAdd({
            name: String(m.name || 'Marker'),
            type: 'general',
            note: String(m.note || ''),
            lat: Number(m.lat),
            lon: Number(m.lng ?? m.lon),
            tags: ['legacy'],
          }))).then(() => window.wsg.maps.markersList().then((ms) => {
            setMarkers((ms || []).map(m => ({ id: m.id, name: m.name, type: m.type || 'general', note: m.note || '', lat: m.lat, lon: m.lon, tags: m.tags || [] })));
            localStorage.removeItem('wsg_markers');
          }));
        }
      }
    } catch {}
  }, [searchParams]);


  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    // Wait until we know whether there is a home location before creating the map,
    // otherwise we'd render once centered on SF and then jump.
    if (defaultCenter === null) return;

    import('maplibre-gl').then((maplibregl) => {
      import('maplibre-gl/dist/maplibre-gl.css');

      const map = new maplibregl.default.Map({
        container: mapRef.current!,
        style: {
          version: 8,
          sources: {
            'carto-voyager': {
              type: 'raster',
              tiles: [
                'https://a.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
                'https://b.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
                'https://c.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png',
              ],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors © CARTO',
            },
          },
          layers: [
            {
              id: 'carto-voyager-layer',
              type: 'raster',
              source: 'carto-voyager',
              minzoom: 0,
              maxzoom: 19,
            },
          ],
        },
        center: (defaultCenter && typeof defaultCenter !== 'boolean') ? [defaultCenter.lon, defaultCenter.lat] : [-122.4, 37.8],
        zoom: (defaultCenter && typeof defaultCenter !== 'boolean') ? 12 : 10,
      });

      map.addControl(new maplibregl.default.NavigationControl(), 'top-left');
      map.addControl(new maplibregl.default.ScaleControl({ unit: 'imperial' }), 'bottom-right');

      map.on('mousemove', (e: any) => {
        setCoords({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      });

      map.on('click', (e: any) => {
        setPendingCoord({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      });

      mapInstanceRef.current = map;

      // If URL specified a target point, fly there once map is ready.
      if (flyToRef.current) {
        map.flyTo({ center: [flyToRef.current.lon, flyToRef.current.lat], zoom: 14 });
        flyToRef.current = null;
      }
    });

    return () => {
      mapInstanceRef.current?.remove();
      mapInstanceRef.current = null;
    };
  }, [defaultCenter]);

  function markerColor(type: string) {
    const t = String(type || 'general').toLowerCase();
    if (t === 'forage') return '#55ff8a';
    if (t === 'water') return '#4fb8ff';
    if (t === 'hazard') return '#ff6b5a';
    if (t === 'resource') return '#ffe08a';
    if (t === 'livestock') return '#d6a6ff';
    if (t === 'home') return '#ffffff';
    return 'var(--glow)';
  }

  // Sync markers to map
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    import('maplibre-gl').then((maplibregl) => {
      // Clear existing
      markersLayerRef.current.forEach((m) => m.remove());
      markersLayerRef.current = [];

      // Add new
      markers.forEach((m) => {
        const el = document.createElement('div');
        const col = markerColor((m as any).type);
        el.style.cssText = `width:20px;height:20px;background:${col};border-radius:50%;border:2px solid #050b08;cursor:pointer;box-shadow:0 0 12px rgba(70,255,177,.5);`;
        const marker = new maplibregl.default.Marker({ element: el })
          .setLngLat([m.lon, m.lat])
          .setPopup(new maplibregl.default.Popup().setHTML(`<strong>${m.name}</strong><br/><span style="opacity:.8">${(m as any).type || 'general'}</span><br/>${m.note || ''}`))
          .addTo(mapInstanceRef.current);
        markersLayerRef.current.push(marker);
      });
    });
  }, [markers]);

  async function addMarker() {
    if (!pendingCoord || !newMarker.name.trim()) return;
    const tags = newMarker.tags
      ? newMarker.tags.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    await window.wsg.maps.markersAdd({
      name: newMarker.name.trim(),
      type: newMarker.type,
      note: newMarker.note.trim(),
      lat: pendingCoord.lat,
      lon: pendingCoord.lng,
      tags,
    });

    const ms = await window.wsg.maps.markersList();
    setMarkers((ms || []).map(m => ({ id: m.id, name: m.name, type: m.type || 'general', note: m.note || '', lat: m.lat, lon: m.lon, tags: m.tags || [] })));

    setNewMarker({ name: '', type: 'general', note: '', tags: '' });
    setPendingCoord(null);
  }

  function flyTo(m: { lat: number; lon: number }) {
    mapInstanceRef.current?.flyTo({ center: [m.lon, m.lat], zoom: 14 });
  }

  // (Removed) fly-to is now done via URL params /maps?lat=..&lon=..

  async function addPackFromFile() {
    // In a real app we'd use Electron dialog. For now, prompt for path.
    const filePath = prompt('Enter full path to .pmtiles file:');
    if (!filePath) return;
    const name = filePath.split('/').pop() || 'Map Pack';
    await window.wsg.maps.addPack({ name, type: 'pmtiles', filePath });
    setPacks(await window.wsg.maps.listPacks());
  }

  return (
    <section>
      <div className="panelHeader">
        <h1>Maps</h1>
        <div className="controls">
          <button className="btn" onClick={addPackFromFile}>Add Offline Pack</button>
        </div>
      </div>

      <div className="mapWrap">
        <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

        {coords && (
          <div className="coordBox">
            {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
          </div>
        )}

        <div className="markerPanel">
          <div className="kicker" style={{ marginBottom: 8 }}>MARKERS</div>

          {pendingCoord && (
            <div style={{ marginBottom: 12 }}>
              <div className="tiny" style={{ marginBottom: 6 }}>
                Click location: {pendingCoord.lat.toFixed(4)}, {pendingCoord.lng.toFixed(4)}
              </div>
              <input
                className="input"
                placeholder="Marker name"
                value={newMarker.name}
                onChange={(e) => setNewMarker((n) => ({ ...n, name: e.target.value }))}
                style={{ marginBottom: 6, width: '100%' }}
              />
              <select
                className="select"
                value={newMarker.type}
                onChange={(e) => setNewMarker((n) => ({ ...n, type: e.target.value }))}
                style={{ marginBottom: 6, width: '100%' }}
              >
                <option value="general">General</option>
                <option value="forage">Forage</option>
                <option value="water">Water</option>
                <option value="hazard">Hazard</option>
                <option value="resource">Resource</option>
                <option value="livestock">Livestock</option>
              </select>
              <input
                className="input"
                placeholder="Note (optional)"
                value={newMarker.note}
                onChange={(e) => setNewMarker((n) => ({ ...n, note: e.target.value }))}
                style={{ marginBottom: 6, width: '100%' }}
              />
              <input
                className="input"
                placeholder="Tags (comma-separated, optional)"
                value={newMarker.tags}
                onChange={(e) => setNewMarker((n) => ({ ...n, tags: e.target.value }))}
                style={{ marginBottom: 6, width: '100%' }}
              />
              <button className="btn" onClick={addMarker} style={{ width: '100%' }}>
                Save Marker
              </button>
              <button className="btn ghost" onClick={async () => {
                if (!pendingCoord) return;
                const lat = pendingCoord.lat;
                const lon = pendingCoord.lng;
                await window.wsg.settings.set({ key: 'homeLocation', value: { label: 'Home', lat, lon } });
                await window.wsg.maps.markersSetHome({ name: 'Home', note: 'Default map center', lat, lon });
                alert('Home location saved. Maps will default to this location on launch.');
              }} style={{ width: '100%', marginTop: 6 }}>
                Set as Home Location
              </button>
            </div>
          )}

          {markers.length === 0 && !pendingCoord && (
            <div className="tiny">Click the map to add markers.</div>
          )}

          {markers.map((m) => (
            <div key={m.id} className="markerItem" onClick={() => flyTo(m)}>
              <div>
                <div className="markerName">{m.name}</div>
                <div className="markerCoords">{m.lat.toFixed(4)}, {m.lon.toFixed(4)}</div>
                {m.tags?.length ? <div className="tiny">{m.tags.join(', ')}</div> : null}
              </div>
              <button
                className="btn ghost"
                onClick={async (e) => {
                  e.stopPropagation();
                  await window.wsg.maps.markersRemove(m.id);
                  const ms = await window.wsg.maps.markersList();
                  setMarkers((ms || []).map(mm => ({ id: mm.id, name: mm.name, type: mm.type || 'general', note: mm.note || '', lat: mm.lat, lon: mm.lon, tags: mm.tags || [] })));
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {packs.length > 0 && (
        <div className="cardWide" style={{ marginTop: 12 }}>
          <div className="kicker">OFFLINE PACKS</div>
          {packs.map((p) => (
            <div key={p.id} className="row">
              <div>{p.name}</div>
              <button
                className="btn ghost"
                onClick={async () => {
                  await window.wsg.maps.removePack(p.id);
                  setPacks(await window.wsg.maps.listPacks());
                }}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Forage() {
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [seasonFilter, setSeasonFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [groupByLocation, setGroupByLocation] = useState(true);
  const [forageMarkers, setForageMarkers] = useState<any[]>([]);

  const [draft, setDraft] = useState({
    name: '',
    category: 'Plant',
    location: '',
    lat: '',
    lon: '',
    mapMarkerId: null as null | number,
    date: new Date().toISOString().slice(0, 10),
    season: '',
    qty: '',
    unit: '',
    notes: '',
  });

  async function refresh() {
    setRows(await window.wsg.forage.list());
    const ms = await window.wsg.maps.markersList();
    setForageMarkers((ms || []).filter(m => {
      const t = String(m.type || '').toLowerCase();
      const tags = Array.isArray(m.tags) ? m.tags.map((x: any) => String(x).toLowerCase()) : [];
      return t === 'forage' || tags.includes('forage');
    }));
  }

  useEffect(() => { refresh(); }, []);

  const seasonGuess = useMemo(() => {
    const m = new Date(draft.date + 'T00:00:00').getMonth() + 1;
    if (m <= 2) return 'Winter';
    if (m <= 5) return 'Spring';
    if (m <= 8) return 'Summer';
    if (m <= 11) return 'Fall';
    return 'Winter';
  }, [draft.date]);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    const sf = seasonFilter.trim().toLowerCase();
    const cf = categoryFilter.trim().toLowerCase();

    return (rows || []).filter(r => {
      const hay = `${r.name || ''} ${r.category || ''} ${r.location || ''} ${r.season || ''} ${r.notes || ''}`.toLowerCase();
      if (qq && !hay.includes(qq)) return false;
      if (sf && String(r.season || '').toLowerCase() !== sf) return false;
      if (cf && String(r.category || '').toLowerCase() !== cf) return false;
      return true;
    });
  }, [rows, q, seasonFilter, categoryFilter]);

  const spots = useMemo(() => {
    const map = new Map<string, { location: string; hits: number; lastDate: string; seasons: Set<string>; items: Set<string> }>();
    for (const r of filtered) {
      const loc = (r.location || '').trim() || '(no location)';
      const key = loc.toLowerCase();
      if (!map.has(key)) map.set(key, { location: loc, hits: 0, lastDate: '0000-00-00', seasons: new Set(), items: new Set() });
      const s = map.get(key)!;
      s.hits += 1;
      const d = String(r.date || '').slice(0, 10);
      if (d > s.lastDate) s.lastDate = d;
      if (r.season) s.seasons.add(String(r.season));
      if (r.name) s.items.add(String(r.name));
    }
    return [...map.values()].sort((a, b) => (b.hits - a.hits) || b.lastDate.localeCompare(a.lastDate));
  }, [filtered]);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Forage Logbook</h1>
          <div className="tiny">Log wild foods/medicinals + where/when you found them. Offline SQLite. (No ID safety checks — be smart.)</div>
        </div>
        <div className="controls">
          <button className="btn ghost" onClick={refresh}>Refresh</button>
          <button className="btn" onClick={() => {
            const title = 'Forage Logbook Export';
            const lines = [
              title,
              `Generated: ${new Date().toISOString()}`,
              `Filter: q=${q || '(none)'} season=${seasonFilter || '(any)'} category=${categoryFilter || '(any)'}`,
              '',
              ...filtered.map(r => `${String(r.date).slice(0,10)} | ${r.name} | ${r.category || ''} | ${r.season || ''} | ${r.location || ''} | ${r.qty != null ? `${r.qty} ${r.unit || ''}` : ''} | ${r.notes || ''}`),
            ];
            const html = `<!doctype html><html><head><meta charset='utf-8'/><title>${title}</title>
              <style>body{font-family:system-ui, -apple-system, Segoe UI, Roboto, sans-serif; padding:24px;} h1{margin:0 0 8px;} pre{white-space:pre-wrap; font-size:12px;}</style>
            </head><body>
              <h1>${title}</h1>
              <pre>${lines.join('\n')}</pre>
              <script>window.print();</script>
            </body></html>`;
            const w = window.open('', '_blank');
            if (w) { w.document.open(); w.document.write(html); w.document.close(); }
          }}>Export/Print</button>
        </div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">FILTERS</div>
        <div className="formRow" style={{ marginTop: 10 }}>
          <input className="input" placeholder="Search (name/location/notes)…" value={q} onChange={(e) => setQ(e.target.value)} />
          <input className="input" placeholder="Season filter (e.g., Spring)" value={seasonFilter} onChange={(e) => setSeasonFilter(e.target.value)} />
          <input className="input" placeholder="Category filter (e.g., Plant)" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} />
          <label className="pill" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
            <input type="checkbox" checked={groupByLocation} onChange={(e) => setGroupByLocation(e.target.checked)} />
            Known spots
          </label>
          <button className="btn ghost" onClick={() => { setQ(''); setSeasonFilter(''); setCategoryFilter(''); }}>Clear</button>
        </div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">FORAGE MARKERS (FROM MAPS)</div>
        <div className="tiny" style={{ marginTop: 6 }}>Markers on the Maps page do not automatically create logbook entries. Use this to convert a "forage" marker into a harvest/find entry.</div>
        {forageMarkers.length === 0 ? (
          <div className="tiny" style={{ marginTop: 10 }}>No map markers with type <b>Forage</b> found yet. (On Maps: click spot → set Type = Forage → Save Marker.)</div>
        ) : (
          <div className="table" style={{ marginTop: 10 }}>
            <div className="tr th" style={{ gridTemplateColumns: '1.5fr 1.5fr 1fr 1fr' }}>
              <div>Name</div><div>Note</div><div>Coords</div><div></div>
            </div>
            {forageMarkers.map(m => (
              <div key={m.id} className="tr" style={{ gridTemplateColumns: '1.5fr 1.5fr 1fr 1fr' }}>
                <div>{m.name}</div>
                <div className="tiny">{m.note || '—'}</div>
                <div className="tiny">{Number(m.lat).toFixed(4)}, {Number(m.lon).toFixed(4)}</div>
                <div>
                  <button className="btn ghost" onClick={() => {
                    setDraft(d => ({
                      ...d,
                      name: m.name || d.name,
                      category: 'Plant',
                      location: d.location || '',
                      lat: String(m.lat),
                      lon: String(m.lon),
                      mapMarkerId: m.id,
                      notes: (d.notes || m.note || '').trim(),
                    }));
                  }}>Load into form</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="cardWide">
        <div className="kicker">NEW ENTRY</div>
        <div className="formRow" style={{ marginTop: 10 }}>
          <input className="input" placeholder="Name (e.g., dandelion greens)" value={draft.name} onChange={(e) => setDraft(d => ({ ...d, name: e.target.value }))} />
          <input className="input" placeholder="Category (Plant/Fungus/Fish/Game/etc)" value={draft.category} onChange={(e) => setDraft(d => ({ ...d, category: e.target.value }))} />
          <input className="input" placeholder="Location (free text)" value={draft.location} onChange={(e) => setDraft(d => ({ ...d, location: e.target.value }))} />
        </div>
        <div className="formRow" style={{ marginTop: 10 }}>
          <label className="pill">Date
            <input className="input" style={{ width: 170, marginLeft: 10 }} type="date" value={draft.date} onChange={(e) => setDraft(d => ({ ...d, date: e.target.value }))} />
          </label>
          <input className="input" placeholder={`Season (optional, guess: ${seasonGuess})`} value={draft.season} onChange={(e) => setDraft(d => ({ ...d, season: e.target.value }))} />
          <input className="input" placeholder="Qty" value={draft.qty} onChange={(e) => setDraft(d => ({ ...d, qty: e.target.value }))} />
          <input className="input" placeholder="Unit (lb/oz/pcs/bunch/etc)" value={draft.unit} onChange={(e) => setDraft(d => ({ ...d, unit: e.target.value }))} />
        </div>
        <div className="formRow" style={{ marginTop: 10 }}>
          <input className="input" placeholder="Lat (optional)" value={draft.lat} onChange={(e) => setDraft(d => ({ ...d, lat: e.target.value }))} />
          <input className="input" placeholder="Lon (optional)" value={draft.lon} onChange={(e) => setDraft(d => ({ ...d, lon: e.target.value }))} />
          <input className="input" placeholder="Notes" value={draft.notes} onChange={(e) => setDraft(d => ({ ...d, notes: e.target.value }))} />
          <button className="btn" onClick={async () => {
            if (!draft.name.trim()) return;

            // If lat/lon provided, ensure there's a forage marker on the map.
            const lat = draft.lat ? Number(draft.lat) : null;
            const lon = draft.lon ? Number(draft.lon) : null;
            let mapMarkerId: number | null = draft.mapMarkerId;

            if (lat != null && lon != null && Number.isFinite(lat) && Number.isFinite(lon)) {
              if (!mapMarkerId) {
                // Try to find an existing marker within ~30m and same name/type to avoid duplicates.
                const ms = await window.wsg.maps.markersList();
                const nameKey = draft.name.trim().toLowerCase();
                const near = (ms || []).find(m => {
                  const dLat = Math.abs(Number(m.lat) - lat);
                  const dLon = Math.abs(Number(m.lon) - lon);
                  const close = dLat <= 0.0003 && dLon <= 0.0003; // ~30m-ish
                  const sameName = String(m.name || '').trim().toLowerCase() === nameKey;
                  const isForage = String(m.type || '').toLowerCase() === 'forage' || (Array.isArray(m.tags) && m.tags.map(String).map(s => s.toLowerCase()).includes('forage'));
                  return close && sameName && isForage;
                });
                if (near) {
                  mapMarkerId = near.id;
                } else {
                  const created = await window.wsg.maps.markersAdd({
                    name: draft.name.trim(),
                    type: 'forage',
                    note: draft.notes || '',
                    lat,
                    lon,
                    tags: ['forage'],
                  });
                  mapMarkerId = created?.id ?? null;
                }
              }
            }

            await window.wsg.forage.add({
              name: draft.name,
              category: draft.category,
              location: draft.location,
              lat,
              lon,
              mapMarkerId,
              date: draft.date,
              season: (draft.season || seasonGuess),
              qty: draft.qty ? Number(draft.qty) : null,
              unit: draft.unit,
              notes: draft.notes,
            });

            setDraft({ name: '', category: 'Plant', location: '', lat: '', lon: '', mapMarkerId: null, date: new Date().toISOString().slice(0, 10), season: '', qty: '', unit: '', notes: '' });
            await refresh();
          }}>Add</button>
        </div>
      </div>

      {groupByLocation ? (
        <div className="cardWide" style={{ marginTop: 12 }}>
          <div className="kicker">KNOWN SPOTS</div>
          {spots.length === 0 ? <div className="tiny" style={{ marginTop: 10 }}>No spots match the current filters.</div> : (
            <div className="table" style={{ marginTop: 10 }}>
              <div className="tr th" style={{ gridTemplateColumns: '2fr .8fr 1fr 2fr' }}>
                <div>Location</div><div>Hits</div><div>Last</div><div>Items / Seasons</div>
              </div>
              {spots.map(s => (
                <div key={s.location} className="tr" style={{ gridTemplateColumns: '2fr .8fr 1fr 2fr' }}>
                  <div>{s.location}</div>
                  <div>{s.hits}</div>
                  <div>{s.lastDate === '0000-00-00' ? '—' : s.lastDate}</div>
                  <div className="tiny">{[...s.items].slice(0, 6).join(', ')}{s.items.size > 6 ? '…' : ''} • {([...s.seasons].join(', ') || '—')}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      <div className="cardWide" style={{ marginTop: 12 }}>
        <div className="kicker">RECENT ENTRIES</div>
        {filtered.length === 0 ? <div className="tiny" style={{ marginTop: 10 }}>No entries match the current filters.</div> : (
          <div className="table" style={{ marginTop: 10 }}>
            <div className="tr th" style={{ gridTemplateColumns: '1.5fr 1fr 1.5fr .8fr 1fr 1.2fr' }}>
              <div>Name</div><div>Season</div><div>Location</div><div>Qty</div><div>Date</div><div>Actions</div>
            </div>
            {filtered.map(r => (
              <div key={r.id} className="tr" style={{ gridTemplateColumns: '1.5fr 1fr 1.5fr .8fr 1fr 1.2fr' }}>
                <div>
                  <div>{r.name}</div>
                  <div className="tiny">{r.category}{(r.notes ? ` • ${r.notes}` : '')}</div>
                </div>
                <div>{r.season || '—'}</div>
                <div className="tiny">
                  {r.location || '—'}
                  {(r.lat != null && r.lon != null) ? ` (${Number(r.lat).toFixed(3)}, ${Number(r.lon).toFixed(3)})` : ''}
                </div>
                <div>{r.qty != null ? `${r.qty} ${r.unit || ''}` : '—'}</div>
                <div>{String(r.date).slice(0,10)}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(r.lat != null && r.lon != null) ? (
                    <>
                      <button className="btn ghost" onClick={() => {
                        // Navigate to Maps with a precise target point.
                        window.location.hash = `#/maps?lat=${Number(r.lat)}&lon=${Number(r.lon)}`;
                      }}>Map</button>
                      <button className="btn ghost" onClick={async () => {
                        await window.wsg.maps.markersAdd({
                          name: `${r.name} (${r.location || 'spot'})`,
                          type: 'forage',
                          note: `Forage: ${r.category || ''} • ${r.season || ''} • ${String(r.date).slice(0,10)}${r.notes ? ` • ${r.notes}` : ''}`,
                          lat: Number(r.lat),
                          lon: Number(r.lon),
                          tags: ['forage'],
                        });
                        alert('Marker saved to Maps.');
                      }}>Save marker</button>
                    </>
                  ) : null}
                  <button className="btn ghost" onClick={async () => { await window.wsg.forage.remove(r.id); await refresh(); }}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Livestock() {
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [groupByLocation, setGroupByLocation] = useState(true);
  const [livestockMarkers, setLivestockMarkers] = useState<any[]>([]);

  const [draft, setDraft] = useState({
    species: 'Chicken',
    breed: '',
    count: 10,
    location: '',
    lat: '',
    lon: '',
    mapMarkerId: null as null | number,
    acquiredAt: new Date().toISOString().slice(0, 10),
    avgAgeDays: '',
    notes: '',
  });

  async function refresh() {
    setRows(await window.wsg.livestock.list());
    const ms = await window.wsg.maps.markersList();
    setLivestockMarkers((ms || []).filter(m => {
      const t = String(m.type || '').toLowerCase();
      const tags = Array.isArray(m.tags) ? m.tags.map((x: any) => String(x).toLowerCase()) : [];
      return t === 'livestock' || tags.includes('livestock');
    }));
  }

  useEffect(() => { refresh(); }, []);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return (rows || []).filter(r => {
      const hay = `${r.species || ''} ${r.breed || ''} ${r.location || ''} ${r.notes || ''}`.toLowerCase();
      if (qq && !hay.includes(qq)) return false;
      return true;
    });
  }, [rows, q]);

  const spots = useMemo(() => {
    const map = new Map<string, { location: string; hits: number; last: string; species: Set<string> }>();
    for (const r of filtered) {
      const loc = (r.location || '').trim() || '(no location)';
      const key = loc.toLowerCase();
      if (!map.has(key)) map.set(key, { location: loc, hits: 0, last: '0000-00-00', species: new Set() });
      const s = map.get(key)!;
      s.hits += 1;
      if (r.updatedAt && String(r.updatedAt).slice(0, 10) > s.last) s.last = String(r.updatedAt).slice(0, 10);
      if (r.species) s.species.add(String(r.species));
    }
    return [...map.values()].sort((a, b) => (b.hits - a.hits) || b.last.localeCompare(a.last));
  }, [filtered]);

  function daysSince(dateStr: string) {
    try {
      const t0 = new Date(dateStr + 'T00:00:00').getTime();
      const t1 = Date.now();
      return Math.floor((t1 - t0) / (1000 * 60 * 60 * 24));
    } catch { return 0; }
  }

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Livestock</h1>
          <div className="tiny">Track groups of animals, where they are, counts, age estimates, and link them to map markers.</div>
        </div>
        <div className="controls">
          <button className="btn ghost" onClick={refresh}>Refresh</button>
          <button className="btn" onClick={() => {
            const title = 'Livestock Export';
            const lines = [
              title,
              `Generated: ${new Date().toISOString()}`,
              `Filter: q=${q || '(none)'}`,
              '',
              ...filtered.map(r => `${r.species} ${r.breed || ''} | count=${r.count} | loc=${r.location || ''} | acquired=${String(r.acquiredAt).slice(0,10)} | ageDays=${r.avgAgeDays ?? ''} | coords=${(r.lat != null && r.lon != null) ? `${r.lat},${r.lon}` : ''} | notes=${r.notes || ''}`),
            ];
            const html = `<!doctype html><html><head><meta charset='utf-8'/><title>${title}</title>
              <style>body{font-family:system-ui, -apple-system, Segoe UI, Roboto, sans-serif; padding:24px;} h1{margin:0 0 8px;} pre{white-space:pre-wrap; font-size:12px;}</style>
            </head><body>
              <h1>${title}</h1>
              <pre>${lines.join('\n')}</pre>
              <script>window.print();</script>
            </body></html>`;
            const w = window.open('', '_blank');
            if (w) { w.document.open(); w.document.write(html); w.document.close(); }
          }}>Export/Print</button>
        </div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">FILTERS</div>
        <div className="formRow" style={{ marginTop: 10 }}>
          <input className="input" placeholder="Search (species/breed/location/notes)…" value={q} onChange={(e) => setQ(e.target.value)} />
          <label className="pill" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
            <input type="checkbox" checked={groupByLocation} onChange={(e) => setGroupByLocation(e.target.checked)} />
            Known spots
          </label>
          <button className="btn ghost" onClick={() => setQ('')}>Clear</button>
        </div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">LIVESTOCK MARKERS (FROM MAPS)</div>
        <div className="tiny" style={{ marginTop: 6 }}>Set Type = Livestock on the Maps page to create location markers, then load them here.</div>
        {livestockMarkers.length === 0 ? (
          <div className="tiny" style={{ marginTop: 10 }}>No map markers with type <b>Livestock</b> found yet.</div>
        ) : (
          <div className="table" style={{ marginTop: 10 }}>
            <div className="tr th" style={{ gridTemplateColumns: '1.5fr 1.5fr 1fr 1fr' }}>
              <div>Name</div><div>Note</div><div>Coords</div><div></div>
            </div>
            {livestockMarkers.map(m => (
              <div key={m.id} className="tr" style={{ gridTemplateColumns: '1.5fr 1.5fr 1fr 1fr' }}>
                <div>{m.name}</div>
                <div className="tiny">{m.note || '—'}</div>
                <div className="tiny">{Number(m.lat).toFixed(4)}, {Number(m.lon).toFixed(4)}</div>
                <div>
                  <button className="btn ghost" onClick={() => {
                    setDraft(d => ({
                      ...d,
                      location: d.location || m.name || '',
                      lat: String(m.lat),
                      lon: String(m.lon),
                      mapMarkerId: m.id,
                      notes: (d.notes || m.note || '').trim(),
                    }));
                  }}>Load into form</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="cardWide">
        <div className="kicker">NEW / UPDATE GROUP</div>
        <div className="formRow" style={{ marginTop: 10 }}>
          <input className="input" placeholder="Species (e.g., Chicken)" value={draft.species} onChange={(e) => setDraft(d => ({ ...d, species: e.target.value }))} />
          <input className="input" placeholder="Breed (optional)" value={draft.breed} onChange={(e) => setDraft(d => ({ ...d, breed: e.target.value }))} />
          <input className="input" type="number" min={0} step={1} placeholder="Count" value={draft.count} onChange={(e) => setDraft(d => ({ ...d, count: Number(e.target.value) }))} />
          <input className="input" placeholder="Location (pen/barn/pasture)" value={draft.location} onChange={(e) => setDraft(d => ({ ...d, location: e.target.value }))} />
        </div>
        <div className="formRow" style={{ marginTop: 10 }}>
          <label className="pill">Acquired/started
            <input className="input" style={{ width: 170, marginLeft: 10 }} type="date" value={draft.acquiredAt} onChange={(e) => setDraft(d => ({ ...d, acquiredAt: e.target.value }))} />
          </label>
          <input className="input" placeholder="Avg age (days, optional)" value={draft.avgAgeDays} onChange={(e) => setDraft(d => ({ ...d, avgAgeDays: e.target.value }))} />
          <input className="input" placeholder="Lat (optional)" value={draft.lat} onChange={(e) => setDraft(d => ({ ...d, lat: e.target.value }))} />
          <input className="input" placeholder="Lon (optional)" value={draft.lon} onChange={(e) => setDraft(d => ({ ...d, lon: e.target.value }))} />
        </div>
        <div className="formRow" style={{ marginTop: 10 }}>
          <input className="input" placeholder="Notes" value={draft.notes} onChange={(e) => setDraft(d => ({ ...d, notes: e.target.value }))} />
          <button className="btn" onClick={async () => {
            if (!draft.species.trim()) return;

            // Ensure there's a livestock map marker if coords are provided.
            const lat = draft.lat ? Number(draft.lat) : null;
            const lon = draft.lon ? Number(draft.lon) : null;
            let mapMarkerId: number | null = draft.mapMarkerId;

            if (lat != null && lon != null && Number.isFinite(lat) && Number.isFinite(lon)) {
              if (!mapMarkerId) {
                const ms = await window.wsg.maps.markersList();
                const nameKey = (draft.location || draft.species).trim().toLowerCase();
                const near = (ms || []).find(m => {
                  const dLat = Math.abs(Number(m.lat) - lat);
                  const dLon = Math.abs(Number(m.lon) - lon);
                  const close = dLat <= 0.0003 && dLon <= 0.0003;
                  const sameName = String(m.name || '').trim().toLowerCase() === nameKey;
                  const isLivestock = String(m.type || '').toLowerCase() === 'livestock' || (Array.isArray(m.tags) && m.tags.map(String).map(s => s.toLowerCase()).includes('livestock'));
                  return close && sameName && isLivestock;
                });
                if (near) mapMarkerId = near.id;
                else {
                  const created = await window.wsg.maps.markersAdd({
                    name: (draft.location || draft.species).trim(),
                    type: 'livestock',
                    note: `${draft.species}${draft.breed ? ` • ${draft.breed}` : ''} • count ${draft.count}`,
                    lat,
                    lon,
                    tags: ['livestock'],
                  });
                  mapMarkerId = created?.id ?? null;
                }
              }
            }

            await window.wsg.livestock.upsert({
              species: draft.species.trim(),
              breed: draft.breed.trim(),
              count: Number(draft.count || 0),
              location: draft.location.trim(),
              lat,
              lon,
              mapMarkerId,
              acquiredAt: draft.acquiredAt,
              avgAgeDays: draft.avgAgeDays === '' ? null : Number(draft.avgAgeDays),
              notes: draft.notes,
            });

            setDraft({ species: 'Chicken', breed: '', count: 10, location: '', lat: '', lon: '', mapMarkerId: null, acquiredAt: new Date().toISOString().slice(0, 10), avgAgeDays: '', notes: '' });
            await refresh();
          }}>Save</button>
        </div>
      </div>

      {groupByLocation ? (
        <div className="cardWide" style={{ marginTop: 12 }}>
          <div className="kicker">KNOWN SPOTS</div>
          {spots.length === 0 ? <div className="tiny" style={{ marginTop: 10 }}>No spots match the current filters.</div> : (
            <div className="table" style={{ marginTop: 10 }}>
              <div className="tr th" style={{ gridTemplateColumns: '2fr .8fr 1fr 2fr' }}>
                <div>Location</div><div>Groups</div><div>Last</div><div>Species</div>
              </div>
              {spots.map(s => (
                <div key={s.location} className="tr" style={{ gridTemplateColumns: '2fr .8fr 1fr 2fr' }}>
                  <div>{s.location}</div>
                  <div>{s.hits}</div>
                  <div>{s.last === '0000-00-00' ? '—' : s.last}</div>
                  <div className="tiny">{[...s.species].join(', ') || '—'}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      <div className="cardWide" style={{ marginTop: 12 }}>
        <div className="kicker">CURRENT GROUPS</div>
        {filtered.length === 0 ? <div className="tiny" style={{ marginTop: 10 }}>No livestock groups yet.</div> : (
          <div className="table" style={{ marginTop: 10 }}>
            <div className="tr th" style={{ gridTemplateColumns: '1.4fr .7fr 1.2fr .8fr 1fr 1.4fr' }}>
              <div>Species/Breed</div><div>Count</div><div>Location</div><div>Days here</div><div>Avg age</div><div>Actions</div>
            </div>
            {filtered.map(r => (
              <div key={r.id} className="tr" style={{ gridTemplateColumns: '1.4fr .7fr 1.2fr .8fr 1fr 1.4fr' }}>
                <div>
                  <div>{r.species}{r.breed ? ` • ${r.breed}` : ''}</div>
                  <div className="tiny">{r.notes || ''}</div>
                </div>
                <div>{r.count}</div>
                <div className="tiny">{r.location || '—'}{(r.lat != null && r.lon != null) ? ` (${Number(r.lat).toFixed(3)}, ${Number(r.lon).toFixed(3)})` : ''}</div>
                <div>{r.acquiredAt ? daysSince(String(r.acquiredAt).slice(0,10)) : '—'}</div>
                <div>{r.avgAgeDays != null ? `${r.avgAgeDays}d` : '—'}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(r.lat != null && r.lon != null) ? (
                    <button className="btn ghost" onClick={() => {
                      window.location.hash = `#/maps?lat=${Number(r.lat)}&lon=${Number(r.lon)}`;
                    }}>Map</button>
                  ) : null}
                  <button className="btn ghost" onClick={() => {
                    setDraft({
                      species: r.species || 'Chicken',
                      breed: r.breed || '',
                      count: Number(r.count || 0),
                      location: r.location || '',
                      lat: r.lat != null ? String(r.lat) : '',
                      lon: r.lon != null ? String(r.lon) : '',
                      mapMarkerId: r.mapMarkerId ?? null,
                      acquiredAt: String(r.acquiredAt || new Date().toISOString().slice(0,10)).slice(0,10),
                      avgAgeDays: r.avgAgeDays != null ? String(r.avgAgeDays) : '',
                      notes: r.notes || '',
                    });
                  }}>Edit</button>
                  <button className="btn ghost" onClick={async () => { await window.wsg.livestock.remove(r.id); await refresh(); }}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Packs() {
  const [packs, setPacks] = useState<any[]>([]);
  const [packId, setPackId] = useState<number | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [inv, setInv] = useState<any[]>([]);

  const [packDraft, setPackDraft] = useState({ name: 'New Pack', notes: '' });
  const [itemDraft, setItemDraft] = useState({ inventoryId: '', name: '', qty: 1, unit: 'each', notes: '' });
  const [editItemId, setEditItemId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState({ inventoryId: '', name: '', qty: 1, unit: 'each', notes: '' });

  async function refreshPacks() {
    const ps = await window.wsg.packs.list();
    setPacks(ps);
    if (!packId && ps.length) setPackId(ps[0].id);
  }

  async function refreshInv() {
    setInv(await window.wsg.inventory.list());
  }

  async function refreshItems(pid: number) {
    setItems(await window.wsg.packs.items(pid));
  }

  useEffect(() => {
    refreshPacks();
    refreshInv();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (packId) refreshItems(packId);
  }, [packId]);

  const activePack = packs.find(p => p.id === packId) || null;

  const pullList = useMemo(() => {
    // Prefer exact linking via inventoryId. Fallback: group by (name, unit).
    type Row = { key: string; name: string; unit: string; need: number; have: number; missing: number; inventoryId: number | null };
    const map = new Map<string, Row>();

    for (const it of items) {
      const invId = it.inventoryId != null ? Number(it.inventoryId) : null;
      const key = invId ? `inv:${invId}` : `name:${String(it.name).trim().toLowerCase()}|${String(it.unit).trim().toLowerCase()}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          name: it.name,
          unit: it.unit,
          need: 0,
          have: 0,
          missing: 0,
          inventoryId: invId,
        });
      }
      map.get(key)!.need += Number(it.qty || 0);
    }

    for (const row of map.values()) {
      if (row.inventoryId) {
        const found = inv.find(x => Number(x.id) === row.inventoryId);
        row.have = found ? Number(found.qty || 0) : 0;
        // If linked, trust inventory's unit for display mismatch warning later.
        if (found?.unit) row.unit = found.unit;
      } else {
        const matches = inv.filter(x => String(x.name).trim().toLowerCase() === String(row.name).trim().toLowerCase() && String(x.unit).trim().toLowerCase() === String(row.unit).trim().toLowerCase());
        row.have = matches.reduce((s, x) => s + Number(x.qty || 0), 0);
      }
      row.missing = Math.max(0, row.need - row.have);
    }

    return [...map.values()].sort((a, b) => (b.missing - a.missing) || a.name.localeCompare(b.name));
  }, [items, inv]);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Packs</h1>
          <div className="tiny">Build named kits (go-bag, med kit, vehicle kit) from your inventory. Offline SQLite.</div>
        </div>
        <div className="controls">
          <select className="select" value={packId ?? ''} onChange={(e) => setPackId(Number(e.target.value))}>
            {packs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button className="btn ghost" onClick={async () => { await refreshPacks(); if (packId) await refreshItems(packId); await refreshInv(); }}>Refresh</button>
        </div>
      </div>

      <div className="stack">
        <div className="cardWide">
          <div className="kicker">PACK</div>
          <div className="formRow" style={{ marginTop: 10 }}>
            <input className="input" value={packDraft.name} onChange={(e) => setPackDraft(d => ({ ...d, name: e.target.value }))} placeholder="Pack name" />
            <input className="input" value={packDraft.notes} onChange={(e) => setPackDraft(d => ({ ...d, notes: e.target.value }))} placeholder="Notes" />
            <button className="btn" onClick={async () => { await window.wsg.packs.upsert(packDraft); await refreshPacks(); }}>Create</button>
            {activePack ? (
              <>
                <button className="btn ghost" onClick={() => setPackDraft({ name: activePack.name, notes: activePack.notes || '' })}>Load</button>
                <button className="btn" onClick={async () => { await window.wsg.packs.upsert({ id: activePack.id, ...packDraft }); await refreshPacks(); }}>Save</button>
                <button className="btn ghost" onClick={async () => { await window.wsg.packs.remove(activePack.id); setPackId(null); await refreshPacks(); setItems([]); }}>Remove</button>
              </>
            ) : null}
          </div>
        </div>

        <div className="cardWide">
          <div className="kicker">ADD ITEM</div>
          {!packId ? <div className="tiny" style={{ marginTop: 10 }}>Create/select a pack first.</div> : (
            <>
              <div className="formRow" style={{ marginTop: 10 }}>
                <select className="select" value={itemDraft.inventoryId} onChange={(e) => {
                  const id = e.target.value;
                  const found = inv.find(x => String(x.id) === id);
                  setItemDraft(d => ({
                    ...d,
                    inventoryId: id,
                    name: found ? found.name : d.name,
                    unit: found ? found.unit : d.unit,
                  }));
                }}>
                  <option value="">(link to inventory item…)</option>
                  {inv.map(x => <option key={x.id} value={x.id}>{x.name} ({x.qty} {x.unit})</option>)}
                </select>
                <input className="input" placeholder="Item name" value={itemDraft.name} onChange={(e) => setItemDraft(d => ({ ...d, name: e.target.value }))} />
                <input className="input" type="number" step="0.1" value={itemDraft.qty} onChange={(e) => setItemDraft(d => ({ ...d, qty: Number(e.target.value) }))} />
                <input className="input" placeholder="Unit" value={itemDraft.unit} onChange={(e) => setItemDraft(d => ({ ...d, unit: e.target.value }))} />
                <button className="btn" onClick={async () => {
                  if (!packId) return;
                  if (!itemDraft.name.trim()) return;
                  await window.wsg.packs.itemAdd({
                    packId,
                    inventoryId: itemDraft.inventoryId ? Number(itemDraft.inventoryId) : null,
                    name: itemDraft.name,
                    qty: itemDraft.qty,
                    unit: itemDraft.unit,
                    notes: itemDraft.notes,
                  });
                  setItemDraft({ inventoryId: '', name: '', qty: 1, unit: 'each', notes: '' });
                  await refreshItems(packId);
                }}>Add</button>
              </div>
              <div className="tiny" style={{ marginTop: 8 }}>Linking to inventory helps future automation, but v0 matching is name+unit.</div>
            </>
          )}
        </div>

        <div className="cardWide">
          <div className="kicker">PACK CONTENTS</div>
          {!packId ? <div className="tiny" style={{ marginTop: 10 }}>No pack selected.</div> : (
            items.length === 0 ? <div className="tiny" style={{ marginTop: 10 }}>No items in this pack yet.</div> : (
              <div className="table" style={{ marginTop: 10 }}>
                <div className="tr th" style={{ gridTemplateColumns: '2fr .7fr .7fr 2fr 1.2fr' }}>
                  <div>Item</div><div>Qty</div><div>Unit</div><div>Notes</div><div>Actions</div>
                </div>
                {items.map(it => {
                  const editing = editItemId === it.id;
                  return (
                    <div key={it.id} className="tr" style={{ gridTemplateColumns: '2fr .7fr .7fr 2fr 1.2fr' }}>
                      <div>
                        {editing ? (
                          <>
                            <select className="select" value={editDraft.inventoryId} onChange={(e) => {
                              const id = e.target.value;
                              const found = inv.find(x => String(x.id) === id);
                              setEditDraft(d => ({
                                ...d,
                                inventoryId: id,
                                name: found ? found.name : d.name,
                                unit: found ? found.unit : d.unit,
                              }));
                            }}>
                              <option value="">(link to inventory…)</option>
                              {inv.map(x => <option key={x.id} value={x.id}>{x.name} ({x.qty} {x.unit})</option>)}
                            </select>
                            <input className="input" style={{ marginTop: 6 }} value={editDraft.name} onChange={(e) => setEditDraft(d => ({ ...d, name: e.target.value }))} />
                          </>
                        ) : (
                          <>
                            {it.name}{it.inventoryId ? <span className="tiny"> (linked)</span> : null}
                          </>
                        )}
                      </div>
                      <div>
                        {editing ? (
                          <input className="input" type="number" step="0.1" value={editDraft.qty} onChange={(e) => setEditDraft(d => ({ ...d, qty: Number(e.target.value) }))} />
                        ) : it.qty}
                      </div>
                      <div>
                        {editing ? (
                          <input className="input" value={editDraft.unit} onChange={(e) => setEditDraft(d => ({ ...d, unit: e.target.value }))} />
                        ) : it.unit}
                      </div>
                      <div className="tiny">
                        {editing ? (
                          <input className="input" value={editDraft.notes} onChange={(e) => setEditDraft(d => ({ ...d, notes: e.target.value }))} />
                        ) : (it.notes || '')}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {editing ? (
                          <>
                            <button className="btn" onClick={async () => {
                              if (!packId) return;
                              if (!editDraft.name.trim()) return;
                              await window.wsg.packs.itemUpdate({
                                id: it.id,
                                inventoryId: editDraft.inventoryId ? Number(editDraft.inventoryId) : null,
                                name: editDraft.name,
                                qty: editDraft.qty,
                                unit: editDraft.unit,
                                notes: editDraft.notes,
                              });
                              setEditItemId(null);
                              await refreshItems(packId);
                            }}>Save</button>
                            <button className="btn ghost" onClick={() => setEditItemId(null)}>Cancel</button>
                          </>
                        ) : (
                          <button className="btn ghost" onClick={() => {
                            setEditItemId(it.id);
                            setEditDraft({
                              inventoryId: it.inventoryId ? String(it.inventoryId) : '',
                              name: it.name,
                              qty: Number(it.qty || 1),
                              unit: it.unit || 'each',
                              notes: it.notes || '',
                            });
                          }}>Edit</button>
                        )}
                        <button className="btn ghost" onClick={async () => { await window.wsg.packs.itemRemove(it.id); await refreshItems(packId); }}>Remove</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </div>

        <div className="cardWide">
          <div className="kicker">PULL LIST (COMPARE TO INVENTORY)</div>
          <div className="tiny" style={{ marginTop: 6 }}>Tip: linked items compare by inventoryId; unlinked items compare by name+unit.</div>

          {packId ? (
            <div className="controls" style={{ marginTop: 10 }}>
              <button className="btn" onClick={async () => {
                if (!activePack) return;
                // Create a checklist from the pack.
                const cl = await window.wsg.checklists.create(`Pack: ${activePack.name}`);
                // Add each item as an unchecked line.
                for (const it of items) {
                  const line = `${it.qty} ${it.unit} — ${it.name}${it.notes ? ` (${it.notes})` : ''}`;
                  await window.wsg.checklists.addItem({ checklistId: cl.id, text: line });
                }
                alert('Checklist created in Checklists.');
              }}>Generate Checklist</button>
              <button className="btn ghost" onClick={async () => {
                if (!activePack) return;
                const missingOnly = pullList.filter(r => r.missing > 0);
                const cl = await window.wsg.checklists.create(`Scavenge: ${activePack.name}`);
                for (const r of missingOnly) {
                  const line = `${r.missing} ${r.unit} — ${r.name}`;
                  await window.wsg.checklists.addItem({ checklistId: cl.id, text: line });
                }
                alert('Missing-only checklist created in Checklists.');
              }}>Missing-only Checklist</button>
            </div>
          ) : null}

          {pullList.length === 0 ? <div className="tiny" style={{ marginTop: 10 }}>Add items to a pack to generate a pull list.</div> : (
            <div className="table" style={{ marginTop: 10 }}>
              <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                <div>Item</div><div>Need</div><div>Have</div><div>Missing</div>
              </div>
              {pullList.map(r => (
                <div key={r.key} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                  <div>{r.name} <span className="tiny">({r.unit})</span>{r.inventoryId ? <span className="tiny"> (linked)</span> : null}</div>
                  <div>{r.need}</div>
                  <div>{r.have}</div>
                  <div>{r.missing > 0 ? <span style={{ color: 'var(--warn)' }}>{r.missing}</span> : <span className="ok">0</span>}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Scavenging() {
  const [packs, setPacks] = useState<any[]>([]);
  const [inv, setInv] = useState<any[]>([]);
  const [rows, setRows] = useState<Array<{ name: string; unit: string; missing: number; sources: string[] }>>([]);
  const [q, setQ] = useState('');

  async function refresh() {
    const ps = await window.wsg.packs.list();
    const inventory = await window.wsg.inventory.list();

    // Build global missing list across all packs.
    const agg = new Map<string, { name: string; unit: string; missing: number; sources: Set<string> }>();

    for (const p of ps) {
      const items = await window.wsg.packs.items(p.id);

      // Need per pack: group by inventoryId if present else name+unit.
      const needMap = new Map<string, { name: string; unit: string; need: number; inventoryId: number | null }>();
      for (const it of items) {
        const invId = it.inventoryId != null ? Number(it.inventoryId) : null;
        const key = invId ? `inv:${invId}` : `name:${String(it.name).trim().toLowerCase()}|${String(it.unit).trim().toLowerCase()}`;
        if (!needMap.has(key)) needMap.set(key, { name: it.name, unit: it.unit, need: 0, inventoryId: invId });
        needMap.get(key)!.need += Number(it.qty || 0);
      }

      for (const entry of needMap.values()) {
        let have = 0;
        let unit = entry.unit;
        let name = entry.name;

        if (entry.inventoryId) {
          const found = inventory.find(x => Number(x.id) === entry.inventoryId);
          if (found) {
            have = Number(found.qty || 0);
            unit = found.unit || unit;
            name = found.name || name;
          }
        } else {
          const matches = inventory.filter(x => String(x.name).trim().toLowerCase() === String(name).trim().toLowerCase() && String(x.unit).trim().toLowerCase() === String(unit).trim().toLowerCase());
          have = matches.reduce((s, x) => s + Number(x.qty || 0), 0);
        }

        const missing = Math.max(0, Number(entry.need || 0) - have);
        if (missing <= 0) continue;

        const aggKey = `${String(name).trim().toLowerCase()}|${String(unit).trim().toLowerCase()}`;
        if (!agg.has(aggKey)) agg.set(aggKey, { name, unit, missing: 0, sources: new Set() });
        agg.get(aggKey)!.missing += missing;
        agg.get(aggKey)!.sources.add(p.name);
      }
    }

    const list = [...agg.values()]
      .map(x => ({ name: x.name, unit: x.unit, missing: x.missing, sources: [...x.sources] }))
      .sort((a, b) => (b.missing - a.missing) || a.name.localeCompare(b.name));

    setPacks(ps);
    setInv(inventory);
    setRows(list);
  }

  useEffect(() => { refresh(); }, []);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return rows;
    return rows.filter(r => `${r.name} ${r.unit} ${r.sources.join(' ')}`.toLowerCase().includes(qq));
  }, [rows, q]);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Scavenging</h1>
          <div className="tiny">Automatically generated “missing items” list across all Packs compared to Inventory.</div>
        </div>
        <div className="controls">
          <button className="btn ghost" onClick={refresh}>Refresh</button>
          <button className="btn" onClick={async () => {
            const cl = await window.wsg.checklists.create('Scavenging Run');
            for (const r of filtered) {
              const line = `${r.missing} ${r.unit} — ${r.name} (packs: ${r.sources.join(', ')})`;
              await window.wsg.checklists.addItem({ checklistId: cl.id, text: line });
            }
            alert('Scavenging checklist created in Checklists.');
          }}>Generate Checklist</button>
        </div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">FILTER</div>
        <div className="formRow" style={{ marginTop: 10 }}>
          <input className="input" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn ghost" onClick={() => setQ('')}>Clear</button>
          <div className="tiny">Packs scanned: {packs.length} • Inventory items: {inv.length} • Missing lines: {rows.length}</div>
        </div>
      </div>

      <div className="cardWide">
        <div className="kicker">MISSING ITEMS</div>
        {filtered.length === 0 ? (
          <div className="tiny" style={{ marginTop: 10 }}>Nothing missing. Your packs are fully stocked (or your inventory quantities are high enough).</div>
        ) : (
          <div className="table" style={{ marginTop: 10 }}>
            <div className="tr th" style={{ gridTemplateColumns: '2fr .8fr 2fr' }}>
              <div>Item</div><div>Missing</div><div>Packs</div>
            </div>
            {filtered.map(r => (
              <div key={`${r.name}|${r.unit}`} className="tr" style={{ gridTemplateColumns: '2fr .8fr 2fr' }}>
                <div>{r.name} <span className="tiny">({r.unit})</span></div>
                <div style={{ color: 'var(--warn)' }}>{r.missing}</div>
                <div className="tiny">{r.sources.join(', ')}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Cooking() {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [recipeId, setRecipeId] = useState<number | null>(null);
  const [ings, setIngs] = useState<any[]>([]);
  const [inv, setInv] = useState<any[]>([]);
  const [fuelStores, setFuelStores] = useState<any[]>([]);

  const [recipeDraft, setRecipeDraft] = useState({ name: 'New Recipe', baseServings: 4, fuelType: 'propane', fuelUnits: 0, fuelUnit: 'lb', cookMinutes: 0, notes: '' });
  const [ingDraft, setIngDraft] = useState({ inventoryId: '', name: '', qty: 1, unit: 'each', optional: false, notes: '' });

  const [plan, setPlan] = useState<Array<{ recipeId: number; multiplier: number }>>([]);
  const [ingCache, setIngCache] = useState<Record<number, any[]>>({});

  async function refresh() {
    const rs = await window.wsg.recipes.list();
    setRecipes(rs);
    if (!recipeId && rs.length) setRecipeId(rs[0].id);
    setInv(await window.wsg.inventory.list());
    setFuelStores(await window.wsg.fuel.list());
  }

  async function refreshIngredients(rid: number) {
    const list = await window.wsg.recipes.ingredients(rid);
    setIngs(list);
    setIngCache(c => ({ ...c, [rid]: list }));
  }

  useEffect(() => { refresh(); }, []);
  useEffect(() => { if (recipeId) refreshIngredients(recipeId); }, [recipeId]);

  // Ensure ingredient cache exists for all planned recipes.
  useEffect(() => {
    (async () => {
      for (const p of plan) {
        if (!ingCache[p.recipeId]) {
          const list = await window.wsg.recipes.ingredients(p.recipeId);
          setIngCache(c => ({ ...c, [p.recipeId]: list }));
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan]);

  const activeRecipe = recipes.find(r => r.id === recipeId) || null;

  const planPullList = useMemo(() => {
    // Aggregate ingredients across selected recipes. Prefer inventoryId linking.
    type Row = { key: string; name: string; unit: string; need: number; have: number; missing: number; optional: boolean };
    const map = new Map<string, Row>();

    function addNeed(ing: any, mult: number) {
      const invId = ing.inventoryId != null ? Number(ing.inventoryId) : null;
      const key = invId ? `inv:${invId}` : `name:${String(ing.name).trim().toLowerCase()}|${String(ing.unit).trim().toLowerCase()}`;
      if (!map.has(key)) {
        map.set(key, {
          key,
          name: ing.name,
          unit: ing.unit,
          need: 0,
          have: 0,
          missing: 0,
          optional: !!ing.optional,
        });
      }
      map.get(key)!.need += Number(ing.qty || 0) * mult;
      // optional should be true only if all sources are optional
      map.get(key)!.optional = map.get(key)!.optional && !!ing.optional;
    }

    for (const p of plan) {
      const list = ingCache[p.recipeId] || [];
      for (const ing of list) addNeed(ing, Number(p.multiplier || 1));
    }

    // Have/missing
    for (const row of map.values()) {
      if (row.key.startsWith('inv:')) {
        const id = Number(row.key.slice(4));
        const found = inv.find(x => Number(x.id) === id);
        row.have = found ? Number(found.qty || 0) : 0;
        if (found?.name) row.name = found.name;
        if (found?.unit) row.unit = found.unit;
      } else {
        const matches = inv.filter(x => String(x.name).trim().toLowerCase() === String(row.name).trim().toLowerCase() && String(x.unit).trim().toLowerCase() === String(row.unit).trim().toLowerCase());
        row.have = matches.reduce((s, x) => s + Number(x.qty || 0), 0);
      }
      row.missing = Math.max(0, row.need - row.have);
    }

    return [...map.values()].sort((a, b) => (b.missing - a.missing) || a.name.localeCompare(b.name));
  }, [plan, ingCache, inv]);

  const fuelEstimate = useMemo(() => {
    // Sum fuelUnits per recipe * multiplier, grouped by fuelType+unit
    const map = new Map<string, { fuelType: string; unit: string; need: number; have: number; missing: number }>();

    for (const p of plan) {
      const r = recipes.find(x => x.id === p.recipeId);
      if (!r) continue;
      const fuelType = String(r.fuelType || '').trim() || 'fuel';
      const unit = String((r as any).fuelUnit || 'unit').trim() || 'unit';
      const need = Number(r.fuelUnits || 0) * Number(p.multiplier || 1);
      const key = `${fuelType.toLowerCase()}|${unit.toLowerCase()}`;
      if (!map.has(key)) map.set(key, { fuelType, unit, need: 0, have: 0, missing: 0 });
      map.get(key)!.need += need;
    }

    // Compare against Fuel inventory by type+unit (v0 exact match)
    for (const row of map.values()) {
      const matches = (fuelStores || []).filter((f: any) => String(f.type || '').trim().toLowerCase() === String(row.fuelType).trim().toLowerCase() && String(f.unit || '').trim().toLowerCase() === String(row.unit).trim().toLowerCase());
      row.have = matches.reduce((s: number, f: any) => s + Number(f.qty || 0), 0);
      row.missing = Math.max(0, row.need - row.have);
    }

    return [...map.values()].sort((a, b) => (b.missing - a.missing) || a.fuelType.localeCompare(b.fuelType));
  }, [plan, recipes, fuelStores]);

  const cookOrder = useMemo(() => {
    // Sort planned recipes by cookMinutes desc, then fuel need desc.
    const out: Array<{ recipeId: number; name: string; multiplier: number; cookMinutes: number; fuelType: string; fuelUnits: number; fuelUnit: string }> = [];
    for (const p of plan) {
      const r = recipes.find(x => x.id === p.recipeId);
      if (!r) continue;
      out.push({
        recipeId: r.id,
        name: r.name,
        multiplier: Number(p.multiplier || 1),
        cookMinutes: Number(r.cookMinutes || 0),
        fuelType: String(r.fuelType || ''),
        fuelUnits: Number(r.fuelUnits || 0) * Number(p.multiplier || 1),
        fuelUnit: String((r as any).fuelUnit || 'unit'),
      });
    }
    return out.sort((a, b) => (b.cookMinutes - a.cookMinutes) || (b.fuelUnits - a.fuelUnits) || a.name.localeCompare(b.name));
  }, [plan, recipes]);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Batch Cooking Planner</h1>
          <div className="tiny">Define recipes + ingredients, then build a batch plan → pull list + fuel estimate. Offline.</div>
        </div>
        <div className="controls">
          <select className="select" value={recipeId ?? ''} onChange={(e) => setRecipeId(Number(e.target.value))}>
            {recipes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <button className="btn ghost" onClick={refresh}>Refresh</button>
        </div>
      </div>

      <div className="stack">
        <div className="cardWide">
          <div className="kicker">RECIPE</div>
          <div className="formRow" style={{ marginTop: 10 }}>
            <input className="input" value={recipeDraft.name} onChange={(e) => setRecipeDraft(d => ({ ...d, name: e.target.value }))} placeholder="Recipe name" />
            <input className="input" type="number" step="0.5" value={recipeDraft.baseServings} onChange={(e) => setRecipeDraft(d => ({ ...d, baseServings: Number(e.target.value) }))} placeholder="Base servings" />
            <input className="input" value={recipeDraft.fuelType} onChange={(e) => setRecipeDraft(d => ({ ...d, fuelType: e.target.value }))} placeholder="Fuel type (must match Fuel page type)" />
            <input className="input" type="number" step="0.1" value={recipeDraft.fuelUnits} onChange={(e) => setRecipeDraft(d => ({ ...d, fuelUnits: Number(e.target.value) }))} placeholder="Fuel qty" />
            <input className="input" value={recipeDraft.fuelUnit} onChange={(e) => setRecipeDraft(d => ({ ...d, fuelUnit: e.target.value }))} placeholder="Fuel unit (must match Fuel page unit)" />
            <input className="input" type="number" step="1" value={recipeDraft.cookMinutes} onChange={(e) => setRecipeDraft(d => ({ ...d, cookMinutes: Number(e.target.value) }))} placeholder="Cook minutes" />
            <button className="btn" onClick={async () => { await window.wsg.recipes.upsert(recipeDraft); await refresh(); }}>Create</button>
            {activeRecipe ? (
              <>
                <button className="btn ghost" onClick={() => setRecipeDraft({
                  name: activeRecipe.name,
                  baseServings: Number(activeRecipe.baseServings || 1),
                  fuelType: activeRecipe.fuelType || '',
                  fuelUnits: Number(activeRecipe.fuelUnits || 0),
                  fuelUnit: (activeRecipe as any).fuelUnit || 'unit',
                  cookMinutes: Number(activeRecipe.cookMinutes || 0),
                  notes: activeRecipe.notes || '',
                })}>Load</button>
                <button className="btn" onClick={async () => { await window.wsg.recipes.upsert({ id: activeRecipe.id, ...recipeDraft }); await refresh(); }}>Save</button>
                <button className="btn ghost" onClick={async () => { await window.wsg.recipes.remove(activeRecipe.id); setRecipeId(null); setIngs([]); await refresh(); }}>Remove</button>
              </>
            ) : null}
          </div>
          <div className="formRow" style={{ marginTop: 10 }}>
            <input className="input" value={recipeDraft.notes} onChange={(e) => setRecipeDraft(d => ({ ...d, notes: e.target.value }))} placeholder="Notes" />
          </div>
          <div className="tiny" style={{ marginTop: 6 }}>Fuel units are intentionally generic (e.g. propane lb, wood lb, charcoal lb). We'll add presets later.</div>
        </div>

        <div className="cardWide">
          <div className="kicker">INGREDIENTS</div>
          {!recipeId ? <div className="tiny" style={{ marginTop: 10 }}>Create/select a recipe first.</div> : (
            <>
              <div className="formRow" style={{ marginTop: 10 }}>
                <select className="select" value={ingDraft.inventoryId} onChange={(e) => {
                  const id = e.target.value;
                  const found = inv.find(x => String(x.id) === id);
                  setIngDraft(d => ({
                    ...d,
                    inventoryId: id,
                    name: found ? found.name : d.name,
                    unit: found ? found.unit : d.unit,
                  }));
                }}>
                  <option value="">(link to inventory item…)</option>
                  {inv.map(x => <option key={x.id} value={x.id}>{x.name} ({x.qty} {x.unit})</option>)}
                </select>
                <input className="input" placeholder="Ingredient" value={ingDraft.name} onChange={(e) => setIngDraft(d => ({ ...d, name: e.target.value }))} />
                <input className="input" type="number" step="0.1" value={ingDraft.qty} onChange={(e) => setIngDraft(d => ({ ...d, qty: Number(e.target.value) }))} />
                <input className="input" placeholder="Unit" value={ingDraft.unit} onChange={(e) => setIngDraft(d => ({ ...d, unit: e.target.value }))} />
                <label className="pill" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                  <input type="checkbox" checked={ingDraft.optional} onChange={(e) => setIngDraft(d => ({ ...d, optional: e.target.checked }))} />
                  Optional
                </label>
                <button className="btn" onClick={async () => {
                  if (!recipeId) return;
                  if (!ingDraft.name.trim()) return;
                  await window.wsg.recipes.ingredientAdd({
                    recipeId,
                    inventoryId: ingDraft.inventoryId ? Number(ingDraft.inventoryId) : null,
                    name: ingDraft.name,
                    qty: ingDraft.qty,
                    unit: ingDraft.unit,
                    optional: ingDraft.optional,
                    notes: ingDraft.notes,
                  });
                  setIngDraft({ inventoryId: '', name: '', qty: 1, unit: 'each', optional: false, notes: '' });
                  await refreshIngredients(recipeId);
                }}>Add</button>
              </div>

              {ings.length === 0 ? <div className="tiny" style={{ marginTop: 10 }}>No ingredients yet.</div> : (
                <div className="table" style={{ marginTop: 10 }}>
                  <div className="tr th" style={{ gridTemplateColumns: '2fr .7fr .7fr 1fr 1fr' }}>
                    <div>Name</div><div>Qty</div><div>Unit</div><div>Opt</div><div></div>
                  </div>
                  {ings.map(i => (
                    <div key={i.id} className="tr" style={{ gridTemplateColumns: '2fr .7fr .7fr 1fr 1fr' }}>
                      <div>{i.name}{i.inventoryId ? <span className="tiny"> (linked)</span> : null}</div>
                      <div>{i.qty}</div>
                      <div>{i.unit}</div>
                      <div>{i.optional ? 'YES' : 'NO'}</div>
                      <div><button className="btn ghost" onClick={async () => { await window.wsg.recipes.ingredientRemove(i.id); await refreshIngredients(recipeId); }}>Remove</button></div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="cardWide">
          <div className="kicker">BATCH PLAN</div>
          <div className="tiny" style={{ marginTop: 6 }}>Add the currently selected recipe into the plan. (v0 uses the active recipe’s ingredient cache.)</div>
          <div className="formRow" style={{ marginTop: 10 }}>
            <button className="btn" onClick={() => {
              if (!recipeId) return;
              setPlan(p => {
                const existing = p.find(x => x.recipeId === recipeId);
                if (existing) return p.map(x => x.recipeId === recipeId ? { ...x, multiplier: x.multiplier + 1 } : x);
                return [...p, { recipeId, multiplier: 1 }];
              });
            }}>Add Selected Recipe</button>
            <button className="btn ghost" onClick={() => setPlan([])}>Clear Plan</button>
          </div>

          {plan.length === 0 ? <div className="tiny" style={{ marginTop: 10 }}>No recipes in plan yet.</div> : (
            <div className="table" style={{ marginTop: 10 }}>
              <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr' }}>
                <div>Recipe</div><div>Multiplier</div><div></div>
              </div>
              {plan.map(p => {
                const r = recipes.find(x => x.id === p.recipeId);
                return (
                  <div key={p.recipeId} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr' }}>
                    <div>{r ? r.name : `Recipe ${p.recipeId}`}</div>
                    <div>
                      <input className="input" type="number" step="0.5" value={p.multiplier} onChange={(e) => {
                        const v = Number(e.target.value);
                        setPlan(pl => pl.map(x => x.recipeId === p.recipeId ? { ...x, multiplier: v } : x));
                      }} />
                    </div>
                    <div><button className="btn ghost" onClick={() => setPlan(pl => pl.filter(x => x.recipeId !== p.recipeId))}>Remove</button></div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="cardWide">
          <div className="kicker">PULL LIST (PLAN → INVENTORY)</div>
          <div className="controls" style={{ marginTop: 10 }}>
            <button className="btn" onClick={async () => {
              const cl = await window.wsg.checklists.create('Cooking: Pull List');
              for (const r of planPullList) {
                const line = `${r.need.toFixed(1)} ${r.unit} — ${r.name}${r.optional ? ' (optional)' : ''}`;
                await window.wsg.checklists.addItem({ checklistId: cl.id, text: line });
              }
              alert('Cooking pull-list checklist created in Checklists.');
            }}>Checklist: Pull List</button>
            <button className="btn ghost" onClick={async () => {
              const missingOnly = planPullList.filter(x => x.missing > 0 && !x.optional);
              const cl = await window.wsg.checklists.create('Cooking: Missing Only');
              for (const r of missingOnly) {
                const line = `${r.missing.toFixed(1)} ${r.unit} — ${r.name}`;
                await window.wsg.checklists.addItem({ checklistId: cl.id, text: line });
              }
              alert('Cooking missing-only checklist created in Checklists.');
            }}>Checklist: Missing Only</button>
          </div>

          {planPullList.length === 0 ? <div className="tiny" style={{ marginTop: 10 }}>Add recipes to the plan to generate a pull list.</div> : (
            <div className="table" style={{ marginTop: 10 }}>
              <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                <div>Item</div><div>Need</div><div>Have</div><div>Missing</div>
              </div>
              {planPullList.map(r => (
                <div key={r.key} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                  <div>{r.name} <span className="tiny">({r.unit})</span>{r.optional ? <span className="tiny"> (optional)</span> : null}</div>
                  <div>{r.need.toFixed(1)}</div>
                  <div>{r.have.toFixed(1)}</div>
                  <div>{r.missing > 0 ? <span style={{ color: 'var(--warn)' }}>{r.missing.toFixed(1)}</span> : <span className="ok">0</span>}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="cardWide">
          <div className="kicker">FUEL ESTIMATE (INTEGRATED WITH FUEL INVENTORY)</div>
          <div className="tiny" style={{ marginTop: 6 }}>Fuel type + unit must match entries on the Fuel page for accurate have/missing.</div>

          <div className="controls" style={{ marginTop: 10 }}>
            <button className="btn" onClick={async () => {
              const cl = await window.wsg.checklists.create('Cooking: Fuel');
              for (const f of fuelEstimate) {
                const line = `${f.need.toFixed(2)} ${f.unit} — ${f.fuelType} (have ${f.have.toFixed(2)}, missing ${f.missing.toFixed(2)})`;
                await window.wsg.checklists.addItem({ checklistId: cl.id, text: line });
              }
              alert('Fuel checklist created in Checklists.');
            }}>Checklist: Fuel</button>
            <button className="btn ghost" onClick={() => { window.location.hash = '#/fuel'; }}>Open Fuel Page</button>
          </div>

          {fuelEstimate.length === 0 ? <div className="tiny" style={{ marginTop: 10 }}>Add recipes with fuel units to the plan to estimate fuel.</div> : (
            <div className="table" style={{ marginTop: 10 }}>
              <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
                <div>Fuel</div><div>Need</div><div>Have</div><div>Missing</div><div></div>
              </div>
              {fuelEstimate.map(f => (
                <div key={`${f.fuelType}|${f.unit}`} className="tr" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr' }}>
                  <div>{f.fuelType} <span className="tiny">({f.unit})</span></div>
                  <div>{f.need.toFixed(2)}</div>
                  <div>{f.have.toFixed(2)}</div>
                  <div>{f.missing > 0 ? <span style={{ color: 'var(--warn)' }}>{f.missing.toFixed(2)}</span> : <span className="ok">0</span>}</div>
                  <div />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="cardWide">
          <div className="kicker">COOK ORDER</div>
          <div className="tiny" style={{ marginTop: 6 }}>Sorts by cook time (desc). Use this to plan a single burn session and minimize relights.</div>
          <div className="controls" style={{ marginTop: 10 }}>
            <button className="btn" onClick={async () => {
              const cl = await window.wsg.checklists.create('Cooking: Cook Order');
              for (const r of cookOrder) {
                const line = `${r.name} ×${r.multiplier} — ${r.cookMinutes || 0} min — fuel ${r.fuelUnits.toFixed(2)} ${r.fuelUnit} ${r.fuelType}`;
                await window.wsg.checklists.addItem({ checklistId: cl.id, text: line });
              }
              alert('Cook-order checklist created in Checklists.');
            }}>Checklist: Cook Order</button>
          </div>
          {cookOrder.length === 0 ? <div className="tiny" style={{ marginTop: 10 }}>Add recipes to the plan to generate a cook order.</div> : (
            <div className="table" style={{ marginTop: 10 }}>
              <div className="tr th" style={{ gridTemplateColumns: '2fr .7fr .8fr 1.5fr' }}>
                <div>Recipe</div><div>×</div><div>Minutes</div><div>Fuel</div>
              </div>
              {cookOrder.map(r => (
                <div key={r.recipeId} className="tr" style={{ gridTemplateColumns: '2fr .7fr .8fr 1.5fr' }}>
                  <div>{r.name}</div>
                  <div>{r.multiplier}</div>
                  <div>{r.cookMinutes || 0}</div>
                  <div className="tiny">{r.fuelUnits.toFixed(2)} {r.fuelUnit} {r.fuelType}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Tools() {
  type AnimalPreset = {
    key: string;
    name: string;
    // Recommended slaughter window (days from birth / hatch)
    marketDaysFrom: number;
    marketDaysTo: number;
    // Typical daily feed per head (lbs/day) during growth (very rough averages)
    feedLbPerDayFrom: number;
    feedLbPerDayTo: number;
    // Typical live weight at market (lbs)
    liveWeightLbFrom: number;
    liveWeightLbTo: number;
    // Approx average daily gain during "typical" grow-out (lb/day)
    adgLbPerDayFrom: number;
    adgLbPerDayTo: number;
    // Approx feed conversion ratio (lb feed per lb gain)
    fcrFrom: number;
    fcrTo: number;
    // Dressing percentage (meat yield from live weight)
    dressingPct: number;

    // Rough maintenance feed (lb/day) at "keep alive" level (very approximate)
    maintenanceFeedLbPerDay: number;

    // Rough nutrition outputs for optimization (very approximate; carcass-level-ish)
    kcalPerLbMeat: number;
    proteinLbPerLbMeat: number;
    fatLbPerLbMeat: number;

    notes: string;
  };

  const PRESETS: AnimalPreset[] = [
    {
      key: 'broiler_chicken',
      name: 'Chicken (broiler)',
      marketDaysFrom: 42,
      marketDaysTo: 63,
      feedLbPerDayFrom: 0.25,
      feedLbPerDayTo: 0.35,
      liveWeightLbFrom: 4.5,
      liveWeightLbTo: 6.5,
      adgLbPerDayFrom: 0.10,
      adgLbPerDayTo: 0.16,
      fcrFrom: 1.6,
      fcrTo: 2.2,
      dressingPct: 0.72,
      maintenanceFeedLbPerDay: 0.10,
      kcalPerLbMeat: 900,
      proteinLbPerLbMeat: 0.23,
      fatLbPerLbMeat: 0.10,
      notes: 'Fast meat bird. Feed varies by strain and temperature.',
    },
    {
      key: 'layer_hen',
      name: 'Chicken (layer hen, cull)',
      marketDaysFrom: 540,
      marketDaysTo: 900,
      feedLbPerDayFrom: 0.22,
      feedLbPerDayTo: 0.28,
      liveWeightLbFrom: 3.5,
      liveWeightLbTo: 5.0,
      adgLbPerDayFrom: 0.01,
      adgLbPerDayTo: 0.02,
      fcrFrom: 3.0,
      fcrTo: 5.0,
      dressingPct: 0.65,
      maintenanceFeedLbPerDay: 0.18,
      kcalPerLbMeat: 900,
      proteinLbPerLbMeat: 0.23,
      fatLbPerLbMeat: 0.12,
      notes: 'Not a “meat” bird. Slaughter usually when laying drops or feed is scarce.',
    },
    {
      key: 'duck_pekin',
      name: 'Duck (Pekin meat)',
      marketDaysFrom: 49,
      marketDaysTo: 70,
      feedLbPerDayFrom: 0.30,
      feedLbPerDayTo: 0.45,
      liveWeightLbFrom: 5.5,
      liveWeightLbTo: 7.5,
      adgLbPerDayFrom: 0.12,
      adgLbPerDayTo: 0.18,
      fcrFrom: 2.0,
      fcrTo: 2.8,
      dressingPct: 0.70,
      maintenanceFeedLbPerDay: 0.12,
      kcalPerLbMeat: 1000,
      proteinLbPerLbMeat: 0.20,
      fatLbPerLbMeat: 0.18,
      notes: 'Meat ducks gain fast; water access affects waste/feed efficiency.',
    },
    {
      key: 'pig_market',
      name: 'Pig (market hog)',
      marketDaysFrom: 150,
      marketDaysTo: 210,
      feedLbPerDayFrom: 5,
      feedLbPerDayTo: 7,
      liveWeightLbFrom: 220,
      liveWeightLbTo: 280,
      adgLbPerDayFrom: 1.5,
      adgLbPerDayTo: 2.2,
      fcrFrom: 2.6,
      fcrTo: 3.6,
      dressingPct: 0.72,
      maintenanceFeedLbPerDay: 2.0,
      kcalPerLbMeat: 1200,
      proteinLbPerLbMeat: 0.18,
      fatLbPerLbMeat: 0.25,
      notes: 'Depends heavily on genetics + ration energy density. Late finish eats a lot.',
    },
    {
      key: 'goat_meat',
      name: 'Goat (meat kid)',
      marketDaysFrom: 120,
      marketDaysTo: 240,
      feedLbPerDayFrom: 1.0,
      feedLbPerDayTo: 2.0,
      liveWeightLbFrom: 50,
      liveWeightLbTo: 90,
      adgLbPerDayFrom: 0.25,
      adgLbPerDayTo: 0.45,
      fcrFrom: 4.0,
      fcrTo: 7.0,
      dressingPct: 0.50,
      maintenanceFeedLbPerDay: 0.6,
      kcalPerLbMeat: 900,
      proteinLbPerLbMeat: 0.20,
      fatLbPerLbMeat: 0.10,
      notes: 'Often mostly forage + small concentrate. Parasites can wreck gains.',
    },
    {
      key: 'sheep_lamb',
      name: 'Sheep (lamb)',
      marketDaysFrom: 120,
      marketDaysTo: 240,
      feedLbPerDayFrom: 2.0,
      feedLbPerDayTo: 4.0,
      liveWeightLbFrom: 90,
      liveWeightLbTo: 140,
      adgLbPerDayFrom: 0.4,
      adgLbPerDayTo: 0.7,
      fcrFrom: 3.5,
      fcrTo: 5.5,
      dressingPct: 0.52,
      maintenanceFeedLbPerDay: 1.2,
      kcalPerLbMeat: 1100,
      proteinLbPerLbMeat: 0.19,
      fatLbPerLbMeat: 0.22,
      notes: 'Good forage converter. Feed higher if finishing on grain.',
    },
    {
      key: 'beef_cattle',
      name: 'Cattle (beef steer)',
      marketDaysFrom: 420,
      marketDaysTo: 600,
      feedLbPerDayFrom: 18,
      feedLbPerDayTo: 30,
      liveWeightLbFrom: 950,
      liveWeightLbTo: 1300,
      adgLbPerDayFrom: 1.8,
      adgLbPerDayTo: 3.0,
      fcrFrom: 5.5,
      fcrTo: 8.0,
      dressingPct: 0.62,
      maintenanceFeedLbPerDay: 12,
      kcalPerLbMeat: 1200,
      proteinLbPerLbMeat: 0.16,
      fatLbPerLbMeat: 0.28,
      notes: 'Big range because pasture vs feedlot. “Feed” here means total dry matter equivalent.',
    },
    {
      key: 'dairy_cull',
      name: 'Cattle (dairy cow, cull)',
      marketDaysFrom: 730,
      marketDaysTo: 3650,
      feedLbPerDayFrom: 20,
      feedLbPerDayTo: 40,
      liveWeightLbFrom: 1100,
      liveWeightLbTo: 1500,
      adgLbPerDayFrom: 0.5,
      adgLbPerDayTo: 2.0,
      fcrFrom: 6.0,
      fcrTo: 10.0,
      dressingPct: 0.55,
      maintenanceFeedLbPerDay: 18,
      kcalPerLbMeat: 1200,
      proteinLbPerLbMeat: 0.16,
      fatLbPerLbMeat: 0.25,
      notes: 'Slaughter timing is management-driven (health/production), not “optimal gain”.',
    },
  ];

  const [animalKey, setAnimalKey] = useState(PRESETS[0].key);
  const [count, setCount] = useState(10);
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [availableFeedLbPerDay, setAvailableFeedLbPerDay] = useState<number | ''>('');

  const [objective, setObjective] = useState<'balanced' | 'max_efficiency' | 'max_meat' | 'hit_target_fast' | 'max_calories' | 'max_protein' | 'max_fat'>('balanced');
  const [currentAgeDays, setCurrentAgeDays] = useState<number | ''>('');
  const [currentWeightLb, setCurrentWeightLb] = useState<number | ''>('');
  const [targetWeightLb, setTargetWeightLb] = useState<number | ''>('');
  const [adgOverride, setAdgOverride] = useState<number | ''>('');
  const [fcrOverride, setFcrOverride] = useState<number | ''>('');
  const [maintenanceOverride, setMaintenanceOverride] = useState<number | ''>('');

  const preset = PRESETS.find(p => p.key === animalKey) || PRESETS[0];

  function addDays(dateStr: string, days: number) {
    const d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  const calc = useMemo(() => {
    const n = Math.max(1, Number(count || 1));

    const feedPerHeadFrom = preset.feedLbPerDayFrom;
    const feedPerHeadTo = preset.feedLbPerDayTo;
    const feedPerHeadMid = (feedPerHeadFrom + feedPerHeadTo) / 2;

    const totalFeedFrom = feedPerHeadFrom * n;
    const totalFeedTo = feedPerHeadTo * n;

    const slaughterFrom = addDays(startDate, preset.marketDaysFrom);
    const slaughterTo = addDays(startDate, preset.marketDaysTo);

    const liveFrom = preset.liveWeightLbFrom * n;
    const liveTo = preset.liveWeightLbTo * n;

    const meatFrom = liveFrom * preset.dressingPct;
    const meatTo = liveTo * preset.dressingPct;

    const adg = (adgOverride !== '' && Number.isFinite(Number(adgOverride)))
      ? Number(adgOverride)
      : (preset.adgLbPerDayFrom + preset.adgLbPerDayTo) / 2;

    const fcr = (fcrOverride !== '' && Number.isFinite(Number(fcrOverride)))
      ? Number(fcrOverride)
      : (preset.fcrFrom + preset.fcrTo) / 2;

    const maintenance = (maintenanceOverride !== '' && Number.isFinite(Number(maintenanceOverride)))
      ? Number(maintenanceOverride)
      : preset.maintenanceFeedLbPerDay;

    const curW = (currentWeightLb !== '' && Number.isFinite(Number(currentWeightLb)))
      ? Number(currentWeightLb)
      : null;

    const targetW = (targetWeightLb !== '' && Number.isFinite(Number(targetWeightLb)))
      ? Number(targetWeightLb)
      : (preset.liveWeightLbFrom + preset.liveWeightLbTo) / 2;

    // Optimization: pick a recommended slaughter day within the market window.
    // V1 model (still simple): weight increases linearly via ADG.
    // Feed/day = maintenance + (ADG * FCR). This at least ties feed to growth.
    // We allow "currentAgeDays" so you're not forced to start from birth.

    const age0 = (currentAgeDays !== '' && Number.isFinite(Number(currentAgeDays))) ? Math.max(0, Number(currentAgeDays)) : 0;

    type Rec = {
      day: number;
      date: string;
      liveW: number;
      meatW: number;
      feedPerDay: number;
      feedTotalLb: number;
      eff: number;
      kcal: number;
      proteinLb: number;
      fatLb: number;
    };

    let best = null as null | Rec;

    for (let age = preset.marketDaysFrom; age <= preset.marketDaysTo; age += 1) {
      const daysOnPlan = Math.max(0, age - age0);

      const baseW = (curW != null) ? curW : preset.liveWeightLbFrom;
      const estLive = Math.min(preset.liveWeightLbTo, baseW + adg * daysOnPlan);
      const meat = estLive * preset.dressingPct;

      const feedPerDay = Math.max(0, maintenance + adg * fcr);
      const feedTotal = feedPerDay * daysOnPlan;
      const eff = feedTotal > 0 ? meat / feedTotal : 0;

      const kcal = meat * preset.kcalPerLbMeat;
      const proteinLb = meat * preset.proteinLbPerLbMeat;
      const fatLb = meat * preset.fatLbPerLbMeat;

      const rec: Rec = {
        day: age,
        date: addDays(startDate, daysOnPlan),
        liveW: estLive,
        meatW: meat,
        feedPerDay,
        feedTotalLb: feedTotal,
        eff,
        kcal,
        proteinLb,
        fatLb,
      };

      if (!best) { best = rec; continue; }

      const hits = estLive >= targetW;
      const bestHits = best.liveW >= targetW;

      if (objective === 'max_meat') {
        if (rec.meatW > best.meatW) best = rec;
      } else if (objective === 'max_efficiency') {
        if (rec.eff > best.eff) best = rec;
      } else if (objective === 'max_calories') {
        if (rec.kcal > best.kcal) best = rec;
      } else if (objective === 'max_protein') {
        if (rec.proteinLb > best.proteinLb) best = rec;
      } else if (objective === 'max_fat') {
        if (rec.fatLb > best.fatLb) best = rec;
      } else if (objective === 'hit_target_fast') {
        if (hits && !bestHits) best = rec;
        else if (hits && bestHits && rec.day < best.day) best = rec;
      } else {
        // balanced: prefer hitting target, then efficiency, then protein (food value)
        if (hits && !bestHits) best = rec;
        else if (hits === bestHits) {
          if (rec.eff > best.eff) best = rec;
          else if (rec.eff === best.eff && rec.proteinLb > best.proteinLb) best = rec;
          else if (rec.eff === best.eff && rec.proteinLb === best.proteinLb && rec.meatW > best.meatW) best = rec;
        }
      }
    }

    let sustainable = null as null | { ok: boolean; maxCountFrom: number; maxCountTo: number };
    if (availableFeedLbPerDay !== '') {
      const avail = Number(availableFeedLbPerDay);
      if (Number.isFinite(avail) && avail > 0) {
        sustainable = {
          ok: avail >= totalFeedFrom,
          maxCountFrom: Math.floor(avail / feedPerHeadTo),
          maxCountTo: Math.floor(avail / feedPerHeadFrom),
        };
      }
    }

    // Extra: if feed-limited, compute a max-days-on-feed before you run short.
    let feedLimited = null as null | { days: number };
    if (availableFeedLbPerDay !== '' && Number.isFinite(Number(availableFeedLbPerDay)) && Number(availableFeedLbPerDay) > 0) {
      const avail = Number(availableFeedLbPerDay);
      const need = feedPerHeadMid * n;
      if (need > 0) feedLimited = { days: Math.floor(avail / need) };
    }

    return {
      n,
      feedPerHeadFrom,
      feedPerHeadTo,
      feedPerHeadMid,
      totalFeedFrom,
      totalFeedTo,
      slaughterFrom,
      slaughterTo,
      liveFrom,
      liveTo,
      meatFrom,
      meatTo,
      adg,
      fcr,
      maintenance,
      targetW,
      curW,
      age0,
      recommended: best,
      sustainable,
      feedLimited,
    };
  }, [preset, count, startDate, availableFeedLbPerDay, objective, currentAgeDays, currentWeightLb, targetWeightLb, adgOverride, fcrOverride, maintenanceOverride]);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Livestock Calculator</h1>
          <div className="tiny">Offline feeding calculator + slaughter planner. Numbers are rough field estimates; adjust for your breeds/feed/season.</div>
        </div>
      </div>

      <div className="stack">
        <div className="cardWide">
          <div className="kicker">LIVESTOCK FEEDING CALCULATOR (BASIC)</div>
          <div className="tiny" style={{ marginTop: 6 }}>
            Provides a *planning window* for slaughter timing and daily feed needs. “Optimal” depends on your goal (meat vs breeding vs eggs/milk), genetics, and feed availability.
          </div>

          <div className="formRow" style={{ marginTop: 10 }}>
            <select className="select" value={animalKey} onChange={(e) => setAnimalKey(e.target.value)}>
              {PRESETS.map(p => <option key={p.key} value={p.key}>{p.name}</option>)}
            </select>
            <input className="input" type="number" min={1} step={1} value={count} onChange={(e) => setCount(Number(e.target.value))} placeholder="# animals" />
            <label className="pill">Start date
              <input className="input" style={{ width: 170, marginLeft: 10 }} type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </label>
            <input
              className="input"
              type="number"
              step="0.1"
              value={availableFeedLbPerDay}
              onChange={(e) => setAvailableFeedLbPerDay(e.target.value === '' ? '' : Number(e.target.value))}
              placeholder="Available feed (lb/day) (optional)"
            />
          </div>

          <div className="formRow" style={{ marginTop: 10 }}>
            <select className="select" value={objective} onChange={(e) => setObjective(e.target.value as any)}>
              <option value="balanced">Objective: Balanced (hit target + efficiency)</option>
              <option value="max_efficiency">Objective: Max efficiency (meat per feed)</option>
              <option value="max_meat">Objective: Max meat (within window)</option>
              <option value="hit_target_fast">Objective: Hit target ASAP</option>
              <option value="max_calories">Objective: Max calories</option>
              <option value="max_protein">Objective: Max protein</option>
              <option value="max_fat">Objective: Max fat</option>
            </select>
            <input className="input" type="number" step="1" value={currentAgeDays} onChange={(e) => setCurrentAgeDays(e.target.value === '' ? '' : Number(e.target.value))} placeholder={`Current age (days) (opt)`} />
            <input className="input" type="number" step="0.1" value={currentWeightLb} onChange={(e) => setCurrentWeightLb(e.target.value === '' ? '' : Number(e.target.value))} placeholder="Current weight (lb) (opt)" />
            <input className="input" type="number" step="0.1" value={targetWeightLb} onChange={(e) => setTargetWeightLb(e.target.value === '' ? '' : Number(e.target.value))} placeholder={`Target live wt (lb) (default ${calc.targetW.toFixed(0)})`} />
            <input className="input" type="number" step="0.01" value={adgOverride} onChange={(e) => setAdgOverride(e.target.value === '' ? '' : Number(e.target.value))} placeholder={`ADG lb/day (default ${calc.adg.toFixed(2)})`} />
            <input className="input" type="number" step="0.1" value={fcrOverride} onChange={(e) => setFcrOverride(e.target.value === '' ? '' : Number(e.target.value))} placeholder={`FCR (default ${calc.fcr.toFixed(1)})`} />
            <input className="input" type="number" step="0.1" value={maintenanceOverride} onChange={(e) => setMaintenanceOverride(e.target.value === '' ? '' : Number(e.target.value))} placeholder={`Maintenance feed lb/day (default ${calc.maintenance.toFixed(1)})`} />
          </div>

          <div className="tiny" style={{ marginTop: 10 }}><b>Notes:</b> {preset.notes}</div>

          {calc.recommended ? (
            <div className="cardWide" style={{ marginTop: 12, background: 'rgba(6,16,11,.65)' }}>
              <div className="kicker">RECOMMENDED SLAUGHTER (V0 OPTIMIZER)</div>
              <div className="tiny" style={{ marginTop: 6 }}>
                Recommendation is computed *within the market window* using a simple linear growth model.
              </div>
              <div className="table" style={{ marginTop: 10 }}>
                <div className="tr th" style={{ gridTemplateColumns: '1.6fr 1fr 1fr' }}>
                  <div>Metric</div><div>Per head</div><div>Total ({calc.n})</div>
                </div>
                <div className="tr" style={{ gridTemplateColumns: '1.6fr 1fr 1fr' }}>
                  <div>Date (age)</div><div>{calc.recommended.date} (age {calc.recommended.day}d; on-feed {Math.max(0, calc.recommended.day - calc.age0)}d)</div><div>—</div>
                </div>
                <div className="tr" style={{ gridTemplateColumns: '1.6fr 1fr 1fr' }}>
                  <div>Est live weight</div><div>{calc.recommended.liveW.toFixed(1)} lb</div><div>{(calc.recommended.liveW * calc.n).toFixed(0)} lb</div>
                </div>
                <div className="tr" style={{ gridTemplateColumns: '1.6fr 1fr 1fr' }}>
                  <div>Est meat yield</div><div>{calc.recommended.meatW.toFixed(1)} lb</div><div>{(calc.recommended.meatW * calc.n).toFixed(0)} lb</div>
                </div>
                <div className="tr" style={{ gridTemplateColumns: '1.6fr 1fr 1fr' }}>
                  <div>Est calories / protein / fat</div><div>{Math.round(calc.recommended.kcal).toLocaleString()} kcal / {calc.recommended.proteinLb.toFixed(1)} lb / {calc.recommended.fatLb.toFixed(1)} lb</div><div>{Math.round(calc.recommended.kcal * calc.n).toLocaleString()} kcal</div>
                </div>
                <div className="tr" style={{ gridTemplateColumns: '1.6fr 1fr 1fr' }}>
                  <div>Efficiency (meat/feed)</div><div>{calc.recommended.eff.toFixed(3)} lb/lb</div><div>—</div>
                </div>
                <div className="tr" style={{ gridTemplateColumns: '1.6fr 1fr 1fr' }}>
                  <div>Feed/day (model)</div><div>{calc.recommended.feedPerDay.toFixed(2)} lb/day</div><div>{(calc.recommended.feedPerDay * calc.n).toFixed(1)} lb/day</div>
                </div>
                <div className="tr" style={{ gridTemplateColumns: '1.6fr 1fr 1fr' }}>
                  <div>Total feed consumed by then</div><div>{calc.recommended.feedTotalLb.toFixed(0)} lb</div><div>{(calc.recommended.feedTotalLb * calc.n).toFixed(0)} lb</div>
                </div>
              </div>
              {calc.feedLimited ? (
                <div className="tiny" style={{ marginTop: 8 }}>
                  Feed-limited heads-up: at your entered feed/day, you only support ~{calc.feedLimited.days} days for this group at the midpoint ration. If that’s less than {calc.recommended.day} days, you’ll need to reduce headcount, increase feed, or slaughter earlier.
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="table" style={{ marginTop: 12 }}>
            <div className="tr th" style={{ gridTemplateColumns: '1.4fr 1fr 1fr' }}>
              <div>Output</div><div>Low</div><div>High</div>
            </div>
            <div className="tr" style={{ gridTemplateColumns: '1.4fr 1fr 1fr' }}>
              <div>Feed per head (lb/day)</div><div>{calc.feedPerHeadFrom.toFixed(2)}</div><div>{calc.feedPerHeadTo.toFixed(2)}</div>
            </div>
            <div className="tr" style={{ gridTemplateColumns: '1.4fr 1fr 1fr' }}>
              <div>Total feed (lb/day) for {calc.n}</div><div>{calc.totalFeedFrom.toFixed(1)}</div><div>{calc.totalFeedTo.toFixed(1)}</div>
            </div>
            <div className="tr" style={{ gridTemplateColumns: '1.4fr 1fr 1fr' }}>
              <div>Slaughter window (date)</div><div>{calc.slaughterFrom}</div><div>{calc.slaughterTo}</div>
            </div>
            <div className="tr" style={{ gridTemplateColumns: '1.4fr 1fr 1fr' }}>
              <div>Expected live weight total (lb)</div><div>{calc.liveFrom.toFixed(0)}</div><div>{calc.liveTo.toFixed(0)}</div>
            </div>
            <div className="tr" style={{ gridTemplateColumns: '1.4fr 1fr 1fr' }}>
              <div>Estimated meat yield total (lb)</div><div>{calc.meatFrom.toFixed(0)}</div><div>{calc.meatTo.toFixed(0)}</div>
            </div>
          </div>

          {calc.sustainable ? (
            <div className="cardWide" style={{ marginTop: 12, background: 'rgba(6,16,11,.65)' }}>
              <div className="kicker">SUSTAINABILITY CHECK (FEED-LIMITED)</div>
              <div className="tiny" style={{ marginTop: 6 }}>
                With <b>{availableFeedLbPerDay} lb/day</b> available, you can support roughly <b>{calc.sustainable.maxCountFrom}–{calc.sustainable.maxCountTo}</b> head of this type (using high→low feed assumptions).
              </div>
              <div className="tiny" style={{ marginTop: 6 }}>
                Status for your current count: {calc.sustainable.ok ? <b className="ok">OK</b> : <b style={{ color: 'var(--warn)' }}>SHORT</b>}
              </div>
            </div>
          ) : null}

          <div className="tiny" style={{ marginTop: 10 }}>
            Field-safe rule of thumb: slaughter earlier if feed is scarce, later if you can afford the finish. If you want, we can add a “goal” mode (maximize calories, maximize protein, maximize fat, maximize breeding stock).
          </div>
        </div>
      </div>
    </section>
  );
}

type WifiCredential = {
  id: number;
  ssid: string;
  password: string;
  security: string;
  location: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

type WifiNetwork = {
  ssid: string;
  bssid: string;
  mac: string;
  channel: number;
  frequency: number;
  signal_level: number;
  quality: number;
  security: string;
  mode: string;
};

function WifiLog() {
  const [credentials, setCredentials] = useState<WifiCredential[]>([]);
  const [networks, setNetworks] = useState<WifiNetwork[]>([]);
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [lastScan, setLastScan] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState({
    ssid: '',
    password: '',
    security: '',
    location: '',
    notes: '',
  });
  const [showPassword, setShowPassword] = useState<Set<number>>(new Set());

  async function refreshCredentials() {
    setCredentials(await window.wsg.wifi.credentialsList());
  }

  async function scanNetworks() {
    setScanning(true);
    setScanError(null);
    try {
      const result = await window.wsg.wifi.scan();
      if ('error' in result) {
        setScanError(result.error);
        setNetworks([]);
      } else {
        setNetworks(result.sort((a, b) => b.signal_level - a.signal_level));
      }
    } catch (err) {
      setScanError(String(err));
      setNetworks([]);
    }
    setScanning(false);
    setLastScan(new Date().toLocaleTimeString());
  }

  useEffect(() => {
    refreshCredentials();
    scanNetworks();
  }, []);

  function resetDraft() {
    setDraft({ ssid: '', password: '', security: '', location: '', notes: '' });
    setEditingId(null);
  }

  function startEdit(w: WifiCredential) {
    setEditingId(w.id);
    setDraft({
      ssid: w.ssid,
      password: w.password,
      security: w.security,
      location: w.location,
      notes: w.notes,
    });
  }

  function toggleShowPassword(id: number) {
    setShowPassword(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function getSignalBars(level: number): string {
    // signal_level is typically in dBm (negative), higher (less negative) is better
    if (level >= -50) return '▂▄▆█';
    if (level >= -60) return '▂▄▆░';
    if (level >= -70) return '▂▄░░';
    if (level >= -80) return '▂░░░';
    return '░░░░';
  }

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Wifi Log</h1>
          <div className="tiny">Save wifi credentials + scan nearby networks.</div>
        </div>
        <div className="controls">
          <button className="btn ghost" onClick={refreshCredentials}>Refresh</button>
        </div>
      </div>

      {/* Add/Edit Form */}
      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">{editingId ? 'EDIT WIFI' : 'ADD WIFI'}</div>
        <div className="formCol" style={{ marginTop: 10 }}>
          <div className="formRow">
            <input className="input" placeholder="SSID (network name) *" value={draft.ssid} onChange={(e) => setDraft(d => ({ ...d, ssid: e.target.value }))} style={{ flex: 2 }} />
            <input className="input" placeholder="Password" type="password" value={draft.password} onChange={(e) => setDraft(d => ({ ...d, password: e.target.value }))} style={{ flex: 2 }} />
            <input className="input" placeholder="Security (WPA2, WEP, etc.)" value={draft.security} onChange={(e) => setDraft(d => ({ ...d, security: e.target.value }))} />
          </div>
          <div className="formRow">
            <input className="input" placeholder="Location (e.g., Cabin, Library)" value={draft.location} onChange={(e) => setDraft(d => ({ ...d, location: e.target.value }))} />
            <input className="input" placeholder="Notes" value={draft.notes} onChange={(e) => setDraft(d => ({ ...d, notes: e.target.value }))} style={{ flex: 2 }} />
            <button className="btn" onClick={async () => {
              if (!draft.ssid.trim()) return;
              await window.wsg.wifi.credentialsUpsert(editingId ? { ...draft, id: editingId } : draft);
              resetDraft();
              await refreshCredentials();
            }}>{editingId ? 'Update' : 'Save'}</button>
            {editingId && <button className="btn ghost" onClick={resetDraft}>Cancel</button>}
          </div>
        </div>
      </div>

      {/* Saved Credentials */}
      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">SAVED WIFI CREDENTIALS ({credentials.length})</div>
        <div className="table" style={{ marginTop: 10 }}>
          <div className="tr th" style={{ gridTemplateColumns: '2fr 2fr 1fr 1.5fr 1fr' }}>
            <div>SSID</div>
            <div>Password</div>
            <div>Security</div>
            <div>Location</div>
            <div></div>
          </div>
          {credentials.map(w => (
            <div key={w.id} className="tr" style={{ gridTemplateColumns: '2fr 2fr 1fr 1.5fr 1fr' }}>
              <div>
                <div style={{ fontWeight: 500 }}>{w.ssid}</div>
                {w.notes && <div className="tiny">{w.notes}</div>}
              </div>
              <div style={{ fontFamily: 'monospace', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>{showPassword.has(w.id) ? w.password || '(none)' : '••••••••'}</span>
                <button className="btn ghost" style={{ padding: '2px 6px', fontSize: 11 }} onClick={() => toggleShowPassword(w.id)}>
                  {showPassword.has(w.id) ? 'Hide' : 'Show'}
                </button>
              </div>
              <div className="tiny">{w.security || '—'}</div>
              <div className="tiny">{w.location || '—'}</div>
              <div>
                <button className="btn ghost" onClick={() => startEdit(w)}>Edit</button>
                <button className="btn ghost" onClick={async () => { await window.wsg.wifi.credentialsRemove(w.id); await refreshCredentials(); }}>×</button>
              </div>
            </div>
          ))}
          {credentials.length === 0 && (
            <div className="tiny" style={{ padding: 12 }}>No saved credentials. Add wifi details above.</div>
          )}
        </div>
      </div>

      {/* Network Scanner */}
      <div className="cardWide">
        <div className="cardWideHeader">
          <div>
            <div className="kicker">NEARBY NETWORKS ({networks.length})</div>
            <div className="tiny" style={{ marginTop: 4 }}>
              Live scan of broadcast wifi signals.
              {lastScan && <span style={{ marginLeft: 8, opacity: 0.6 }}>Last scan: {lastScan}</span>}
            </div>
          </div>
          <button className={`btn ${scanning ? 'ghost' : ''}`} onClick={scanNetworks} disabled={scanning}>
            {scanning ? 'Scanning…' : 'Scan'}
          </button>
        </div>

        {scanError && (
          <div className="tiny" style={{ padding: 12, color: '#f99' }}>
            Scan error: {scanError}
          </div>
        )}

        {networks.length === 0 && !scanning && !scanError && (
          <div style={{ padding: 12 }}>
            <div className="tiny" style={{ marginBottom: 8 }}>No networks found.</div>
            <div className="tiny" style={{ opacity: 0.7 }}>
              Possible reasons:<br />
              • No wifi adapter present (e.g., Ethernet-only device)<br />
              • Location Services disabled (required on macOS)<br />
              • Wifi is turned off<br />
              • No networks in range
            </div>
          </div>
        )}

        {networks.length > 0 && (
          <div className="table" style={{ marginTop: 10 }}>
            <div className="tr th" style={{ gridTemplateColumns: '2fr 0.8fr 1fr 0.8fr 1fr 1.5fr' }}>
              <div>SSID</div>
              <div>Signal</div>
              <div>Channel</div>
              <div>Freq</div>
              <div>Security</div>
              <div>BSSID/MAC</div>
            </div>
            {networks.map((n, i) => (
              <div key={`${n.bssid}-${i}`} className="tr" style={{ gridTemplateColumns: '2fr 0.8fr 1fr 0.8fr 1fr 1.5fr' }}>
                <div>
                  <div style={{ fontWeight: n.ssid !== '(Hidden)' ? 500 : undefined, opacity: n.ssid === '(Hidden)' ? 0.5 : 1 }}>
                    {n.ssid}
                  </div>
                  {n.mode && <div className="tiny">{n.mode}</div>}
                </div>
                <div style={{ fontFamily: 'monospace', letterSpacing: 2 }}>
                  <span title={`${n.signal_level} dBm / ${n.quality}%`}>{getSignalBars(n.signal_level)}</span>
                  <div className="tiny">{n.signal_level}dBm</div>
                </div>
                <div>{n.channel || '—'}</div>
                <div className="tiny">{n.frequency ? `${n.frequency}MHz` : '—'}</div>
                <div className="tiny">{n.security || '—'}</div>
                <div className="tiny" style={{ fontFamily: 'monospace' }}>{n.bssid || n.mac || '—'}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

type IllnessCase = {
  id: number;
  personName: string;
  ageGroup: string;
  condition: string;
  onsetDate: string;
  status: string;
  isolationStart: string | null;
  isolationEnd: string | null;
  isolationLocation: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

type IllnessEvent = {
  id: number;
  caseId: number;
  eventType: string;
  description: string;
  severity: string;
  observedAt: string;
  notes: string;
  createdAt: string;
};

type IllnessTask = {
  id: number;
  caseId: number;
  task: string;
  done: number;
  completedAt: string | null;
  createdAt: string;
};

const ILLNESS_STATUSES = ['suspected', 'confirmed', 'recovered', 'deceased'] as const;
const AGE_GROUPS = ['child', 'adult', 'elderly'] as const;
const EVENT_TYPES = ['symptom', 'observation', 'treatment', 'test', 'other'] as const;
const SEVERITIES = ['mild', 'moderate', 'severe', 'critical'] as const;

function IllnessTracker() {
  const navigate = useNavigate();
  const [cases, setCases] = useState<IllnessCase[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState({
    personName: '',
    ageGroup: 'adult',
    condition: '',
    onsetDate: new Date().toISOString().slice(0, 10),
    status: 'suspected',
    isolationLocation: '',
    notes: '',
  });

  async function refresh() {
    setCases(await window.wsg.illness.casesList());
  }

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return cases;
    if (statusFilter === 'active') return cases.filter(c => c.status === 'suspected' || c.status === 'confirmed');
    return cases.filter(c => c.status === statusFilter);
  }, [cases, statusFilter]);

  const stats = useMemo(() => ({
    total: cases.length,
    suspected: cases.filter(c => c.status === 'suspected').length,
    confirmed: cases.filter(c => c.status === 'confirmed').length,
    recovered: cases.filter(c => c.status === 'recovered').length,
    deceased: cases.filter(c => c.status === 'deceased').length,
  }), [cases]);

  function resetDraft() {
    setDraft({
      personName: '',
      ageGroup: 'adult',
      condition: '',
      onsetDate: new Date().toISOString().slice(0, 10),
      status: 'suspected',
      isolationLocation: '',
      notes: '',
    });
    setShowAdd(false);
  }

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Illness Tracker</h1>
          <div className="tiny">Track cases, symptoms, and isolation protocols.</div>
        </div>
        <div className="controls">
          <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="active">Active (Suspected + Confirmed)</option>
            <option value="all">All Cases</option>
            <option value="suspected">Suspected</option>
            <option value="confirmed">Confirmed</option>
            <option value="recovered">Recovered</option>
            <option value="deceased">Deceased</option>
          </select>
          <button className="btn" onClick={() => setShowAdd(true)}>+ New Case</button>
          <button className="btn ghost" onClick={refresh}>Refresh</button>
        </div>
      </div>

      <div className="pillRow" style={{ justifyContent: 'flex-start', marginBottom: 12, gap: 12 }}>
        <div className="pill">Total: {stats.total}</div>
        <div className="pill" style={{ background: 'rgba(255,200,100,.2)' }}>Suspected: {stats.suspected}</div>
        <div className="pill" style={{ background: 'rgba(255,100,100,.2)' }}>Confirmed: {stats.confirmed}</div>
        <div className="pill" style={{ background: 'rgba(100,255,150,.2)' }}>Recovered: {stats.recovered}</div>
        {stats.deceased > 0 && <div className="pill" style={{ background: 'rgba(150,150,150,.3)' }}>Deceased: {stats.deceased}</div>}
      </div>

      {showAdd && (
        <div className="cardWide" style={{ marginBottom: 12 }}>
          <div className="kicker">NEW CASE</div>
          <div className="formCol" style={{ marginTop: 10 }}>
            <div className="formRow">
              <input className="input" placeholder="Person name *" value={draft.personName} onChange={(e) => setDraft(d => ({ ...d, personName: e.target.value }))} style={{ flex: 2 }} />
              <select className="select" value={draft.ageGroup} onChange={(e) => setDraft(d => ({ ...d, ageGroup: e.target.value }))}>
                {AGE_GROUPS.map(a => <option key={a} value={a}>{a.charAt(0).toUpperCase() + a.slice(1)}</option>)}
              </select>
              <select className="select" value={draft.status} onChange={(e) => setDraft(d => ({ ...d, status: e.target.value }))}>
                {ILLNESS_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div className="formRow">
              <input className="input" placeholder="Condition / suspected illness" value={draft.condition} onChange={(e) => setDraft(d => ({ ...d, condition: e.target.value }))} style={{ flex: 2 }} />
              <input className="input" type="date" value={draft.onsetDate} onChange={(e) => setDraft(d => ({ ...d, onsetDate: e.target.value }))} title="Onset date" />
              <input className="input" placeholder="Isolation location" value={draft.isolationLocation} onChange={(e) => setDraft(d => ({ ...d, isolationLocation: e.target.value }))} />
            </div>
            <div className="formRow">
              <input className="input" placeholder="Notes" value={draft.notes} onChange={(e) => setDraft(d => ({ ...d, notes: e.target.value }))} style={{ flex: 2 }} />
              <button className="btn" onClick={async () => {
                if (!draft.personName.trim()) return;
                const result = await window.wsg.illness.casesUpsert(draft);
                // Seed default isolation checklist
                await window.wsg.illness.tasksSeedDefaults(result.id);
                resetDraft();
                await refresh();
              }}>Create Case</button>
              <button className="btn ghost" onClick={resetDraft}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="stack">
        {filtered.map(c => {
          const statusColor = c.status === 'confirmed' ? 'rgba(255,100,100,.15)' :
            c.status === 'suspected' ? 'rgba(255,200,100,.1)' :
            c.status === 'recovered' ? 'rgba(100,255,150,.1)' : 'rgba(150,150,150,.1)';
          return (
            <div key={c.id} className="cardWide" style={{ background: statusColor, cursor: 'pointer' }} onClick={() => navigate(`/illness/${c.id}`)}>
              <div className="cardWideHeader">
                <div>
                  <div className="cardTitle">{c.personName}</div>
                  <div className="cardMeta">
                    {c.condition || 'Unknown condition'} • {c.ageGroup} • Onset: {c.onsetDate}
                    {c.isolationLocation && ` • Isolation: ${c.isolationLocation}`}
                  </div>
                </div>
                <div className="controls">
                  <div className="pill" style={{
                    background: c.status === 'confirmed' ? 'rgba(255,80,80,.3)' :
                      c.status === 'suspected' ? 'rgba(255,180,80,.3)' :
                      c.status === 'recovered' ? 'rgba(80,255,120,.3)' : 'rgba(150,150,150,.4)'
                  }}>
                    {c.status.toUpperCase()}
                  </div>
                  <button className="btn ghost" onClick={(e) => { e.stopPropagation(); navigate(`/illness/${c.id}`); }}>View</button>
                </div>
              </div>
              {c.notes && <div className="tiny" style={{ marginTop: 6 }}>{c.notes}</div>}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="cardWide">
            <div className="tiny">No cases found. Click "+ New Case" to log a case.</div>
          </div>
        )}
      </div>
    </section>
  );
}

function IllnessCaseDetail() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const caseId = Number(slug);
  const [caseData, setCaseData] = useState<IllnessCase | null>(null);
  const [events, setEvents] = useState<IllnessEvent[]>([]);
  const [tasks, setTasks] = useState<IllnessTask[]>([]);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Partial<IllnessCase>>({});
  const [eventDraft, setEventDraft] = useState({
    eventType: 'symptom',
    description: '',
    severity: 'moderate',
    observedAt: '',
    notes: '',
  });
  const [newTask, setNewTask] = useState('');

  async function refresh() {
    const c = await window.wsg.illness.casesGet(caseId);
    setCaseData(c);
    if (c) {
      setDraft(c);
      setEvents(await window.wsg.illness.eventsList(caseId));
      setTasks(await window.wsg.illness.tasksList(caseId));
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId]);

  if (!caseData) {
    return (
      <section>
        <div className="panelHeader">
          <h1>Loading…</h1>
        </div>
      </section>
    );
  }

  const tasksDone = tasks.filter(t => t.done).length;
  const tasksTotal = tasks.length;

  return (
    <section>
      <div className="panelHeader">
        <div>
          <div className="kicker">CASE #{caseData.id}</div>
          <h1>{caseData.personName}</h1>
          <div className="tiny">{caseData.condition || 'Unknown condition'} • {caseData.ageGroup} • Onset: {caseData.onsetDate}</div>
        </div>
        <div className="controls">
          <div className="pill" style={{
            background: caseData.status === 'confirmed' ? 'rgba(255,80,80,.3)' :
              caseData.status === 'suspected' ? 'rgba(255,180,80,.3)' :
              caseData.status === 'recovered' ? 'rgba(80,255,120,.3)' : 'rgba(150,150,150,.4)'
          }}>
            {caseData.status.toUpperCase()}
          </div>
          <button className="btn ghost" onClick={() => navigate('/illness')}>← Back</button>
          <button className="btn ghost" onClick={() => setEditing(!editing)}>{editing ? 'Cancel' : 'Edit'}</button>
          <button className="btn ghost" style={{ color: '#f66' }} onClick={async () => {
            if (confirm(`Delete case for ${caseData.personName}? This cannot be undone.`)) {
              await window.wsg.illness.casesRemove(caseId);
              navigate('/illness');
            }
          }}>Delete</button>
        </div>
      </div>

      {editing && (
        <div className="cardWide" style={{ marginBottom: 12 }}>
          <div className="kicker">EDIT CASE</div>
          <div className="formCol" style={{ marginTop: 10 }}>
            <div className="formRow">
              <input className="input" placeholder="Person name" value={draft.personName || ''} onChange={(e) => setDraft(d => ({ ...d, personName: e.target.value }))} style={{ flex: 2 }} />
              <select className="select" value={draft.ageGroup || 'adult'} onChange={(e) => setDraft(d => ({ ...d, ageGroup: e.target.value }))}>
                {AGE_GROUPS.map(a => <option key={a} value={a}>{a.charAt(0).toUpperCase() + a.slice(1)}</option>)}
              </select>
              <select className="select" value={draft.status || 'suspected'} onChange={(e) => setDraft(d => ({ ...d, status: e.target.value }))}>
                {ILLNESS_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div className="formRow">
              <input className="input" placeholder="Condition" value={draft.condition || ''} onChange={(e) => setDraft(d => ({ ...d, condition: e.target.value }))} style={{ flex: 2 }} />
              <input className="input" type="date" value={draft.onsetDate || ''} onChange={(e) => setDraft(d => ({ ...d, onsetDate: e.target.value }))} />
              <input className="input" placeholder="Isolation location" value={draft.isolationLocation || ''} onChange={(e) => setDraft(d => ({ ...d, isolationLocation: e.target.value }))} />
            </div>
            <div className="formRow">
              <input className="input" type="date" placeholder="Isolation start" value={draft.isolationStart || ''} onChange={(e) => setDraft(d => ({ ...d, isolationStart: e.target.value || null }))} title="Isolation start" />
              <input className="input" type="date" placeholder="Isolation end" value={draft.isolationEnd || ''} onChange={(e) => setDraft(d => ({ ...d, isolationEnd: e.target.value || null }))} title="Isolation end" />
              <input className="input" placeholder="Notes" value={draft.notes || ''} onChange={(e) => setDraft(d => ({ ...d, notes: e.target.value }))} style={{ flex: 2 }} />
              <button className="btn" onClick={async () => {
                if (!draft.personName?.trim()) return;
                await window.wsg.illness.casesUpsert({ ...draft, id: caseId, personName: draft.personName });
                setEditing(false);
                await refresh();
              }}>Save</button>
            </div>
          </div>
        </div>
      )}

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">ISOLATION CHECKLIST ({tasksDone}/{tasksTotal})</div>
        <div className="stack" style={{ marginTop: 10 }}>
          {tasks.map(t => (
            <label key={t.id} className={`listItem ${t.done ? 'done' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" checked={!!t.done} onChange={async () => {
                await window.wsg.illness.tasksToggle({ id: t.id, done: !t.done });
                await refresh();
              }} />
              <span style={{ flex: 1, textDecoration: t.done ? 'line-through' : undefined, opacity: t.done ? 0.6 : 1 }}>{t.task}</span>
              <button className="btn ghost" style={{ padding: '2px 6px', fontSize: 12 }} onClick={async () => {
                await window.wsg.illness.tasksRemove(t.id);
                await refresh();
              }}>×</button>
            </label>
          ))}
          <div className="formRow" style={{ marginTop: 8 }}>
            <input className="input" placeholder="Add custom task…" value={newTask} onChange={(e) => setNewTask(e.target.value)} onKeyDown={async (e) => {
              if (e.key === 'Enter' && newTask.trim()) {
                await window.wsg.illness.tasksAdd({ caseId, task: newTask.trim() });
                setNewTask('');
                await refresh();
              }
            }} />
            <button className="btn" onClick={async () => {
              if (!newTask.trim()) return;
              await window.wsg.illness.tasksAdd({ caseId, task: newTask.trim() });
              setNewTask('');
              await refresh();
            }}>Add</button>
          </div>
        </div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">LOG EVENT</div>
        <div className="formCol" style={{ marginTop: 10 }}>
          <div className="formRow">
            <select className="select" value={eventDraft.eventType} onChange={(e) => setEventDraft(d => ({ ...d, eventType: e.target.value }))}>
              {EVENT_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
            <select className="select" value={eventDraft.severity} onChange={(e) => setEventDraft(d => ({ ...d, severity: e.target.value }))}>
              {SEVERITIES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
            <input className="input" type="datetime-local" value={eventDraft.observedAt} onChange={(e) => setEventDraft(d => ({ ...d, observedAt: e.target.value }))} />
          </div>
          <div className="formRow">
            <input className="input" placeholder="Description (e.g., fever 101°F, vomiting, rash on arms)" value={eventDraft.description} onChange={(e) => setEventDraft(d => ({ ...d, description: e.target.value }))} style={{ flex: 2 }} />
            <input className="input" placeholder="Notes" value={eventDraft.notes} onChange={(e) => setEventDraft(d => ({ ...d, notes: e.target.value }))} />
            <button className="btn" onClick={async () => {
              if (!eventDraft.description.trim()) return;
              await window.wsg.illness.eventsAdd({ caseId, ...eventDraft });
              setEventDraft({ eventType: 'symptom', description: '', severity: 'moderate', observedAt: '', notes: '' });
              await refresh();
            }}>Log Event</button>
          </div>
        </div>
      </div>

      <div className="cardWide">
        <div className="kicker">SYMPTOM & EVENT TIMELINE ({events.length} entries)</div>
        <div className="table" style={{ marginTop: 10 }}>
          <div className="tr th" style={{ gridTemplateColumns: '1fr 1fr 2fr 1fr 0.5fr' }}>
            <div>When</div>
            <div>Type</div>
            <div>Description</div>
            <div>Severity</div>
            <div></div>
          </div>
          {events.map(e => {
            const sevColor = e.severity === 'critical' ? '#f66' :
              e.severity === 'severe' ? '#fa0' :
              e.severity === 'moderate' ? '#ff9' : '#9f9';
            return (
              <div key={e.id} className="tr" style={{ gridTemplateColumns: '1fr 1fr 2fr 1fr 0.5fr' }}>
                <div className="tiny">{e.observedAt}</div>
                <div>
                  <span className="pill" style={{ fontSize: 11, padding: '2px 6px' }}>{e.eventType}</span>
                </div>
                <div>
                  {e.description}
                  {e.notes && <div className="tiny">{e.notes}</div>}
                </div>
                <div style={{ color: sevColor }}>{e.severity}</div>
                <div>
                  <button className="btn ghost" style={{ padding: '2px 6px' }} onClick={async () => {
                    await window.wsg.illness.eventsRemove(e.id);
                    await refresh();
                  }}>×</button>
                </div>
              </div>
            );
          })}
          {events.length === 0 && (
            <div className="tiny" style={{ padding: 12 }}>No events logged yet. Use the form above to log symptoms, observations, or treatments.</div>
          )}
        </div>
      </div>
    </section>
  );
}

type RepairPart = {
  id: number;
  name: string;
  category: string;
  qty: number;
  minQty: number;
  partNumber: string;
  compatibleWith: string;
  location: string;
  priority: string;
  notes: string;
  updatedAt: string;
};

const PART_CATEGORIES = ['mechanical', 'electrical', 'digital', 'other'] as const;
const PART_PRIORITIES = ['critical', 'important', 'normal', 'low'] as const;

function RepairParts() {
  const [parts, setParts] = useState<RepairPart[]>([]);
  const [cat, setCat] = useState<string>('ALL');
  const [q, setQ] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState({
    name: '',
    category: 'mechanical' as string,
    qty: 0,
    minQty: 0,
    partNumber: '',
    compatibleWith: '',
    location: '',
    priority: 'normal' as string,
    notes: '',
  });

  async function refresh() {
    setParts(await window.wsg.repairParts.list());
  }

  useEffect(() => {
    refresh();
  }, []);

  function resetDraft() {
    setDraft({
      name: '',
      category: 'mechanical',
      qty: 0,
      minQty: 0,
      partNumber: '',
      compatibleWith: '',
      location: '',
      priority: 'normal',
      notes: '',
    });
    setEditingId(null);
  }

  function startEdit(p: RepairPart) {
    setEditingId(p.id);
    setDraft({
      name: p.name,
      category: p.category,
      qty: p.qty,
      minQty: p.minQty,
      partNumber: p.partNumber,
      compatibleWith: p.compatibleWith,
      location: p.location,
      priority: p.priority,
      notes: p.notes,
    });
  }

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return parts.filter(p => {
      if (cat !== 'ALL' && p.category !== cat) return false;
      if (!needle) return true;
      return `${p.name} ${p.partNumber} ${p.compatibleWith} ${p.location} ${p.notes}`.toLowerCase().includes(needle);
    });
  }, [parts, cat, q]);

  const lowStockCount = useMemo(() => parts.filter(p => p.qty < p.minQty).length, [parts]);

  return (
    <section>
      <div className="panelHeader">
        <div>
          <h1>Repair Parts</h1>
          <div className="tiny">Critical spares catalog. Track what you have vs. what you need.</div>
        </div>
        <div className="controls">
          <input className="input" placeholder="Search parts…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="select" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="ALL">All Categories</option>
            {PART_CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
          {lowStockCount > 0 && (
            <div className="pill" style={{ background: 'rgba(255,100,100,.25)', color: '#ff9' }}>{lowStockCount} low</div>
          )}
          <button className="btn ghost" onClick={refresh}>Refresh</button>
        </div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">{editingId ? 'EDIT PART' : 'ADD PART'}</div>
        <div className="formCol" style={{ marginTop: 10 }}>
          <div className="formRow">
            <input className="input" placeholder="Part name *" value={draft.name} onChange={(e) => setDraft(d => ({ ...d, name: e.target.value }))} style={{ flex: 2 }} />
            <select className="select" value={draft.category} onChange={(e) => setDraft(d => ({ ...d, category: e.target.value }))}>
              {PART_CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
            </select>
            <select className="select" value={draft.priority} onChange={(e) => setDraft(d => ({ ...d, priority: e.target.value }))}>
              {PART_PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
            </select>
          </div>
          <div className="formRow">
            <input className="input" type="number" step="1" min="0" placeholder="Qty" value={draft.qty} onChange={(e) => setDraft(d => ({ ...d, qty: Number(e.target.value) }))} />
            <input className="input" type="number" step="1" min="0" placeholder="Min Qty" value={draft.minQty} onChange={(e) => setDraft(d => ({ ...d, minQty: Number(e.target.value) }))} />
            <input className="input" placeholder="Part # / SKU" value={draft.partNumber} onChange={(e) => setDraft(d => ({ ...d, partNumber: e.target.value }))} />
            <input className="input" placeholder="Compatible with (equipment)" value={draft.compatibleWith} onChange={(e) => setDraft(d => ({ ...d, compatibleWith: e.target.value }))} style={{ flex: 2 }} />
          </div>
          <div className="formRow">
            <input className="input" placeholder="Location" value={draft.location} onChange={(e) => setDraft(d => ({ ...d, location: e.target.value }))} />
            <input className="input" placeholder="Notes" value={draft.notes} onChange={(e) => setDraft(d => ({ ...d, notes: e.target.value }))} style={{ flex: 2 }} />
            <button className="btn" onClick={async () => {
              if (!draft.name.trim()) return;
              await window.wsg.repairParts.upsert(editingId ? { ...draft, id: editingId } : draft);
              resetDraft();
              await refresh();
            }}>{editingId ? 'Update' : 'Add'}</button>
            {editingId && <button className="btn ghost" onClick={resetDraft}>Cancel</button>}
          </div>
        </div>
      </div>

      <div className="cardWide">
        <div className="kicker">CATALOG ({filtered.length} parts)</div>
        <div className="table" style={{ marginTop: 10 }}>
          <div className="tr th" style={{ gridTemplateColumns: '2fr 1fr 0.8fr 0.8fr 1.5fr 1fr 1fr' }}>
            <div>Name</div>
            <div>Category</div>
            <div>Qty</div>
            <div>Min</div>
            <div>Compatible With</div>
            <div>Location</div>
            <div></div>
          </div>
          {filtered.map(p => {
            const isLow = p.qty < p.minQty;
            return (
              <div key={p.id} className="tr" style={{ gridTemplateColumns: '2fr 1fr 0.8fr 0.8fr 1.5fr 1fr 1fr', background: isLow ? 'rgba(255,100,100,.1)' : undefined }}>
                <div>
                  <div style={{ fontWeight: p.priority === 'critical' ? 600 : undefined }}>
                    {p.priority === 'critical' && <span style={{ color: '#f66' }}>● </span>}
                    {p.priority === 'important' && <span style={{ color: '#fa0' }}>● </span>}
                    {p.name}
                  </div>
                  {p.partNumber && <div className="tiny">{p.partNumber}</div>}
                </div>
                <div>{p.category}</div>
                <div style={{ color: isLow ? '#f99' : undefined, fontWeight: isLow ? 600 : undefined }}>{p.qty}</div>
                <div>{p.minQty}</div>
                <div className="tiny">{p.compatibleWith || '—'}</div>
                <div className="tiny">{p.location || '—'}</div>
                <div>
                  <button className="btn ghost" onClick={() => startEdit(p)}>Edit</button>
                  <button className="btn ghost" onClick={async () => { await window.wsg.repairParts.remove(p.id); await refresh(); }}>×</button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="tiny" style={{ padding: 12 }}>No parts found. Add critical spares above.</div>
          )}
        </div>
      </div>

      <div className="cardWide" style={{ marginTop: 12 }}>
        <div className="kicker">CATEGORY SUMMARY</div>
        <div className="pillRow" style={{ justifyContent: 'flex-start', marginTop: 10, gap: 12 }}>
          {PART_CATEGORIES.map(c => {
            const count = parts.filter(p => p.category === c).length;
            const lowCount = parts.filter(p => p.category === c && p.qty < p.minQty).length;
            return (
              <div key={c} className="pill" style={{ cursor: 'pointer', background: cat === c ? 'rgba(70,255,177,.25)' : undefined }} onClick={() => setCat(c === cat ? 'ALL' : c)}>
                {c.charAt(0).toUpperCase() + c.slice(1)}: {count}
                {lowCount > 0 && <span style={{ color: '#f99', marginLeft: 6 }}>({lowCount} low)</span>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Settings() {
  const [version, setVersion] = useState('…');
  const [contentVersions, setContentVersions] = useState<Array<{ id: number; version: string; source: string; createdAt: string }>>([]);
  const [home, setHome] = useState<{ label: string; lat: string; lon: string }>({ label: 'Home', lat: '', lon: '' });

  useEffect(() => {
    window.wsg.getVersion().then(setVersion);
    window.wsg.contentVersions.list().then(setContentVersions);
    window.wsg.settings.get('homeLocation').then((v) => {
      if (v && Number.isFinite(Number(v.lat)) && Number.isFinite(Number(v.lon))) {
        setHome({ label: String(v.label || 'Home'), lat: String(v.lat), lon: String(v.lon) });
      }
    }).catch(() => {});
  }, []);

  return (
    <section>
      <div className="panelHeader">
        <h1>Settings</h1>
        <div className="tiny">Everything in this app is designed to function offline.</div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="row">
          <div className="label">App Version</div>
          <div className="value">{version}</div>
        </div>
        <div className="row">
          <div className="label">Data Storage</div>
          <div className="value">SQLite in your OS userData directory</div>
        </div>
      </div>

      <div className="cardWide" style={{ marginBottom: 12 }}>
        <div className="kicker">LOCATION</div>
        <div className="tiny" style={{ marginTop: 6 }}>
          Set your home location (offline). The Maps page will default to this instead of San Francisco.
          You can also set this from the Maps page via “Set as Home Location”.
        </div>
        <div className="formRow" style={{ marginTop: 10 }}>
          <input className="input" placeholder="Label (e.g., Cabin / Town / 90026)" value={home.label} onChange={(e) => setHome(h => ({ ...h, label: e.target.value }))} />
          <input className="input" placeholder="Lat" value={home.lat} onChange={(e) => setHome(h => ({ ...h, lat: e.target.value }))} />
          <input className="input" placeholder="Lon" value={home.lon} onChange={(e) => setHome(h => ({ ...h, lon: e.target.value }))} />
          <button className="btn" onClick={async () => {
            const lat = Number(home.lat);
            const lon = Number(home.lon);
            if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
            const label = (home.label || 'Home').trim() || 'Home';
            await window.wsg.settings.set({ key: 'homeLocation', value: { label, lat, lon } });
            await window.wsg.maps.markersSetHome({ name: label, note: 'Default map center', lat, lon });
            alert('Home location saved.');
          }}>Save</button>
          <button className="btn ghost" onClick={async () => {
            await window.wsg.settings.set({ key: 'homeLocation', value: null });
            // Best-effort remove home marker(s)
            const ms = await window.wsg.maps.markersList();
            for (const m of ms || []) {
              if (String(m.type || '').toLowerCase() === 'home') await window.wsg.maps.markersRemove(m.id);
            }
            setHome({ label: 'Home', lat: '', lon: '' });
            alert('Home location cleared.');
          }}>Clear</button>
        </div>
      </div>

      <div className="cardWide">
        <div className="kicker">CONTENT VERSIONS</div>
        <div className="tiny" style={{ marginTop: 6 }}>Tracks bundled/imported content updates. User data is preserved separately.</div>
        <div className="stack" style={{ marginTop: 12 }}>
          {contentVersions.map(v => (
            <div key={v.id} className="row">
              <div>
                <div className="cardTitle" style={{ fontSize: 14 }}>{v.version}</div>
                <div className="tiny">{v.source} • {String(v.createdAt).slice(0, 19).replace('T', ' ')}</div>
              </div>
            </div>
          ))}
          {contentVersions.length === 0 ? <div className="tiny">No content versions recorded yet.</div> : null}
        </div>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Library />} />
        <Route path="/quick" element={<QuickIndex />} />
        <Route path="/panic" element={<PanicHub />} />
        <Route path="/library/:slug" element={<ArticleView />} />
        <Route path="/pdfs" element={<PdfVault />} />
        <Route path="/pdfs/:slug" element={<PdfViewer />} />
        <Route path="/flashcards" element={<Flashcards />} />
        <Route path="/diagrams" element={<Diagrams />} />
        <Route path="/diagrams/:slug" element={<DiagramViewer />} />
        <Route path="/maps" element={<Maps />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/illness" element={<IllnessTracker />} />
        <Route path="/illness/:slug" element={<IllnessCaseDetail />} />
        <Route path="/water" element={<WaterOps />} />
        <Route path="/fuel" element={<Fuel />} />
        <Route path="/par" element={<Minimums />} />
        <Route path="/pantry" element={<Pantry />} />
        <Route path="/maintenance" element={<Maintenance />} />
        <Route path="/radio" element={<RadioLog />} />
        <Route path="/wifi" element={<WifiLog />} />
        <Route path="/power" element={<Power />} />
        <Route path="/paths" element={<Paths />} />
        <Route path="/paths/:slug" element={<PathDetail />} />
        <Route path="/planting" element={<PlantingPlanner />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/checklists" element={<Checklists />} />
        <Route path="/notes" element={<Notes />} />
        <Route path="/forage" element={<Forage />} />
        <Route path="/livestock" element={<Livestock />} />
        <Route path="/packs" element={<Packs />} />
        <Route path="/scavenging" element={<Scavenging />} />
        <Route path="/cooking" element={<Cooking />} />
        <Route path="/tools" element={<Tools />} />
        <Route path="/parts" element={<RepairParts />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Shell>
  );
}
