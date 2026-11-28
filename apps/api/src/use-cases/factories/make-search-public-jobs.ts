import { PrismaJobApplicationsRepository } from '../../repositories/prisma/prisma-job-applications-repository.js';
import { PrismaJobsRepository } from '../../repositories/prisma/prisma-jobs-repository.js';
import { SearchPublicJobsUseCase } from '../search-public-jobs.js';
export const makeSearchPublicJobsUseCase = () =>
  new SearchPublicJobsUseCase(
    new PrismaJobsRepository(),
    new PrismaJobApplicationsRepository(),
  );
