import { Router } from 'express';
import { z } from 'zod';
import {
  requireSession,
  requireSameOriginWrite,
} from '../../middlewares/auth.js';
import { PrismaJobApplicationsRepository } from '../../../repositories/prisma/prisma-job-applications-repository.js';
import { FetchYouthApplicationsUseCase } from '../../../use-cases/fetch-youth-applications.js';
import { paginationSchema } from '../users/schemas.js';

import { ForbiddenError } from '../../../use-cases/errors/forbidden-error.js';
import { validatePagination } from '../../../use-cases/validate-pagination.js';

export const youthApplicationsRoutes = Router();
youthApplicationsRoutes.use(requireSession);
youthApplicationsRoutes.get('/', async (request, response) => {
  const useCase = new FetchYouthApplicationsUseCase(
    new PrismaJobApplicationsRepository(),
  );
  response.json(
    await useCase.execute(request.auth!, paginationSchema.parse(request.query)),
  );
});

youthApplicationsRoutes.get('/notifications', async (request, response) => {
  const user = request.auth!;
  if (user.role !== 'YOUTH') throw new ForbiddenError();
  const pagination = paginationSchema.parse(request.query);
  validatePagination(pagination);
  response.json(
    await new PrismaJobApplicationsRepository().findNotifications(
      user.id,
      pagination,
    ),
  );
});

youthApplicationsRoutes.patch(
  '/notifications',
  requireSameOriginWrite,
  async (request, response) => {
    const user = request.auth!;
    if (user.role !== 'YOUTH') throw new ForbiddenError();
    const { id } = z
      .strictObject({ id: z.uuid().optional() })
      .parse(request.body);
    await new PrismaJobApplicationsRepository().markNotificationsRead(
      user.id,
      id,
    );
    response.sendStatus(204);
  },
);
