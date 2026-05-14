// The script that runs on facebook.com/groups/joins (or any FB groups page).
// It auto-scrolls to load all lazy-rendered group cards, then scans every
// anchor pointing to /groups/<slug>, dedupes by URL, picks the most
// name-like text (skipping UI strings like "View group"), and outputs the
// list in a popup so the user can copy it into Auto Share.

const BOOKMARKLET_SOURCE = `(async()=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  let prev=0;
  for(let i=0;i<80;i++){
    window.scrollTo(0,document.body.scrollHeight);
    await sleep(700);
    const h=document.body.scrollHeight;
    if(h===prev) break;
    prev=h;
  }
  const skipSlugs=new Set(['joins','discover','feed','search','create','category','your-groups','browse','popular','games','suggestions']);
  const skipTexts=new Set(['View group','View','Join','Joined','See all','Suggested','See more','Leave group','Invite','Share']);
  const seen=new Map();
  document.querySelectorAll('a[href*="/groups/"]').forEach(a=>{
    const m=a.href.match(/\\/groups\\/([^\\/?#]+)/);
    if(!m) return;
    const slug=decodeURIComponent(m[1]);
    if(skipSlugs.has(slug)) return;
    const text=(a.innerText||'').trim().replace(/\\s+/g,' ');
    const url='https://www.facebook.com/groups/'+slug+'/';
    if(!seen.has(url)) seen.set(url,[]);
    if(text) seen.get(url).push(text);
  });
  const groups=[...seen.entries()].map(([url,texts])=>{
    const cand=texts.filter(t=>!skipTexts.has(t)&&!/^Last active/i.test(t)&&!/^You last/i.test(t)&&!/^\\d+ (members|posts)/i.test(t)&&t.length>1&&t.length<200);
    const name=cand.sort((a,b)=>b.length-a.length)[0]||texts.find(t=>t)||'Unnamed group';
    return {name,url};
  });
  const json=JSON.stringify(groups,null,2);
  const w=window.open('','_blank','width=720,height=540');
  if(w&&w.document){
    w.document.title='Auto Share export';
    const safe=json.replace(/&/g,'&amp;').replace(/</g,'&lt;');
    w.document.body.innerHTML='<div style="font-family:system-ui,sans-serif;padding:20px;background:#f8fafc;height:100vh;box-sizing:border-box;display:flex;flex-direction:column">'
      +'<h2 style="margin:0 0 4px;color:#0f172a">Found '+groups.length+' groups</h2>'
      +'<p style="color:#64748b;margin:0 0 12px;font-size:13px">Click Copy, then paste sa Auto Share Import dialog.</p>'
      +'<button id="cp" style="padding:8px 14px;background:#4f46e5;color:#fff;border:0;border-radius:8px;cursor:pointer;font-weight:600;align-self:flex-start;margin-bottom:8px">Copy to clipboard</button>'
      +'<textarea id="ta" style="flex:1;font-family:monospace;font-size:12px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;resize:none">'+safe+'</textarea>'
      +'</div>';
    w.document.getElementById('cp').onclick=()=>{
      const ta=w.document.getElementById('ta');
      ta.select();
      w.navigator.clipboard.writeText(json).then(()=>{
        w.document.getElementById('cp').innerText='Copied!';
      }).catch(()=>{w.document.execCommand('copy')});
    };
  } else {
    try{await navigator.clipboard.writeText(json);alert('Copied '+groups.length+' groups to clipboard.')}
    catch(e){console.log(json);alert('Found '+groups.length+' groups. Check console (F12) for JSON.')}
  }
})();`

export const BOOKMARKLET_URL = 'javascript:' + BOOKMARKLET_SOURCE.replace(/\s+/g, ' ').trim()

// Pretty-printed version meant to be pasted into the browser DevTools Console.
// Auto-copies the resulting JSON to clipboard via the page's own
// navigator.clipboard (which works because the user already interacted with
// the page when opening DevTools).
export const CONSOLE_SCRIPT = `(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  console.log('%c[Auto Share] Scrolling to load all groups...', 'color:#4f46e5;font-weight:bold');
  let prev = 0;
  for (let i = 0; i < 80; i++) {
    window.scrollTo(0, document.body.scrollHeight);
    await sleep(700);
    const h = document.body.scrollHeight;
    if (h === prev) break;
    prev = h;
  }
  const skipSlugs = new Set(['joins','discover','feed','search','create','category','your-groups','browse','popular','games','suggestions']);
  const skipTexts = new Set(['View group','View','Join','Joined','See all','Suggested','See more','Leave group','Invite','Share']);
  const seen = new Map();
  document.querySelectorAll('a[href*="/groups/"]').forEach(a => {
    const m = a.href.match(/\\/groups\\/([^\\/?#]+)/);
    if (!m) return;
    const slug = decodeURIComponent(m[1]);
    if (skipSlugs.has(slug)) return;
    const text = (a.innerText || '').trim().replace(/\\s+/g, ' ');
    const url = 'https://www.facebook.com/groups/' + slug + '/';
    if (!seen.has(url)) seen.set(url, []);
    if (text) seen.get(url).push(text);
  });
  const groups = [...seen.entries()].map(([url, texts]) => {
    const cand = texts.filter(t =>
      !skipTexts.has(t) &&
      !/^Last active/i.test(t) &&
      !/^You last/i.test(t) &&
      !/^\\d+ (members|posts)/i.test(t) &&
      t.length > 1 && t.length < 200
    );
    const name = cand.sort((a, b) => b.length - a.length)[0] || texts.find(t => t) || 'Unnamed group';
    return { name, url };
  });
  const json = JSON.stringify(groups, null, 2);
  console.log('%c[Auto Share] Found ' + groups.length + ' groups', 'color:#059669;font-weight:bold;font-size:14px');
  try {
    await navigator.clipboard.writeText(json);
    console.log('%c✓ Copied to clipboard. Switch back to Auto Share and paste.', 'color:#059669');
  } catch (e) {
    console.warn('Clipboard write failed — copy the JSON below manually:');
    console.log(json);
  }
  return groups;
})();`
