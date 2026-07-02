import { supabase } from './supabaseClient';
import { getFriendlyErrorMessage } from '../utils/errorMessage';

const API_BASE = '/api';

interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
  meta: Record<string, unknown> | null;
}

interface ApiFailure {
  success: false;
  message: string;
  data: null;
  code: string;
}

type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

async function getAuthHeaders() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message);
  }

  const token = data.session?.access_token;

  if (!token) {
    throw new Error('Sessão expirada. Faça login novamente.');
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

async function parseResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !payload || !payload.success) {
    throw new Error(payload?.message ?? 'Não foi possível concluir a operação.');
  }

  return payload.data;
}

async function request<T>(path: string, options: RequestInit = {}) {
  const authHeaders = await getAuthHeaders();
  const headers = {
    ...authHeaders,
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers,
  };

  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch (error) {
    throw new Error(
      getFriendlyErrorMessage(
        error,
        'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
      ),
    );
  }

  return parseResponse<T>(response);
}

export function apiGet<T>(path: string) {
  return request<T>(path);
}

export function apiPost<T>(path: string, body: unknown) {
  return request<T>(path, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function apiPut<T>(path: string, body: unknown) {
  return request<T>(path, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function apiDelete<T>(path: string) {
  return request<T>(path, {
    method: 'DELETE',
  });
}
