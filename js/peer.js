// Stand-alone build only: gives net.js the same small interface as the Claude room, over a direct WebRTC link (PeerJS broker).
// The room code is the host's broker id, so no account is needed.
const PRE = 'beastvolley-tw-';
export async function peerRoom(opts) {
  const Peer = window.Peer; if (!Peer) throw new Error('peerjs missing'); const me = { peer:'me', sameTab:true, isMe:true, kind:'viewer', presence:{} }; let other = null, conn = null, peer = null, fn = [], dirty = false, rx = 0, hb = 0; const cfg = opts ?? {};
  const fire = () => fn.forEach(f => f({ peers:api.peers() })); const mk = id => new Promise((ok, no) => { peer?.destroy(); peer = id ? new Peer(id, cfg) : new Peer(cfg); peer.on('open', () => ok(peer)); peer.on('error', e => no(e)); });
  const bind = c => { conn = c; c.on('data', d => { rx = Date.now(); if (!d || typeof d !== 'object') return; other = { peer:'op', sameTab:false, isMe:false, kind:'viewer', presence:d }; fire(); }); c.on('open', () => { dirty = true; }); c.on('close', () => { other = null; conn = null; fire(); }); };
  setInterval(() => { const n = Date.now(); if (other && n - rx > 4500) { other = null; fire(); } if (n - hb > 900) { hb = n; dirty = true; } if (dirty && conn?.open) { dirty = false; try { conn.send(me.presence); } catch {} } }, 33);
  const api = { direct:true, connected:() => true, peers:() => other ? [me, other] : [me], onPeers(f) { fn.push(f); queueMicrotask(fire); return () => {}; }, async presence(p) { me.presence = { ...me.presence, ...p }; dirty = true; },
    async open(code) { await mk(PRE + code); peer.on('connection', c => { if (conn?.open) return c.close(); bind(c); }); }, async dial(code) { await mk(); await new Promise((ok, no) => { const c = peer.connect(PRE + code, { reliable:true, serialization:'json' }); bind(c); c.on('open', ok); peer.on('error', no); setTimeout(() => no(new Error('timeout')), 20000); }); }, wake() { try { if (peer?.disconnected && !peer.destroyed) peer.reconnect(); } catch {} }, shut() { try { peer?.destroy(); } catch {} peer = conn = other = null; } };
  return api;
}
