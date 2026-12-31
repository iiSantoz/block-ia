import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** acha o .jar da versão mais nova instalada; MINECRAFT_JAR escolhe outro */
function findJar(): string | null {
  if (process.env.MINECRAFT_JAR) return existsSync(process.env.MINECRAFT_JAR) ? process.env.MINECRAFT_JAR : null;
  const base = process.platform === 'win32' ? join(process.env.APPDATA ?? '', '.minecraft') : process.platform === 'darwin' ? join(homedir(), 'Library/Application Support/minecraft') : join(homedir(), '.minecraft');
  const dir = join(base, 'versions'); if (!existsSync(dir)) return null;
  return readdirSync(dir).filter(v => /^\d+(\.\d+)+$/.test(v)).map(v => join(dir, v, `${v}.jar`)).filter(existsSync).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0] ?? null;
}
/** só com `npm run dev`: entrega o .jar do próprio computador para a página local. Não entra no site publicado. */
const localTextures: Plugin = {
  name: 'texturas-do-jogo', apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__minecraft.jar', (req, res) => {
      const jar = findJar(); if (!jar) { res.statusCode = 404; res.end(); return; }
      res.setHeader('content-type', 'application/java-archive'); res.setHeader('content-length', statSync(jar).size); res.setHeader('x-versao', `${basename(jar)}-${Math.round(statSync(jar).mtimeMs)}-2`);
      if (req.method === 'HEAD') res.end(); else createReadStream(jar).pipe(res);
    });
  },
};
export default defineConfig({ plugins: [react(), localTextures], build: { chunkSizeWarningLimit: 1200 } });
