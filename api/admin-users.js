import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function reply(res, status, body) {
  return res.status(status).json(body);
}

function validRole(role) {
  return ['admin', 'editor', 'viewer', 'guest'].includes(role);
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST, PATCH, DELETE, OPTIONS');
    return reply(res, 405, { error: 'Method not allowed.' });
  }
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
    return reply(res, 500, { error: 'Server authentication is not configured. Contact the system administrator.' });
  }

  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) return reply(res, 401, { error: 'Authentication required.' });

  const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  try {
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData?.user) return reply(res, 401, { error: 'Your session is invalid or has expired.' });
    const actor = authData.user;

    const { data: actorProfile, error: profileError } = await adminClient
      .from('user_profiles').select('id, role, is_active').eq('id', actor.id).maybeSingle();
    if (profileError) throw profileError;
    if (!actorProfile || actorProfile.role !== 'admin' || actorProfile.is_active === false) {
      return reply(res, 403, { error: 'Administrator access is required.' });
    }

    if (req.method === 'GET') {
      const { data: authUsers, error: usersError } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (usersError) throw usersError;
      const { data: profiles, error: profilesError } = await adminClient
        .from('user_profiles').select('id, display_name, role, is_active, created_at');
      if (profilesError) throw profilesError;
      const profileMap = new Map((profiles || []).map(p => [p.id, p]));
      const users = (authUsers.users || []).map(u => {
        const p = profileMap.get(u.id);
        return {
          id: u.id,
          email: u.email || '',
          display_name: p?.display_name || u.user_metadata?.full_name || '',
          role: p?.role || 'viewer',
          is_active: p?.is_active !== false && !u.banned_until,
          created_at: p?.created_at || u.created_at
        };
      });
      return reply(res, 200, { users });
    }

    if (req.method === 'POST') {
      const { display_name, email, password, role } = req.body || {};
      if (!display_name?.trim() || !email?.trim() || typeof password !== 'string' || password.length < 8 || !validRole(role)) {
        return reply(res, 400, { error: 'Provide a name, valid email, password of at least 8 characters, and valid role.' });
      }
      const { data: created, error: createError } = await adminClient.auth.admin.createUser({
        email: email.trim().toLowerCase(), password, email_confirm: true,
        user_metadata: { full_name: display_name.trim() }
      });
      if (createError) return reply(res, 400, { error: createError.message });
      const { error: insertError } = await adminClient.from('user_profiles').insert({
        id: created.user.id,
        display_name: display_name.trim(),
        role,
        is_active: true,
        must_change_password: true
      });
      if (insertError) {
        await adminClient.auth.admin.deleteUser(created.user.id);
        throw insertError;
      }
      return reply(res, 201, { message: 'User created.', id: created.user.id });
    }

    const { id } = req.body || {};
    if (!id || typeof id !== 'string') return reply(res, 400, { error: 'A user ID is required.' });
    if (id === actor.id) return reply(res, 400, { error: 'You cannot change or delete your own administrator account.' });

    const { data: target, error: targetError } = await adminClient
      .from('user_profiles').select('id, role, is_active').eq('id', id).maybeSingle();
    if (targetError) throw targetError;
    if (!target) return reply(res, 404, { error: 'User profile not found.' });

    if (req.method === 'PATCH') {
      const { role, is_active, password } = req.body || {};
      if (role === undefined && is_active === undefined && password === undefined) {
        return reply(res, 400, { error: 'No changes were provided.' });
      }
      if (role !== undefined && !validRole(role)) return reply(res, 400, { error: 'Invalid role.' });
      if (is_active !== undefined && typeof is_active !== 'boolean') return reply(res, 400, { error: 'Invalid account status.' });
      if (password !== undefined && (typeof password !== 'string' || password.length < 8)) {
        return reply(res, 400, { error: 'Password must contain at least 8 characters.' });
      }
      if (target.role === 'admin' && target.is_active !== false && (role !== 'admin' || is_active === false)) {
        const { count, error: countError } = await adminClient.from('user_profiles')
          .select('id', { count: 'exact', head: true }).eq('role', 'admin').eq('is_active', true);
        if (countError) throw countError;
        if ((count || 0) <= 1) return reply(res, 409, { error: 'The last active administrator cannot be demoted or deactivated.' });
      }
      const updates = {};
      if (role !== undefined) updates.role = role;
      if (is_active !== undefined) updates.is_active = is_active;
      if (Object.keys(updates).length) {
        const { error: updateProfileError } = await adminClient.from('user_profiles').update(updates).eq('id', id);
        if (updateProfileError) throw updateProfileError;
      }
      const authUpdates = {};
      if (password !== undefined) authUpdates.password = password;
      if (is_active !== undefined) authUpdates.ban_duration = is_active ? 'none' : '876000h';
      if (Object.keys(authUpdates).length) {
        const { error: updateAuthError } = await adminClient.auth.admin.updateUserById(id, authUpdates);
        if (updateAuthError) throw updateAuthError;
      }
      return reply(res, 200, { message: 'User updated.' });
    }

    if (req.method === 'DELETE') {
      if (target.role === 'admin' && target.is_active !== false) {
        const { count, error: countError } = await adminClient.from('user_profiles')
          .select('id', { count: 'exact', head: true }).eq('role', 'admin').eq('is_active', true);
        if (countError) throw countError;
        if ((count || 0) <= 1) return reply(res, 409, { error: 'The last active administrator cannot be deleted.' });
      }
      const { error: deleteError } = await adminClient.auth.admin.deleteUser(id);
      if (deleteError) throw deleteError;
      return reply(res, 200, { message: 'User deleted.' });
    }
  } catch (error) {
    console.error('EXMID admin-users API error:', error);
    return reply(res, 500, { error: 'The user-management request could not be completed.' });
  }
}
