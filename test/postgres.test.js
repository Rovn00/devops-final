const { Client } = require('pg');

const postgresTest = process.env.PGHOST ? test : test.skip;

postgresTest('PostgreSQL accepts a connection and executes a query', async () => {
  const client = new Client({ connectionTimeoutMillis: 4000 });

  try {
    await client.connect();
    const result = await client.query('SELECT 1 AS value');
    expect(result.rows).toEqual([{ value: 1 }]);
  } finally {
    await client.end();
  }
});
