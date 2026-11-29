import request from 'supertest';
import { expect, test } from 'vitest';
import { createApp } from '../../src/app.js';
import { getDatabaseClient } from '../../src/libs/prisma.js';
import { account, session } from '../../src/utils/test/session-fixture.js';

const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jPioAAAAASUVORK5CYII=',
  'base64',
);

test('owners can upload and remove avatars and only company logos appear on public jobs', async () => {
  const app = createApp();
  const candidate = await account('YOUTH');
  const company = await account('COMPANY');
  const youth = await session(app, candidate);
  const owner = await session(app, company);
  const admin = await session(app, await account('ADMIN'));
  const path = '/profile/avatar';
  const write = { 'X-Requested-With': 'Conecta', 'Content-Type': 'image/png' };
  expect((await request(app).get(path)).status).toBe(401);
  expect((await admin.put(path).set(write).send(png)).status).toBe(403);
  expect(
    (await youth.put(path).set('Content-Type', 'image/png').send(png)).status,
  ).toBe(403);
  expect(
    (await youth.put(path).set(write).send(Buffer.from('fake'))).status,
  ).toBe(400);
  expect(
    (await youth.put(path).set(write).send(Buffer.alloc(2_000_001))).status,
  ).toBe(413);
  expect((await youth.put(path).set(write).send(png)).status).toBe(204);
  expect((await youth.get(path)).body).toEqual(png);
  expect((await owner.get(path)).status).toBe(404);
  expect((await owner.put(path).set(write).send(png)).status).toBe(204);

  const job = await getDatabaseClient().job.create({
    data: {
      companyId: company.companyProfile!.id,
      title: 'Aprendiz',
      description: 'Atendimento',
      requirements: 'Comunicação',
      city: 'Itajaí',
      state: 'SC',
      area: 'SALES',
      contract: 'APPRENTICESHIP',
      regime: 'ONSITE',
      deadline: new Date('2099-12-31'),
    },
  });
  const list = await youth.get('/jobs');
  expect(list.body.items).toMatchObject([{ id: job.id, hasCompanyLogo: true }]);
  const logo = await youth.get(`/jobs/${job.id}/company-logo`);
  expect(logo.headers['content-type']).toBe('image/png');
  expect(logo.body).toEqual(png);
  expect(
    (await owner.delete(path).set('X-Requested-With', 'Conecta')).status,
  ).toBe(204);
  expect((await youth.get(`/jobs/${job.id}/company-logo`)).status).toBe(404);
  expect((await youth.get(path)).status).toBe(200);
});
