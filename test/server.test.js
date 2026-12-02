import test from 'node:test';
import assert from 'node:assert/strict';
import { handleRpcMessage } from '../src/server.js';

test('MCP server responds to initialize and tools/list', async () => {
  const init = await handleRpcMessage({ jsonrpc: '2.0', id: 1, method: 'initialize' });
  assert.equal(init.result.serverInfo.name, 'mcp-seo-audit');

  const list = await handleRpcMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(list.result.tools.length, 3);
});

test('MCP tools/call audit_html returns structured audit JSON', async () => {
  const res = await handleRpcMessage({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'audit_html',
      arguments: {
        html: '<head><title>Axilon</title><meta property="og:title" content="Axilon" /></head>',
      },
    },
  });
  const payload = JSON.parse(res.result.content[0].text);
  assert.equal(payload.ok, false);
  assert.ok(payload.errors.some((e) => e.includes('og:image')));
});
