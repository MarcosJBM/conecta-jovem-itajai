import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useMatch, useNavigate } from 'react-router';
import { FormProvider, useForm } from 'react-hook-form';
import type { Path } from 'react-hook-form';
import { api, ApiError } from '../api';
import { states } from '../lib/brazilian-data';
import { emptyJob, jobValues } from '../lib/job';
import type { Job, JobOptions, JobValues } from '../lib/job';
import { FormInput } from './form-input';
import { FormTextarea } from './form-textarea';
import { FormSelect } from './form-select';
import { CloseJobAction } from './close-job-action';
import { CompanyApplicants } from './company-applicants';
import { Pagination } from './pagination';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';

type Panel = { mode: 'new' | 'view' | 'edit'; id?: string };
export function JobsDashboard({ expired }: { expired: () => void }) {
  const form = useForm<JobValues>({ defaultValues: emptyJob });
  const {
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = form;
  const [list, setList] = useState<{
    items: Job[];
    total: number;
    totalPages: number;
  }>({ items: [], total: 0, totalPages: 0 });
  const [options, setOptions] = useState<JobOptions | null>(null);
  const [applicantsJob, setApplicantsJob] = useState<Pick<
    Job,
    'id' | 'title'
  > | null>(null);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const editId = useMatch('/minhas-vagas/:jobId/editar')?.params.jobId;
  const viewId = useMatch('/minhas-vagas/:jobId')?.params.jobId;
  const panel = useMemo<Panel | null>(() => {
    if (editId) return { mode: 'edit', id: editId };
    if (viewId) return { mode: 'view', id: viewId };
    return creating ? { mode: 'new' } : null;
  }, [creating, editId, viewId]);
  const onJobPage = Boolean(editId || viewId);
  const [detail, setDetail] = useState<Job | null>(null);
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const lock = useRef(false);
  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      onJobPage
        ? Promise.resolve(null)
        : api(`/companies/me/jobs?page=${page}&pageSize=10`),
      api('/companies/me/jobs/options'),
    ])
      .then(([data, catalog]) => {
        if (active) {
          if (data) setList(data);
          setOptions({ ...catalog.options, today: catalog.today });
        }
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) expired();
        else
          setError('root.server', {
            message:
              error instanceof Error
                ? error.message
                : 'Falha ao carregar vagas.',
          });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, version, expired, setError, onJobPage]);
  useEffect(() => {
    let active = true;
    setDetail(null);
    if (panel?.mode === 'new') reset(emptyJob);
    else if (panel?.id)
      api(`/companies/me/jobs/${panel.id}`)
        .then((data) => {
          if (active) {
            setDetail(data.job);
            reset(jobValues(data.job));
          }
        })
        .catch((error) => {
          if (!active) return;
          if (error instanceof ApiError && error.status === 401) expired();
          else
            setError('root.server', {
              message:
                error instanceof Error
                  ? error.message
                  : 'Falha ao consultar vaga.',
            });
        });
    return () => {
      active = false;
    };
  }, [panel, reset, setError, expired]);
  async function save(values: JobValues) {
    if (lock.current || !panel) return;
    lock.current = true;
    clearErrors();
    setNotice('');
    try {
      await api(
        panel.mode === 'new'
          ? '/companies/me/jobs'
          : `/companies/me/jobs/${panel.id}`,
        panel.mode === 'new' ? 'POST' : 'PUT',
        values,
      );
      setNotice(
        panel.mode === 'new' ? 'Vaga criada e publicada.' : 'Vaga atualizada.',
      );
      setCreating(false);
      if (panel.mode === 'edit')
        void navigate('/minhas-vagas', { replace: true });
      setPage(1);
      setVersion((v) => v + 1);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) expired();
      setError('root.server', {
        message:
          error instanceof Error ? error.message : 'Falha ao salvar vaga.',
      });
      if (error instanceof ApiError)
        for (const [name, message] of Object.entries(error.fields))
          if (name in emptyJob)
            setError(
              name as Path<JobValues>,
              { message },
              { shouldFocus: true },
            );
    } finally {
      lock.current = false;
    }
  }
  const label = (
    items: { value: string; label: string }[] | undefined,
    value: string,
  ) => items?.find((item) => item.value === value)?.label ?? value;
  const availability = {
    OPEN: 'Aberta',
    EXPIRED: 'Prazo encerrado',
    CLOSED: 'Encerrada',
  };
  if (applicantsJob)
    return (
      <CompanyApplicants
        job={applicantsJob}
        expired={expired}
        back={() => setApplicantsJob(null)}
      />
    );

  return (
    <div className="space-y-6">
      {!onJobPage && (
        <>
          <h2 className="text-2xl font-bold">Minhas vagas</h2>
          <Card className="flex-row flex-wrap gap-2 p-5">
            <Button
              disabled={!options || isSubmitting}
              onClick={() => {
                clearErrors();
                setNotice('');
                setCreating(true);
              }}
            >
              Criar vaga
            </Button>
            <Button
              variant="outline"
              disabled={isSubmitting}
              onClick={() => {
                clearErrors();
                setVersion((v) => v + 1);
              }}
            >
              Atualizar vagas
            </Button>
          </Card>
        </>
      )}
      {notice && (
        <Alert role="status">
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      )}
      {errors.root?.server && (
        <Alert role="alert" variant="destructive">
          <AlertDescription>{errors.root.server.message}</AlertDescription>
        </Alert>
      )}
      {!onJobPage &&
        (loading ? (
          <p role="status">Carregando vagas…</p>
        ) : (
          <>
            <p role="status" className="text-sm text-muted-foreground">
              {list.total === 1
                ? '1 vaga encontrada'
                : `${list.total} vagas encontradas`}
            </p>
            {!list.items.length && <p>Nenhuma vaga nesta página.</p>}
            {list.items.map((job) => (
              <Card
                key={job.id}
                className="min-w-0 space-y-2 p-5 wrap-anywhere"
              >
                <h3 className="text-lg font-semibold">{job.title}</h3>
                <p>
                  {job.city} / {job.state} ·{' '}
                  {label(options?.contracts, job.contract)} ·{' '}
                  {label(options?.regimes, job.regime)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {availability[job.availability]} · Prazo até{' '}
                  <time dateTime={job.deadline}>
                    {job.deadline.split('-').reverse().join('/')}
                  </time>
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button asChild variant="outline">
                    <Link
                      to={`/minhas-vagas/${job.id}`}
                      onClick={() => {
                        clearErrors();
                        setCreating(false);
                      }}
                    >
                      Ver detalhes
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    disabled={isSubmitting}
                    aria-label={`Ver candidaturas para ${job.title}`}
                    onClick={() => setApplicantsJob(job)}
                  >
                    Ver candidaturas
                  </Button>
                  {job.availability === 'OPEN' && (
                    <>
                      <Button asChild variant="outline">
                        <Link
                          to={`/minhas-vagas/${job.id}/editar`}
                          onClick={() => {
                            clearErrors();
                            setCreating(false);
                          }}
                        >
                          Editar vaga
                        </Link>
                      </Button>
                      <CloseJobAction
                        id={job.id}
                        expired={expired}
                        completed={() => {
                          clearErrors();
                          setNotice('Vaga encerrada.');
                          setCreating(false);
                          setVersion((v) => v + 1);
                        }}
                      />
                    </>
                  )}
                </div>
              </Card>
            ))}
            {(list.totalPages > 1 || page > 1) && (
              <Pagination
                page={page}
                totalPages={list.totalPages}
                loading={loading}
                change={setPage}
              />
            )}
          </>
        ))}
      {panel && (
        <Card className="gap-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xl font-semibold">
              {panel.mode === 'new'
                ? 'Nova vaga'
                : panel.mode === 'edit'
                  ? 'Editar vaga'
                  : 'Detalhes da vaga'}
            </h3>
            {onJobPage ? (
              <Button asChild variant="outline">
                <Link to="/minhas-vagas" onClick={() => clearErrors()}>
                  Voltar às vagas
                </Link>
              </Button>
            ) : (
              <Button
                variant="outline"
                disabled={isSubmitting}
                onClick={() => setCreating(false)}
              >
                Fechar
              </Button>
            )}
          </div>
          {!options || (panel.mode !== 'new' && !detail) ? (
            !errors.root?.server && <p role="status">Carregando detalhes…</p>
          ) : panel.mode === 'view' && detail ? (
            <div className="space-y-4 break-words">
              <h4 className="font-semibold">{detail.title}</h4>
              <p>
                {availability[detail.availability]} · Prazo:{' '}
                {detail.deadline.split('-').reverse().join('/')}
              </p>
              <p>
                {detail.city} / {detail.state} ·{' '}
                {label(options.areas, detail.area)} ·{' '}
                {label(options.contracts, detail.contract)} ·{' '}
                {label(options.regimes, detail.regime)}
              </p>
              <h4 className="font-semibold">Descrição</h4>
              <p className="whitespace-pre-wrap">{detail.description}</p>
              <h4 className="font-semibold">Requisitos</h4>
              <p className="whitespace-pre-wrap">{detail.requirements}</p>
            </div>
          ) : panel.mode === 'edit' && detail?.availability !== 'OPEN' ? (
            <p>Esta vaga não está aberta para edição. Atualize a lista.</p>
          ) : (
            <FormProvider {...form}>
              <form
                noValidate
                onSubmit={form.handleSubmit(save)}
                aria-busy={isSubmitting}
              >
                <fieldset disabled={isSubmitting} className="min-w-0 space-y-5">
                  <legend className="sr-only">Dados da vaga</legend>
                  <FormInput
                    name="title"
                    label="Título da vaga"
                    maxLength={150}
                  />
                  <FormTextarea
                    name="description"
                    label="Descrição da vaga"
                    maxLength={5000}
                  />
                  <FormTextarea
                    name="requirements"
                    label="Requisitos"
                    maxLength={5000}
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormInput name="city" label="Cidade" maxLength={100} />
                    <FormSelect
                      name="state"
                      label="UF"
                      options={states.map((state) => ({
                        value: state.code,
                        label: `${state.code} — ${state.name}`,
                      }))}
                    />
                    <FormSelect
                      name="area"
                      label="Área profissional"
                      options={options.areas}
                    />
                    <FormSelect
                      name="contract"
                      label="Tipo de contratação"
                      options={options.contracts}
                    />
                    <FormSelect
                      name="regime"
                      label="Regime de trabalho"
                      options={options.regimes}
                    />
                    <FormInput
                      name="deadline"
                      label="Prazo de candidatura"
                      type="date"
                      minDate={options.today}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    A vaga será publicada ao salvar. O prazo vale até o fim do
                    dia informado, no horário de Brasília.
                  </p>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting
                      ? 'Salvando…'
                      : panel.mode === 'new'
                        ? 'Criar e publicar vaga'
                        : 'Salvar alterações'}
                  </Button>
                </fieldset>
              </form>
            </FormProvider>
          )}
        </Card>
      )}
    </div>
  );
}
