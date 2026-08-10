import fs from 'node:fs';
import path from 'node:path';
import tls from 'node:tls';

import { createResponse, parseRequest } from './http-utils';

const PORT = 3001;

const server = tls.createServer(
  {
    key: fs.readFileSync(path.join(process.cwd(), 'cert', 'key.pem')),
    cert: fs.readFileSync(path.join(process.cwd(), 'cert', 'cert.pem')),
  },
  socket => {
    let buffer = '';

    socket.on('data', chunk => {
      buffer += chunk.toString('utf8');

      while (true) {
        const headersEndIndex = buffer.indexOf('\r\n\r\n');

        if (headersEndIndex === -1) {
          break;
        }

        const rawRequest = buffer.slice(0, headersEndIndex);

        buffer = buffer.slice(headersEndIndex + 4);

        const request = parseRequest(rawRequest);

        console.log(`${request.method} ${request.path}`);

        if (request.method === 'GET' && request.path === '/') {
          socket.write(
            createResponse(200, 'OK', 'Hello from raw HTTPS server\n'),
          );

          continue;
        }

        if (request.method === 'GET' && request.path === '/headers') {
          const body = Object.entries(request.headers)
            .map(([key, value]) => `${key}: ${value}`)
            .join('\n');

          socket.write(createResponse(200, 'OK', `${body}\n`));

          continue;
        }

        socket.write(createResponse(404, 'Not Found', 'Not Found\n'));
      }
    });

    socket.on('error', error => {
      console.error('Socket error:', error.message);
    });
  },
);

server.listen(PORT, () => {
  console.log(`Server is running on https://localhost:${PORT}`);
});
