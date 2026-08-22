/* ==========================================================================
   DAYFLOW HRMS - REST API Client
   Handles Token Authorization, Requests & Error Formatting
   ========================================================================== */

const API_BASE = '/api';

export async function apiRequest<T = any>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body: any = null
): Promise<{ success: boolean; data?: T; error?: string; [key: string]: any }> {
  const token = localStorage.getItem('dayflow_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    method,
    headers
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await res.json();

    if (!res.ok) {
      return {
        success: false,
        error: data.error || `HTTP ${res.status}: ${res.statusText}`,
        status: res.status
      };
    }

    return {
      success: true,
      ...data
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Network connection failed.'
    };
  }
}
