export const runtime = 'edge';

const SPREADSHEET_ID  = process.env.NEOLEVEL_SPREADSHEET_ID;
// Todos os leads (site, /lp2 e Typebot) vão para a aba de gid 1268216653
// (criada como "2026/2027" em 10/12; renomeada para "1/27" pela equipe).
// 14/12/2026: a aba é achada pelo gid, que não muda quando renomeiam a aba.
const SHEET_GID       = 1268216653;
const SHEET_NAME      = '1/27'; // reserva, só se a leitura do gid falhar
const SHEET_PAGEVIEWS = 'Pageviews';
// 17/12/2026 (pedido de Adaildo): quem o chat recusa por idade fica guardado só nesta aba.
// Não é lead: o Apps Script não lê esta aba, então nada dela vai ao Meta nem ao CRM.
const MENORES_GID     = 903533152;
const MENORES_NAME    = 'Leads menores de idade'; // reserva, só se a leitura do gid falhar

async function resolveSheetName(token, gid, reserva) {
  try {
    const r = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}?fields=sheets.properties(sheetId,title)`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    if (r.ok) {
      const j = await r.json();
      const s = (j.sheets || []).find(x => x.properties?.sheetId === gid);
      if (s) return s.properties.title;
    }
  } catch (_) {}
  return reserva;
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function getCorsHeaders() {
  return CORS_HEADERS;
}

async function getAccessToken(serviceAccountKey) {
  const key = JSON.parse(serviceAccountKey);

  const base64UrlEncode = (obj) => {
    const json = JSON.stringify(obj);
    const base64 = btoa(json);
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  const now = Math.floor(Date.now() / 1000);
  const headerEncoded  = base64UrlEncode({ alg: 'RS256', typ: 'JWT' });
  const payloadEncoded = base64UrlEncode({
    iss:   key.client_email,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud:   'https://oauth2.googleapis.com/token',
    exp:   now + 3600,
    iat:   now,
  });

  const signatureInput = `${headerEncoded}.${payloadEncoded}`;

  const pemContents = key.private_key
    .replace('-----BEGIN PRIVATE KEY-----', '')
    .replace('-----END PRIVATE KEY-----', '')
    .replace(/\s/g, '');

  const binaryKey = Uint8Array.from(atob(pemContents), c => c.charCodeAt(0));
  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8', binaryKey,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false, ['sign']
  );

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5', cryptoKey,
    new TextEncoder().encode(signatureInput)
  );

  const signatureBase64 = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  const jwt = `${signatureInput}.${signatureBase64}`;

  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  const tokenData = await tokenResponse.json();
  if (!tokenResponse.ok) throw new Error(`Token error: ${tokenData.error_description}`);
  return tokenData.access_token;
}

// nome da aba em notação A1, codificado para URL (ex.: '2026/2027')
function a1(nome) {
  return encodeURIComponent("'" + nome.replace(/'/g, "''") + "'");
}

function formatPhone(raw) {
  let d = (raw || '').replace(/\D/g, '');
  if (d.startsWith('55') && d.length >= 12) d = d.slice(2);
  if (d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) d = d.slice(0, 2) + '9' + d.slice(2);
  return '+55' + d;
}


const MESES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

function getLocalDate() {
  const now    = new Date();
  const offset = -3;
  const local  = new Date(now.getTime() + (offset * 60 + now.getTimezoneOffset()) * 60000);
  const pad    = n => String(n).padStart(2, '0');
  return {
    iso: `${local.getFullYear()}-${pad(local.getMonth()+1)}-${pad(local.getDate())}T${pad(local.getHours())}:${pad(local.getMinutes())}:${pad(local.getSeconds())}-03:00`,
    br:  `${pad(local.getDate())}/${pad(local.getMonth()+1)}/${local.getFullYear()} ${pad(local.getHours())}:${pad(local.getMinutes())}`,
    mes: `${MESES[local.getMonth()]}/${local.getFullYear()}`,
  };
}

export async function POST(req) {
  const corsHeaders = getCorsHeaders();

  try {
    const d    = await req.json();
    const utms = d.utms || {};

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim()
            || req.headers.get('x-real-ip')
            || '';

    let geo = { city: '', region_code: '', postal: '' };
    if (ip) {
      try {
        const geoRes = await fetch(`https://ipapi.co/${ip}/json/`, {
          headers: { 'User-Agent': 'neolevel-site/1.0' },
        });
        if (geoRes.ok) {
          const g = await geoRes.json();
          geo = {
            city:        g.city        || '',
            region_code: (g.region_code || '').toLowerCase(),
            postal:      (g.postal      || '').replace(/\D/g, '').substring(0, 8),
          };
        }
      } catch (_) {}
    }

    const ts = getLocalDate();
    let sheetName, fieldMap;
    const menorIdade = d.type === 'menor_idade';

    if (d.type === 'pageview') {
      sheetName = SHEET_PAGEVIEWS;
      fieldMap = {
        'mês':          ts.mes,
        'data':         ts.br,
        'pagina':       d.page_url   || '',
        'referencia':   d.referrer   || '',
        'utm_source':   utms.utm_source   || '',
        'utm_medium':   utms.utm_medium   || '',
        'utm_campaign': utms.utm_campaign || '',
        'utm_term':     utms.utm_term     || '',
        'utm_content':  utms.utm_content  || '',
        'fbclid':       d.fbclid  || '',
        'gclid':        d.gclid   || '',
        'gbraid':       d.gbraid  || '',
        'wbraid':       d.wbraid  || '',
        'ttclid':       d.ttclid  || '',
        'msclkid':      d.msclkid || '',
        'fbp':          d.fbp || '',
        'fbc':          d.fbc || '',
        'idioma':       d.language   || '',
        'resolucao':    d.screen     || '',
        'fuso horario': d.timezone   || '',
        'ip':           ip,
        'navegador':    d.user_agent || '',
        'estado':       geo.region_code,
        'cep':          geo.postal,
        'data iso':     ts.iso,
      };
    } else {
      sheetName = menorIdade ? MENORES_NAME : SHEET_NAME;
      fieldMap = {
        // ── comercial ────────────────────────────
        'mês':          ts.mes,
        'data':         ts.br,
        'nome':         d.name  || '',
        'email':        (d.email || '').toLowerCase().trim(),
        'telefone':     formatPhone(d.phone),
        // na aba de leads quem preenche esta coluna é o Apps Script; na de menores, é aqui
        'whatsapp':     menorIdade ? `https://wa.me/${formatPhone(d.phone).slice(1)}` : '',
        'cidade':       d.cidade || '',
        'idade':        d.idade  || '',
        'estagio':      d.estagio || '',
        'mensagem':     (d.message || '').trim(),
        'status':       '',
        // ── utms ─────────────────────────────────
        'utm_source':   utms.utm_source   || '',
        'utm_medium':   utms.utm_medium   || '',
        'utm_campaign': utms.utm_campaign || '',
        'utm_term':     utms.utm_term     || '',
        'utm_content':  utms.utm_content  || '',
        // ── advanced match ────────────────────────
        'event id':     d.event_id  || '',
        'fbclid':       d.fbclid    || '',
        'gclid':        d.gclid     || '',
        'gbraid':       d.gbraid    || '',
        'wbraid':       d.wbraid    || '',
        'ttclid':       d.ttclid    || '',
        'msclkid':      d.msclkid   || '',
        'fbp':          d.fbp || '',
        'fbc':          d.fbc || '',
        'primeiro nome': d.first_name || '',
        'sobrenome':    d.last_name  || '',
        'pagina':       d.page_url   || '',
        'referencia':   d.referrer   || '',
        'idioma':       d.language   || '',
        'resolucao':    d.screen     || '',
        'fuso horario': d.timezone   || '',
        'ip':           ip,
        'navegador':    d.user_agent || '',
        'estado':       geo.region_code,
        'cep':          geo.postal,
        'data iso':     ts.iso,
      };
    }

    let token;
    try {
      token = await getAccessToken(process.env.GOOGLE_CREDENTIALS);
    } catch (tokenErr) {
      throw new Error(`TOKEN_FAIL: ${tokenErr.message}`);
    }

    if (menorIdade) sheetName = await resolveSheetName(token, MENORES_GID, MENORES_NAME);
    else if (sheetName === SHEET_NAME) sheetName = await resolveSheetName(token, SHEET_GID, SHEET_NAME);

    const headersUrl = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${a1(sheetName)}!1:1`;
    const headersRes = await fetch(headersUrl, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (!headersRes.ok) throw new Error(`HEADERS_FAIL(${headersRes.status})`);

    const headersData = await headersRes.json();
    const headers = (headersData.values?.[0] || []).map(h => h.toLowerCase().trim());

    const row = headers.map(h => fieldMap[h] ?? '');

    // Menores: escreve nas linhas vazias já formatadas (linha inserida herdaria o visual do cabeçalho).
    const insertMode = menorIdade ? 'OVERWRITE' : 'INSERT_ROWS';
    const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${a1(sheetName)}!A:A:append?valueInputOption=RAW&insertDataOption=${insertMode}`;
    const res = await fetch(appendUrl, {
      method:  'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
      body:    JSON.stringify({ values: [row] }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(`SHEETS_FAIL(${res.status}): ${JSON.stringify(err)}`);
    }

    return new Response(JSON.stringify({ success: true }), {
      status:  200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (err) {
    console.error('[leads] internal error:', err);
    return new Response(JSON.stringify({ success: false, error: 'Internal error' }), {
      status:  500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: getCorsHeaders() });
}
