# HTTP/TLS Homework

Simple HTTP/1.1 server created with Node.js `net` and `tls`.

## Install

```bash
npm install
```

## Run HTTP server

```bash
npm run dev:http
```

Server:

```text
http://localhost:3000
```

Test:

```bash
curl -v http://localhost:3000/
```

Headers route:

```bash
curl -v http://localhost:3000/headers -H "X-Demo: abc"
```

Unknown routes return `404 Not Found`.

## Generate certificate

```bash
mkdir -p cert
```

```bash
openssl req -x509 \
  -newkey rsa:2048 \
  -nodes \
  -keyout cert/key.pem \
  -out cert/cert.pem \
  -days 365 \
  -subj "/CN=localhost"
```

## Run HTTPS server

```bash
npm run dev:https
```

Server:

```text
https://localhost:3001
```

Test:

```bash
curl -vk https://localhost:3001/
```

## Check TLS certificate

```bash
openssl s_client -connect localhost:3001 -servername localhost
```

Output:

```text
Verify return code: 18 (self-signed certificate)
```

Code `18` means that the certificate is self-signed and is not trusted by a known Certificate Authority.

## Build

```bash
npm run build
```
