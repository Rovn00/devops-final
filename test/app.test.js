const { EventEmitter } = require('node:events');
const createApp = require('../src/app');

async function request(app, path) {
  const response = new EventEmitter();
  response.writeHead = (statusCode, headers) => {
    response.statusCode = statusCode;
    response.headers = headers;
  };
  response.end = (body) => {
    response.body = body;
    response.emit('finish');
  };

  await app({ method: 'GET', url: path }, response);
  return response;
}

test('GET / returns the application name', async () => {
  const response = await request(createApp(), '/');
  expect(response.statusCode).toBe(200);
  expect(response.body).toBe('DevOps Final Project');
});

test('GET /health returns a JSON status', async () => {
  const response = await request(createApp(), '/health');
  expect(response.statusCode).toBe(200);
  expect(response.headers['content-type']).toMatch(/^application\/json/);
  expect(JSON.parse(response.body)).toEqual({ status: 'ok' });
});

test('GET /metrics exposes default and HTTP metrics', async () => {
  const app = createApp();
  await request(app, '/health');
  const response = await request(app, '/metrics');

  expect(response.statusCode).toBe(200);
  expect(response.headers['content-type']).toMatch(/^text\/plain/);
  expect(response.body).toMatch(/^process_resident_memory_bytes /m);
  expect(response.body).toContain('http_requests_total{route="/health",status_code="200"} 1');
});
