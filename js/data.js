/* ROVEX data layer: a small document-store API (doc / collection / where / onSnapshot / add / set / update / delete)
   on top of Supabase (Postgres table `docs`, Realtime, Storage, Auth). No Claude runtime is used. */
(function () {
  var cfg = window.CB_CONFIG || {};
  var CB = (window.CB = { missing: false, recovery: /type=recovery/.test(location.hash + location.search) });
  if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY || /YOUR-/i.test(cfg.SUPABASE_URL) || !window.supabase) { CB.missing = true; return; }

  var sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  CB.sb = sb; CB.auth = sb.auth;

  var clone = function (x) { return JSON.parse(JSON.stringify(x)); };
  var err = function (e) { return { code: (e && e.code) || 'error', message: (e && e.message) || 'error' }; };
  var newId = function () { return (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()).replace(/-/g, '').slice(0, 20); };
  var parse = function (path) { var i = path.indexOf('/'); return { col: path.slice(0, i), id: path.slice(i + 1) }; };
  var snap = function (id, data) { return { id: id, exists: data !== undefined && data !== null, data: function () { return data == null ? undefined : clone(data); }, metadata: { fromCache: false, hasPendingWrites: false } }; };

  // ---- realtime: one channel on the docs table; each change re-fetches the affected collection ----
  var listeners = new Set(), channel = null;
  function ensureChannel() {
    if (channel) return;
    channel = sb.channel('docs-all').on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, function (p) {
      var col = (p.new && p.new.col) || (p.old && p.old.col);
      listeners.forEach(function (l) { if (!col || l.col === col) l.fn(); });
    }).subscribe();
  }
  // A hidden tab costs nothing: after 60 s in the background the realtime socket is closed and polling stops;
  // coming back reconnects and refreshes once. (A closed tab drops its socket by itself. The login is kept in localStorage.)
  var idleTimer = null;
  document.addEventListener('visibilitychange', function () {
    clearTimeout(idleTimer);
    if (document.hidden) {
      idleTimer = setTimeout(function () { if (channel) { try { sb.removeChannel(channel); } catch (e) {} channel = null; } }, 60000);
    } else if (listeners.size) ensureChannel();
  });
  function notify(col) { listeners.forEach(function (l) { if (l.col === col) l.fn(); }); }   // own writes show up at once, even if realtime is slow
  function listen(col, fn) { var l = { col: col, fn: fn }; listeners.add(l); ensureChannel(); return function () { listeners.delete(l); }; }
  function watch(col, run) {
    var dead = false, timer = null;
    var kick = function () { clearTimeout(timer); timer = setTimeout(function () { if (!dead) run(); }, 120); };
    var un = listen(col, kick);
    var poll = setInterval(function () { if (!document.hidden) kick(); }, 60000);   // safety net if a realtime message is missed; never while hidden
    var onVis = function () { if (!document.hidden) kick(); };
    document.addEventListener('visibilitychange', onVis);
    run();
    return function () { dead = true; un(); clearInterval(poll); clearTimeout(timer); document.removeEventListener('visibilitychange', onVis); };
  }

  async function fetchCol(col) {
    var r = await sb.from('docs').select('id,data').eq('col', col).limit(1000);
    if (r.error) throw r.error;
    return r.data || [];
  }

  function makeQuery(col, filters) {
    var apply = function (rows) { return rows.filter(function (r) { return filters.every(function (f) { return f[1] === '==' ? r.data[f[0]] === f[2] : true; }); }); };
    var q = {
      where: function (f, op, v) { return makeQuery(col, filters.concat([[f, op, v]])); },
      orderBy: function () { return makeQuery(col, filters); },
      limit: function () { return makeQuery(col, filters); },
      get: async function () { var d = apply(await fetchCol(col)).map(function (r) { return snap(r.id, r.data); }); return { docs: d, size: d.length, empty: !d.length }; },
      onSnapshot: function (next, onErr) {
        return watch(col, async function () {
          try { var d = apply(await fetchCol(col)).map(function (r) { return snap(r.id, r.data); }); next({ docs: d, size: d.length, empty: !d.length }); }
          catch (e) { if (onErr) onErr(err(e)); }
        });
      },
      add: async function (data) {
        var id = newId();
        var r = await sb.from('docs').insert({ col: col, id: id, data: data });
        if (r.error) throw err(r.error);
        notify(col);
        return docRef(col + '/' + id);
      },
      doc: function (id) { return docRef(col + '/' + (id || newId())); },
    };
    return q;
  }

  function docRef(path) {
    var p = parse(path);
    return {
      id: p.id, path: path,
      get: async function () {
        var r = await sb.from('docs').select('data').eq('col', p.col).eq('id', p.id).maybeSingle();
        if (r.error) throw err(r.error);
        return snap(p.id, r.data ? r.data.data : undefined);
      },
      set: async function (data) {
        var r = await sb.from('docs').upsert({ col: p.col, id: p.id, data: data }, { onConflict: 'col,id' });
        if (r.error) throw err(r.error);
        notify(p.col);
      },
      update: async function (patch) {
        var r = await sb.rpc('merge_doc', { c: p.col, i: p.id, patch: patch });
        if (r.error) throw err(r.error);
        if (!r.data) throw { code: 'not_found', message: 'document does not exist or is not yours' };
        notify(p.col);
      },
      delete: async function () {
        var r = await sb.from('docs').delete().eq('col', p.col).eq('id', p.id);
        if (r.error) throw err(r.error);
        notify(p.col);
      },
      acquire: async function () { return { acquired: true }; },   // double-booking is enforced by a database trigger
      onSnapshot: function (next, onErr) {
        return watch(p.col, async function () {
          try { var r = await sb.from('docs').select('data').eq('col', p.col).eq('id', p.id).maybeSingle(); if (r.error) throw r.error; next(snap(p.id, r.data ? r.data.data : undefined)); }
          catch (e) { if (onErr) onErr(err(e)); }
        });
      },
    };
  }
  CB.db = { doc: docRef, collection: function (c) { return makeQuery(c, []); } };

  // ---- user ----
  CB.user = {
    id: async function () { var r = await sb.auth.getSession(); return r.data.session ? r.data.session.user.id : null; },
    me: async function () {
      var r = await sb.auth.getSession(); var u = r.data.session && r.data.session.user; if (!u) return null;
      var md = u.user_metadata || {};
      return { name: md.full_name || md.name || (u.email ? u.email.split('@')[0] : ''), username: md.username || '', email: u.email || '', phone: u.phone || '' };
    },
    canEdit: async function () { var r = await sb.rpc('is_admin'); return !r.error && r.data === true; },
    isOwner: async function () { return CB.user.canEdit(); },
  };

  // ---- files: public photos, private documents (certificates, contracts) ----
  CB.assets = {
    upload: async function (blob, priv) {
      var s = await sb.auth.getSession(); if (!s.data.session) throw new Error('not signed in');
      var uid = s.data.session.user.id;
      var ext = ((blob.type || '').split('/')[1] || 'bin').replace('jpeg', 'jpg').replace(/[^a-z0-9]/gi, '').slice(0, 6) || 'bin';
      var path = uid + '/' + newId() + '.' + ext;
      var up = await sb.storage.from(priv ? 'private-docs' : 'photos').upload(path, blob, { contentType: blob.type || 'application/octet-stream' });
      if (up.error) throw up.error;
      return { id: (priv ? 'p:' : '') + path };
    },
  };
  CB.blobUrl = function (id) { return !id || id.indexOf('p:') === 0 ? '' : sb.storage.from('photos').getPublicUrl(id).data.publicUrl; };
  CB.signedUrl = async function (id) {
    var r = await sb.storage.from('private-docs').createSignedUrl(id.replace(/^p:/, ''), 120);
    if (r.error) throw r.error; return r.data.signedUrl;
  };
})();

