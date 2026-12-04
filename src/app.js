const { Registry, Counter, collectDefaultMetrics } = require('prom-client');

function createApp() {
  const registry = new Registry();
  collectDefaultMetrics({ register: registry });

  const requests = new Counter({
    name: 'http_requests_total',
    help: 'Total number of completed HTTP responses',
    labelNames: ['route', 'status_code'],
    registers: [registry],
  });

  const routes = new Map([
    ['/', {
      type: 'text/plain; charset=utf-8',
      body: () => 'DevOps Final Project',
    }],
    ['/health', {
      type: 'application/json; charset=utf-8',
      body: () => JSON.stringify({ status: 'ok' }),
    }],
    ['/metrics', { type: registry.contentType, body: () => registry.metrics() }],
  ]);

  return async function app(request, response) {
    const { pathname } = new URL(request.url, 'http://localhost');
    const route = request.method === 'GET' ? routes.get(pathname) : undefined;

    response.once('finish', () => {
      requests.inc({
        route: route ? pathname : 'unmatched',
        status_code: response.statusCode,
      });
    });

    if (!route) {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('Not Found');
      return;
    }

    try {
      const body = await route.body();
      response.writeHead(200, { 'content-type': route.type });
      response.end(body);
    } catch (error) {
      console.error('Failed to produce HTTP response:', error);
      response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('Internal Server Error');
    }
  };
}

module.exports = createApp;
