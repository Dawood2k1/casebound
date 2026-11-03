/**
 * Module: scripts/cloud-test.cjs
 *
 * Exercises the Supabase gateway with a deterministic in-memory client.
 * The suite proves request shapes, idempotency and failure propagation without a live network.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');

function loadPureModule(path) {
  const exports = {};
  const source = fs.readFileSync(path, 'utf8');
  const names = Array.from(
    source.matchAll(
      /\bexport\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/g,
    ),
    (match) => match[1],
  );
  const executable = source.replace(
    /\bexport\s+(?=(?:async\s+)?(?:function|const|let|class)\b)/g,
    '',
  );
  new Function(
    'exports',
    `${executable}\nObject.assign(exports, { ${names.join(', ')} });`,
  )(exports);
  return exports;
}

function loadGateway(normalizeVerdictStatistics) {
  const exports = {};
  const source = fs
    .readFileSync('src/cloud/cloudGateway.js', 'utf8')
    .replace(/import \{ normalizeVerdictStatistics \} from '.\/cloudModel';\n/, '')
    .replace(/\bexport\s+(?=function\b)/g, '');
  new Function(
    'exports',
    'normalizeVerdictStatistics',
    `${source}\nObject.assign(exports, { createCloudGateway });`,
  )(exports, normalizeVerdictStatistics);
  return exports;
}

(async () => {
  const model = loadPureModule('src/cloud/cloudModel.js');
  const { createCloudGateway } = loadGateway(
    model.normalizeVerdictStatistics,
  );
  const calls = [];

  // The fluent mock records each operation in order, mirroring the subset of the
  // Supabase client used by the gateway without requiring credentials or a network.
  const client = {
    from(table) {
      const builder = {
        select(columns) {
          calls.push(['select', table, columns]);
          return builder;
        },
        eq(column, value) {
          calls.push(['eq', table, column, value]);
          return builder;
        },
        async maybeSingle() {
          return {
            data: {
              snapshot: { caseId: 'first-objection', seed: 42 },
              client_updated_at: '2026-08-09T12:00:00.000Z',
            },
            error: null,
          };
        },
        async upsert(value, options) {
          calls.push(['upsert', table, value, options]);
          return { error: null };
        },
        async insert(value) {
          calls.push(['insert', table, value]);
          return { error: { code: '23505' } };
        },
      };
      return builder;
    },
    async rpc(name, parameters) {
      calls.push(['rpc', name, parameters]);
      return {
        data: [{ total: 5, acquittal: 3, mistrial: 1, conviction: 1 }],
        error: null,
      };
    },
  };

  const gateway = createCloudGateway(client);
  const restored = await gateway.restoreProgress({
    userId: 'user-1',
    caseId: 'first-objection',
    saveKey: '@casebound/test',
  });
  assert.deepEqual(restored, { caseId: 'first-objection', seed: 42 });

  await gateway.syncProgress({
    userId: 'user-1',
    item: {
      caseId: 'first-objection',
      saveKey: '@casebound/test',
      snapshot: restored,
      clientUpdatedAt: '2026-08-09T12:00:00.000Z',
    },
  });
  assert.ok(
    calls.some(
      (call) =>
        call[0] === 'upsert' &&
        call[1] === 'casebound_progress' &&
        call[3].onConflict === 'user_id,case_id,save_key',
    ),
  );

  await gateway.submitVerdict({
    userId: 'user-1',
    event: {
      eventId: '5594a7f9-7d4a-4f9c-b76d-60c362fd9302',
      caseId: 'first-objection',
      outcomeCategory: 'acquittal',
      completedAt: '2026-08-09T12:00:00.000Z',
    },
  });
  assert.ok(
    calls.some(
      (call) =>
        call[0] === 'insert' && call[1] === 'casebound_verdict_events',
    ),
    'a duplicate event response should be treated as an idempotent success',
  );

  const statistics = await gateway.getVerdictStatistics('first-objection');
  assert.deepEqual(statistics.percentages, {
    acquittal: 60,
    mistrial: 20,
    conviction: 20,
  });
  assert.ok(
    calls.some(
      (call) =>
        call[0] === 'rpc' &&
        call[1] === 'casebound_verdict_statistics' &&
        call[2].requested_case_id === 'first-objection',
    ),
  );

  const failingGateway = createCloudGateway({
    from() {
      return {
        async insert() {
          return { error: { code: '42501', message: 'RLS rejected write' } };
        },
      };
    },
  });
  await assert.rejects(
    () =>
      failingGateway.submitVerdict({
        userId: 'user-2',
        event: {
          eventId: '2c792708-6876-46b4-bf19-df3030965486',
          caseId: 'last-encore',
          outcomeCategory: 'conviction',
          completedAt: '2026-08-09T12:00:00.000Z',
        },
      }),
    (error) =>
      error.code === '42501' && error.message === 'RLS rejected write',
    'authorization failures must remain queued rather than being discarded',
  );

  console.log(
    'Cloud gateway tests passed: private progress, idempotent verdicts and aggregate-only statistics use the expected API contract.',
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
