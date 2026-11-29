import { getDatabaseClient } from '../../../libs/prisma.js';
import { sendAvatar } from '../users/avatar-routes.js';
import { ForbiddenError } from '../../../use-cases/errors/forbidden-error.js';
import { Router } from 'express';
import { z } from 'zod';
import {
  requireSession,
  requireSameOriginWrite,
} from '../../middlewares/auth.js';
import { idSchema, paginationSchema } from '../users/schemas.js';
import { jobAreas, jobContracts, workRegimes } from '../../../domain/job.js';
import { makeSearchPublicJobsUseCase } from '../../../use-cases/factories/make-search-public-jobs.js';
import { makeGetPublicJobUseCase } from '../../../use-cases/factories/make-get-public-job.js';
import { makeSubmitJobApplicationUseCase } from '../../../use-cases/factories/make-submit-job-application.js';

const searchSchema = paginationSchema.extend({
  keyword: z.string().trim().max(100).optional(),
  city: z.string().trim().max(100).optional(),
  area: z.enum(jobAreas).optional(),
  contract: z.enum(jobContracts).optional(),
  regime: z.enum(workRegimes).optional(),
});

export const publicJobsRoutes = Router();
publicJobsRoutes.use(requireSession);
publicJobsRoutes.get('/', async (request, response) => {
  const { page, pageSize, ...filters } = searchSchema.parse(request.query);
  response.json(
    await makeSearchPublicJobsUseCase().execute(request.auth!, filters, {
      page,
      pageSize,
    }),
  );
});

publicJobsRoutes.get('/:id/company-logo', async (request, response) => {
  if (request.auth?.role !== 'YOUTH') throw new ForbiddenError();
  const { id } = idSchema.parse(request.params);
  const job = await getDatabaseClient().job.findUnique({
    where: { id },
    select: {
      company: {
        select: {
          user: {
            select: { avatar: { select: { mediaType: true, content: true } } },
          },
        },
      },
    },
  });
  sendAvatar(response, job?.company.user.avatar);
});

publicJobsRoutes.get('/:id', async (request, response) => {
  const { id } = idSchema.parse(request.params);
  response.json(await makeGetPublicJobUseCase().execute(request.auth!, id));
});

publicJobsRoutes.post(
  '/:id/applications',
  requireSameOriginWrite,
  async (request, response) => {
    const { id } = idSchema.parse(request.params);
    z.strictObject({}).parse(request.body ?? {});
    response
      .status(201)
      .json(await makeSubmitJobApplicationUseCase().execute(request.auth!, id));
  },
);
