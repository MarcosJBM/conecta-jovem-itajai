import type { PrismaJobApplicationsRepository } from '../repositories/prisma/prisma-job-applications-repository.js';
import type {
  JobsRepository,
  JobSearchFilters,
} from '../repositories/jobs-repository.js';
import type { Pagination } from '../domain/types/pagination.js';
import { jobOptions, presentPublicJob } from '../domain/job.js';
import { validatePagination } from './validate-pagination.js';
import { ForbiddenError } from './errors/forbidden-error.js';
import type { AuthUser } from '../domain/types/auth.js';
export class SearchPublicJobsUseCase {
  constructor(
    private jobs: JobsRepository,
    private applications: Pick<
      PrismaJobApplicationsRepository,
      'findAppliedJobIds'
    >,
    private clock = () => new Date(),
  ) {}
  async execute(
    user: AuthUser,
    filters: JobSearchFilters,
    pagination: Pagination,
  ) {
    if (user.role !== 'YOUTH') throw new ForbiddenError();
    validatePagination(pagination);
    const now = this.clock();
    const result = await this.jobs.findPublicMany(filters, pagination, now);
    const applied = new Set(
      await this.applications.findAppliedJobIds(
        user.id,
        result.items.map(({ id }) => id),
      ),
    );
    return {
      items: result.items.map((job) => ({
        ...presentPublicJob(job),
        applied: applied.has(job.id),
      })),
      options: jobOptions,
      total: result.total,
      ...pagination,
      totalPages: Math.ceil(result.total / pagination.pageSize),
    };
  }
}
