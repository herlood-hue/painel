// Ponte pro backend do Integrador, equivalente ao _redirects do Netlify
// (/integrador/* -> BACKEND/:splat, 200). Repassa método, cabeçalhos, corpo
// (inclusive em streaming, pras etiquetas Shopee que podem ser grandes) e
// não segue redirecionamentos nem reescreve Location/Set-Cookie — o backend
// decide tudo isso sozinho. Nunca registrar em log corpo, cookies ou
// cabeçalhos de autenticação.
const BACKEND = 'https://painel.seboparaibuna.com.br';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/integrador' || url.pathname.startsWith('/integrador/')) {
      const target = new URL((url.pathname.slice('/integrador'.length) || '/') + url.search, BACKEND);
      const headers = new Headers(request.headers);
      headers.delete('host');
      const init = { method: request.method, headers, redirect: 'manual' };
      if (request.method !== 'GET' && request.method !== 'HEAD') init.body = request.body;
      const resp = await fetch(target, init);
      return new Response(resp.body, resp); // mantém status, Location e todos os Set-Cookie
    }
    return env.ASSETS.fetch(request);
  },
};
