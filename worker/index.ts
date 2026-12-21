// Cloudflare Worker entry: serves the static site from ./out and handles the form endpoint.
import { handleSubmit, type Env as SubmitEnv } from './submit';

type Env = SubmitEnv & { ASSETS: { fetch: (req: Request) => Promise<Response> } };

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/submit') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
      return handleSubmit(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
