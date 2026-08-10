import type { ParsedRequest } from './types';

export const parseRequest = (rawRequest: string): ParsedRequest => {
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

export const createResponse = (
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
