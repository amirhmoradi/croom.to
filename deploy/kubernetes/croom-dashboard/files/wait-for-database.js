// Wait until the database's port answers, five minutes at most. The backend
// stops when it cannot reach the database at start (models/index.ts), so
// without this a first install restarts it until PostgreSQL is up.
const net = require('net');

const host = process.env.DB_HOST;
const port = Number(process.env.DB_PORT);
const end = Date.now() + 5 * 60 * 1000;

function attempt() {
  const socket = net.connect({ host, port });
  let done = false;
  const again = () => {
    if (done) return;
    done = true;
    socket.destroy();
    if (Date.now() > end) {
      console.error(`The database at ${host}:${port} did not answer within five minutes`);
      process.exit(1);
    }
    setTimeout(attempt, 2000);
  };
  socket.setTimeout(3000);
  socket.once('connect', () => {
    done = true;
    socket.destroy();
    console.log(`The database at ${host}:${port} answers`);
    process.exit(0);
  });
  socket.once('error', again);
  socket.once('timeout', again);
}

attempt();
