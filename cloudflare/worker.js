import { jsonResponse } from './auth-lib.js';
import { onRequest as globalMiddleware } from '../functions/_middleware.js';
import { onRequest as adminMiddleware } from '../functions/api/admin/_middleware.js';

import * as authMe from '../functions/api/auth/me.js';
import * as authRegister from '../functions/api/auth/register.js';
import * as authLogin from '../functions/api/auth/login.js';
import * as authLogout from '../functions/api/auth/logout.js';
import * as authChangePassword from '../functions/api/auth/change-password.js';
import * as authRecover from '../functions/api/auth/recover.js';
import * as authSelectRoom from '../functions/api/auth/select-room.js';
import * as authAntiAddiction from '../functions/api/auth/anti-addiction.js';

import * as adminMe from '../functions/api/admin/me.js';
import * as adminLogin from '../functions/api/admin/login.js';
import * as adminLogout from '../functions/api/admin/logout.js';
import * as adminStats from '../functions/api/admin/stats.js';
import * as adminAccounts from '../functions/api/admin/accounts.js';
import * as adminInvites from '../functions/api/admin/invites.js';
import * as adminRooms from '../functions/api/admin/rooms.js';

import * as apiPlayer from '../functions/api/player.js';
import * as apiPresence from '../functions/api/presence.js';
import * as apiBattle from '../functions/api/battle.js';
import * as apiFriends from '../functions/api/friends.js';
import * as apiBazaar from '../functions/api/bazaar.js';
import * as apiCottage from '../functions/api/cottage.js';
import * as apiBackyardVisit from '../functions/api/backyard-visit.js';
import * as apiChat from '../functions/api/chat.js';

const ADMIN_ROUTES = new Map([
  ['/api/admin/me', adminMe],
  ['/api/admin/login', adminLogin],
  ['/api/admin/logout', adminLogout],
  ['/api/admin/stats', adminStats],
  ['/api/admin/accounts', adminAccounts],
  ['/api/admin/invites', adminInvites],
  ['/api/admin/rooms', adminRooms]
]);

const API_ROUTES = new Map([
  ['/api/auth/me', authMe],
  ['/api/auth/register', authRegister],
  ['/api/auth/login', authLogin],
  ['/api/auth/logout', authLogout],
  ['/api/auth/change-password', authChangePassword],
  ['/api/auth/recover', authRecover],
  ['/api/auth/select-room', authSelectRoom],
  ['/api/auth/anti-addiction', authAntiAddiction],
  ['/api/player', apiPlayer],
  ['/api/presence', apiPresence],
  ['/api/battle', apiBattle],
  ['/api/friends', apiFriends],
  ['/api/bazaar', apiBazaar],
  ['/api/cottage', apiCottage],
  ['/api/backyard-visit', apiBackyardVisit],
  ['/api/chat', apiChat]
]);

const METHOD_HANDLER = {
  GET: 'onRequestGet',
  POST: 'onRequestPost',
  OPTIONS: 'onRequestOptions',
  PUT: 'onRequestPut',
  PATCH: 'onRequestPatch',
  DELETE: 'onRequestDelete',
  HEAD: 'onRequestHead'
};

async function dispatchModule(mod, context) {
  const method = String(context.request.method || 'GET').toUpperCase();
  const specific = METHOD_HANDLER[method];
  if (specific && typeof mod[specific] === 'function') {
    return mod[specific](context);
  }
  if (typeof mod.onRequest === 'function') {
    return mod.onRequest(context);
  }
  return jsonResponse({ error: 'Method Not Allowed' }, 405);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const pathname = url.pathname.length > 1 && url.pathname.endsWith('/')
      ? url.pathname.slice(0, -1)
      : url.pathname;

    const context = {
      request,
      env,
      ctx,
      data: {},
      next: async () => {
        if (pathname.startsWith('/api/admin/')) {
          const mod = ADMIN_ROUTES.get(pathname);
          return adminMiddleware({
            ...context,
            next: () => (mod ? dispatchModule(mod, context) : jsonResponse({ error: 'Not Found' }, 404))
          });
        }

        if (pathname.startsWith('/api/')) {
          const mod = API_ROUTES.get(pathname);
          if (!mod) return jsonResponse({ error: 'Not Found' }, 404);
          return dispatchModule(mod, context);
        }

        if (env && env.ASSETS && typeof env.ASSETS.fetch === 'function') {
          return env.ASSETS.fetch(request);
        }
        return new Response('Static assets binding ASSETS is not configured.', { status: 500 });
      }
    };

    return globalMiddleware(context);
  }
};
