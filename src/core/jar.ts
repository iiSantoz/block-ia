/** lê as texturas do .jar do próprio jogador, sem enviar nada para fora do navegador */
const WANT = /^assets\/minecraft\/textures\/(?:block\/([a-z0-9_]+)|entity\/chest\/(normal|ender)|entity\/decorated_pot\/(decorated_pot_side)|item\/(iron_axe|iron_shovel|iron_hoe))\.png$/;
export async function readJar(file: Blob): Promise<Map<string, Blob>> {
  const tailAt = Math.max(0, file.size - 66000), tail = new DataView(await file.slice(tailAt).arrayBuffer());
  let e = tail.byteLength - 22; while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Esse arquivo não é um .jar do Minecraft.');
  const size = tail.getUint32(e + 12, true), at = tail.getUint32(e + 16, true);
  const dir = new DataView(await file.slice(at, at + size).arrayBuffer()), dec = new TextDecoder(), out = new Map<string, Blob>(), jobs: Promise<void>[] = [];
  for (let p = 0; p + 46 <= dir.byteLength && dir.getUint32(p, true) === 0x02014b50;) {
    const method = dir.getUint16(p + 10, true), csize = dir.getUint32(p + 20, true), usize = dir.getUint32(p + 24, true), nlen = dir.getUint16(p + 28, true), skip = dir.getUint16(p + 30, true) + dir.getUint16(p + 32, true), off = dir.getUint32(p + 42, true);
    const m = WANT.exec(dec.decode(new Uint8Array(dir.buffer, p + 46, nlen)));
    if (m && usize < 300_000 && (method === 0 || method === 8)) jobs.push((async () => {
      const h = new DataView(await file.slice(off, off + 30).arrayBuffer()), start = off + 30 + h.getUint16(26, true) + h.getUint16(28, true), part = file.slice(start, start + csize);
      const data = method === 0 ? await part.arrayBuffer() : await new Response(part.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
      out.set(m[1] ?? (m[2] ? { normal: 'entity_chest', ender: 'entity_ender' }[m[2]]! : m[3] ? 'entity_pot' : `item_${m[4]}`), new Blob([data], { type: 'image/png' }));
    })());
    p += 46 + nlen + skip;
  }
  await Promise.all(jobs);
  if (out.size < 100) throw new Error('Não achei as texturas nesse arquivo. Escolha o .jar da versão do jogo, como 1.21.11.jar.');
  return out;
}
