import net from 'node:net';

const requested = process.argv.slice(2).map(Number);
if (requested.length === 0 || requested.some(port => !Number.isInteger(port) || port < 1 || port > 65535)) {
  console.error('Usage: node scripts/check-ports.mjs <port> [port...]');
  process.exit(2);
}

async function check(port) {
  const server = net.createServer();
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, '127.0.0.1', resolve);
    });
  } catch (error) {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use on 127.0.0.1. Another server may already be running.`);
      console.error(`Inspect its PID: Get-NetTCPConnection -State Listen -LocalPort ${port} | Select-Object LocalPort,OwningProcess`);
      console.error('Stop only a confirmed EllipticSecure process, then start one development command.');
    } else {
      console.error(`Cannot use 127.0.0.1:${port}: ${error.message}`);
    }
    return false;
  } finally {
    if (server.listening) await new Promise(resolve => server.close(resolve));
  }
  return true;
}

for (const port of requested) {
  if (!(await check(port))) process.exitCode = 1;
}
