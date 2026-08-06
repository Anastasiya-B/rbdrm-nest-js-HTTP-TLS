import fs from 'node:fs';
import path from 'node:path';
import tls from 'node:tls';

const PORT = 3001;

type ParsedRequest = {
  method: string;
  path: string;
  headers: Record<string, string>;
};

const parseRequest = (rawRequest: string): ParsedRequest => {
  const lines = rawRequest.split('\r\n');

  const requestLine = lines[0] ?? '';
  const [method = '', path = ''] = requestLine.split(' ');

  const headers: Record<string, string> = {};

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];

    if (!line) {
      break;
    }

    const separatorIndex = line.indexOf(':');

    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim().toLowerCase();

    const value = line.slice(separatorIndex + 1).trim();

    headers[key] = value;
  }

  return {
    method,
    path,
    headers,
  };
};

const createResponse = (
  statusCode: number,
  statusText: string,
  body: string,
): string => {
  return [
    `HTTP/1.1 ${statusCode} ${statusText}`,
    'Content-Type: text/plain',
    `Content-Length: ${Buffer.byteLength(body)}`,
    'Connection: keep-alive',
    '',
    body,
  ].join('\r\n');
};
// magic
const server = tls.createServer(
  {
    key: fs.readFileSync(path.join(process.cwd(), 'cert', 'key.pem')),
    cert: fs.readFileSync(path.join(process.cwd(), 'cert', 'cert.pem')),
  },
  socket => {
    let buffer = '';

    socket.on('data', chunk => {
      buffer += chunk.toString('utf8');

      const headersEndIndex = buffer.indexOf('\r\n\r\n');

      if (headersEndIndex === -1) {
        return;
      }

      const rawRequest = buffer.slice(0, headersEndIndex);

      buffer = buffer.slice(headersEndIndex + 4);

      const request = parseRequest(rawRequest);

      // console.log(`${request.method} ${request.path}`);

      if (request.method === 'GET' && request.path === '/') {
        socket.write(
          createResponse(200, 'OK', 'Hello from raw HTTPS server\n'),
        );

        return;
      }

      if (request.method === 'GET' && request.path === '/headers') {
        const body = Object.entries(request.headers)
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n');

        socket.write(createResponse(200, 'OK', `${body}\n`));

        return;
      }

      socket.write(createResponse(404, 'Not Found', 'Not Found\n'));
    });

    socket.on('error', error => {
      console.error('Socket error:', error.message);
    });
  },
);

server.listen(PORT, () => {
  console.log(`Server is running on https://localhost:${PORT}`);
});
