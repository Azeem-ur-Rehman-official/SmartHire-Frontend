import type {
  Application,
  ApplicationStatus,
  InterviewQuestions,
  Job,
  JobStatus,
  RecruiterStats,
  User,
  UserRole,
} from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:4000";

const TOKEN_KEY = "smarthire_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, message: string, code = "API_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let code = "API_ERROR";
    try {
      const data = await res.json();
      if (data?.error?.message) message = data.error.message;
      if (data?.error?.code) code = data.error.code;
    } catch {
      // ignore non-json errors
    }
    throw new ApiError(res.status, message, code);
  }

  return (await res.json()) as T;
}

export const authApi = {
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }) =>
    apiRequest<{ token: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<{ token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  logout: () =>
    apiRequest<{ message: string }>("/api/auth/logout", {
      method: "POST",
    }),

  me: () => apiRequest<{ user: User }>("/api/auth/me"),
};

export const jobsApi = {
  list: (params?: {
    search?: string;
    skills?: string;
    maxExperience?: string;
    status?: string;
  }) => {
    const sp = new URLSearchParams();
    if (params?.search) sp.set("search", params.search);
    if (params?.skills) sp.set("skills", params.skills);
    if (params?.maxExperience !== undefined && params.maxExperience !== "") {
      sp.set("maxExperience", params.maxExperience);
    }
    if (params?.status) sp.set("status", params.status);
    const qs = sp.toString();
    return apiRequest<{ jobs: Job[] }>(`/api/jobs${qs ? `?${qs}` : ""}`);
  },

  getById: (id: string) => apiRequest<{ job: Job }>(`/api/jobs/${id}`),

  create: (payload: {
    title: string;
    description: string;
    requiredSkills: string[];
    minExperienceYears: number;
    status?: JobStatus;
  }) =>
    apiRequest<{ job: Job }>("/api/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  update: (
    id: string,
    payload: Partial<{
      title: string;
      description: string;
      requiredSkills: string[];
      minExperienceYears: number;
      status: JobStatus;
    }>
  ) =>
    apiRequest<{ job: Job }>(`/api/jobs/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  remove: (id: string) =>
    apiRequest<{ message: string }>(`/api/jobs/${id}`, {
      method: "DELETE",
    }),
};

export const applicationsApi = {
  apply: (jobId: string, file: File) => {
    const formData = new FormData();
    formData.append("jobId", jobId);
    formData.append("resume", file);
    return apiRequest<{ application: Application }>("/api/applications", {
      method: "POST",
      body: formData,
    });
  },

  my: () => apiRequest<{ applications: Application[] }>("/api/applications/my"),

  retryAi: (id: string) =>
    apiRequest<{ message: string; application: Application }>(
      `/api/applications/${id}/retry-ai`,
      { method: "POST" }
    ),
};

export const recruiterApi = {
  getApplicants: (
    jobId: string,
    params?: {
      minScore?: string;
      skills?: string;
      maxExperience?: string;
      status?: string;
    }
  ) => {
    const sp = new URLSearchParams();
    if (params?.minScore) sp.set("minScore", params.minScore);
    if (params?.skills) sp.set("skills", params.skills);
    if (params?.maxExperience) sp.set("maxExperience", params.maxExperience);
    if (params?.status) sp.set("status", params.status);
    const qs = sp.toString();
    return apiRequest<{ job: Job; applicants: Application[] }>(
      `/api/jobs/${jobId}/applicants${qs ? `?${qs}` : ""}`
    );
  },

  getResumeSignedUrl: (applicationId: string) =>
    apiRequest<{ signedUrl: string; expiresIn: number; fileName: string }>(
      `/api/applications/${applicationId}/resume-url`
    ),

  updateStatus: (
    applicationId: string,
    status: Extract<ApplicationStatus, "SHORTLISTED" | "ON_HOLD" | "REJECTED">
  ) =>
    apiRequest<{ application: Application }>(
      `/api/applications/${applicationId}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }
    ),

  generateInterviewQuestions: (applicationId: string) =>
    apiRequest<{
      interviewQuestions: InterviewQuestions;
      application: Application;
    }>(`/api/applications/${applicationId}/interview-questions`, {
      method: "POST",
    }),

  getStats: () =>
    apiRequest<{ stats: RecruiterStats }>("/api/recruiter/stats"),

  downloadExport: async (
    jobId: string,
    format: "csv" | "pdf",
    params?: {
      minScore?: string;
      skills?: string;
      maxExperience?: string;
      status?: string;
    }
  ) => {
    const sp = new URLSearchParams({ format });
    if (params?.minScore) sp.set("minScore", params.minScore);
    if (params?.skills) sp.set("skills", params.skills);
    if (params?.maxExperience) sp.set("maxExperience", params.maxExperience);
    if (params?.status) sp.set("status", params.status);

    const token = getStoredToken();
    const headers = new Headers();
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const res = await fetch(
      `${API_BASE}/api/jobs/${jobId}/export?${sp.toString()}`,
      {
        headers,
        credentials: "include",
      }
    );

    if (!res.ok) {
      throw new ApiError(res.status, `Export failed (${res.status})`);
    }

    const blob = await res.blob();
    const disposition = res.headers.get("Content-Disposition") ?? "";
    const match = disposition.match(/filename="([^"]+)"/);
    const filename = match?.[1] || `candidates-report.${format}`;

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },
};
