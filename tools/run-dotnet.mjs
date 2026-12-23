import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const executable = process.platform === 'win32' ? 'dotnet.exe' : 'dotnet';
const candidates = [
  process.env.IQIBLA_DOTNET,
  process.env.DOTNET_ROOT && path.join(process.env.DOTNET_ROOT, executable),
  path.join(process.cwd(), '.dotnet', executable),
  process.platform === 'win32' && 'D:\\IQIBLA-EG\\.dotnet\\dotnet.exe',
  executable,
].filter(Boolean);

const selected = candidates.find((candidate) => {
  if (candidate !== executable && !existsSync(candidate)) return false;
  const result = spawnSync(candidate, ['--version'], { encoding: 'utf8', windowsHide: true });
  return result.status === 0 && Number(result.stdout.trim().split('.')[0]) >= 10;
});

if (!selected) {
  console.error('Install the .NET 10 SDK or set IQIBLA_DOTNET to its dotnet executable.');
  process.exit(1);
}

const env = { ...process.env };
if (path.isAbsolute(selected)) env.DOTNET_ROOT = path.dirname(selected);
if (process.argv[2] === 'run' && !env.ASPNETCORE_URLS) {
  env.ASPNETCORE_URLS = `http://127.0.0.1:${env.IQIBLA_API_PORT || '8103'}`;
}
const child = spawn(selected, process.argv.slice(2), { stdio: 'inherit', env });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('error', (error) => { console.error(error.message); process.exitCode = 1; });
child.on('exit', (code) => { process.exitCode = code ?? 1; });
