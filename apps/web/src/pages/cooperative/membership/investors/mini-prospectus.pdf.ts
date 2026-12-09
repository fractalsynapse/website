import type { APIRoute } from 'astro';
import { downloadProspectus } from '../../../../../../../packages/publication/src/prospectus.ts';
import { OperationProblem } from '../../../../../../../packages/runtime/src/problem.ts';

export const GET: APIRoute = async () => {
  try { return await downloadProspectus(); }
  catch (error) {
    return error instanceof OperationProblem ? Response.json(error.toJSON(), { status: error.status })
      : Response.json({ code: 'unavailable', message: 'The prospectus is unavailable.' }, { status: 503 });
  }
};
