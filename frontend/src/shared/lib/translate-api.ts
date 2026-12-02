/**
 * Translate/PDF API client for Route A (same-origin Next API).
 * All paths are relative; use credentials: include for session.
 */

export type UILang =
  | 'zh'
  | 'en'
  | 'es'
  | 'fr'
  | 'it'
  | 'el'
  | 'ja'
  | 'ko'
  | 'de'
  | 'ru';

export interface DocumentSummary {
  id: string;
  filename: string;
  size_bytes: number;
  status: string;
  created_at: string;
}

export interface DocumentDetail {
  id: string;
  filename: string;
  size_bytes: number;
  status: string;
  created_at: string;
  expires_at?: string | null;
  /** 数据库已知总页数（预览未就绪时仍可用于积分预估） */
  page_count?: number | null;
}

export interface DocumentPreviewUrlResponse {
  preview_url: string;
  /** 0 表示服务端未解析（大文件 Worker 不整本加载），由前端 pdf.js 得到页数 */
  total_pages: number;
}

export interface TaskSummary {
  id: string;
  document_id: string;
  status: string;
  source_lang: string;
  target_lang: string;
  preprocess_with_ocr?: boolean;
  created_at: string;
  document_filename?: string | null;
  page_range?: string | null;
  /** 用户提交的页范围；仅当与有效 page_range 不一致时存在 */
  page_range_user_input?: string | null;
  document_page_count?: number | null;
  updated_at?: string | null;
  /** 成功完成后的可选提示，如 suggest_try_ocr */
  post_complete_hint?: string | null;
}

export interface TaskDetail {
  id: string;
  document_id: string;
  source_lang: string;
  target_lang: string;
  page_range: string | null;
  page_range_user_input?: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  error_code?: string | null;
  error_message?: string | null;
  progress_percent?: number | null;
  progress_stage?: string | null;
  progress_current?: number | null;
  progress_total?: number | null;
  preprocess_with_ocr?: boolean;
  /** 成功完成后的可选提示，如 suggest_try_ocr */
  post_complete_hint?: string | null;
  document_page_count?: number | null;
}

export interface TranslateResponse {
  task_id: string;
  page_range_effective?: string | null;
  page_range_adjusted?: boolean;
  page_range_user_input?: string | null;
  document_page_count?: number | null;
}

export interface OcrTaskCreatedResponse {
  task_id: string;
  output_format?: 'pdf' | 'docx';
  page_range_effective?: string | null;
  page_range_adjusted?: boolean;
  page_range_user_input?: string | null;
  document_page_count?: number | null;
}

/** 创建任务回调：与 {@link TranslateResponse} 对齐的可选字段 */
export type TranslateTaskCreatedMeta = Pick<
  TranslateResponse,
  | 'page_range_effective'
  | 'page_range_adjusted'
  | 'page_range_user_input'
  | 'document_page_count'
>;

export interface TranslateBillingConfigResponse {
  credits_enabled: boolean;
  credits_per_page: number;
}

export interface PresignedUploadResponse {
  upload_url: string;
  object_key: string;
  expires_at: string;
}

export interface InitMultipartResponse {
  upload_id: string;
  bucket: string;
  key: string;
  region: string;
}

export interface CompleteMultipartResponse {
  document_id: string;
}

export interface TaskOutputFile {
  filename: string;
  download_url: string;
}

export interface OcrTaskExportItem {
  id: string;
  task_id: string;
  format: 'pdf' | 'md' | 'html';
  status: 'pending' | 'processing' | 'ready' | 'failed' | 'cancelled';
  error_message?: string | null;
  created_at: string;
  updated_at: string;
  ready_at?: string | null;
  logs: string[];
}

export type OcrPdfExportMode = 'vector_shrink_only' | 'raster_snapshot';
export type OcrExportRasterPage = {
  dataUrl: string;
  w: number;
  h: number;
};

export interface TaskView {
  task: TaskDetail;
  document_filename: string;
  document_size_bytes?: number;
  output_format?: 'pdf' | 'docx';
  outputs: TaskOutputFile[];
  primary_file_url?: string | null;
  /** 译文 PDF 同源内联预览地址 */
  translated_preview_url?: string | null;
  /** 与 GET view 响应字段一致（源 PDF 预览地址） */
  source_pdf_url?: string | null;
  /** 兼容保留字段 */
  ocr_parse_result_url?: string | null;
  can_download?: boolean;
  exports?: Array<{
    id: string;
    format: 'pdf' | 'md' | string;
    status: 'pending' | 'processing' | 'ready' | 'failed' | 'cancelled' | string;
    error_message?: string | null;
    updated_at?: string | null;
  }>;
}

async function fetchTranslateApi<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const url = path.startsWith('/') ? path : `/${path}`;
  const headers: Record<string, string> = {
    ...((options?.headers as Record<string, string>) ?? {}),
  };
  const body = options?.body;
  if (
    options?.method !== 'GET' &&
    body !== undefined &&
    typeof body === 'string'
  ) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, {
    ...options,
    credentials: 'include',
    headers,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const detail = (err as { detail?: string })?.detail ?? res.statusText;
    const error = new Error(detail) as Error & {
      status?: number;
      body?: Record<string, unknown>;
    };
    error.status = res.status;
    if (err && typeof err === 'object') {
      error.body = err as Record<string, unknown>;
    }
    throw error;
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const translateApi = {
  listDocuments: (params?: { limit?: number; offset?: number }) =>
    fetchTranslateApi<DocumentSummary[]>(
      `/api/documents?limit=${encodeURIComponent(
        String(params?.limit ?? 100)
      )}&offset=${encodeURIComponent(String(params?.offset ?? 0))}`
    ),

  getDocument: (documentId: string) =>
    fetchTranslateApi<DocumentDetail>(`/api/documents/${documentId}`),

  getDocumentPreviewUrl: (documentId: string, page = 1) =>
    fetchTranslateApi<DocumentPreviewUrlResponse>(
      `/api/documents/${documentId}/preview-url?page=${encodeURIComponent(String(page))}`
    ),

  deleteDocument: (documentId: string) =>
    fetchTranslateApi<void>(`/api/documents/${documentId}`, {
      method: 'DELETE',
    }),

  createPresignedUpload: (
    filename: string,
    sizeBytes: number,
    contentType = 'application/pdf'
  ) =>
    fetchTranslateApi<PresignedUploadResponse>('/api/upload/presigned', {
      method: 'POST',
      body: JSON.stringify({
        filename,
        size_bytes: sizeBytes,
        content_type: contentType || 'application/pdf',
      }),
    }),

  completePresignedUpload: (
    objectKey: string,
    filename: string,
    sizeBytes: number
  ) =>
    fetchTranslateApi<CompleteMultipartResponse>('/api/upload/presigned/complete', {
      method: 'POST',
      body: JSON.stringify({
        object_key: objectKey,
        filename,
        size_bytes: sizeBytes,
      }),
    }),

  getPresignedSlice: (documentId: string, pageRange: string) =>
    fetchTranslateApi<{
      upload_url: string;
      slice_object_key: string;
      expires_at: string;
    }>('/api/upload/presigned-slice', {
      method: 'POST',
      body: JSON.stringify({
        document_id: documentId,
        page_range: pageRange,
      }),
    }),

  getBillingConfig: () =>
    fetchTranslateApi<TranslateBillingConfigResponse>(
      '/api/translate/billing-config'
    ),

  translate: (
    documentId: string,
    sourceLang: UILang,
    targetLang: UILang,
    pageRange?: string,
    sourceSliceObjectKey?: string,
    preprocessWithOcr?: boolean
  ) =>
    fetchTranslateApi<TranslateResponse>('/api/translate', {
      method: 'POST',
      body: JSON.stringify({
        document_id: documentId,
        source_lang: sourceLang,
        target_lang: targetLang,
        page_range: pageRange ?? null,
        source_slice_object_key: sourceSliceObjectKey ?? null,
        preprocess_with_ocr: preprocessWithOcr === true,
      }),
    }),

  createOcrTask: (
    documentId: string,
    sourceLang: UILang | '' | 'auto',
    targetLang: UILang,
    options?: {
      page_range?: string | null;
      source_slice_object_key?: string | null;
      output_format?: 'pdf' | 'docx';
      trans_image?: boolean | 0 | 1;
    }
  ) =>
    fetchTranslateApi<OcrTaskCreatedResponse>('/api/ocr/tasks', {
      method: 'POST',
      body: JSON.stringify({
        document_id: documentId,
        source_lang: sourceLang,
        target_lang: targetLang,
        page_range: options?.page_range ?? null,
        source_slice_object_key: options?.source_slice_object_key ?? null,
        output_format: options?.output_format ?? 'docx',
        trans_image:
          options?.trans_image === false || options?.trans_image === 0 ? 0 : 1,
      }),
    }),

  listTasks: (params?: { limit?: number; offset?: number; ocrOnly?: boolean }) =>
    fetchTranslateApi<TaskSummary[]>(
      `/api/tasks?limit=${encodeURIComponent(
        String(params?.limit ?? 100)
      )}&offset=${encodeURIComponent(String(params?.offset ?? 0))}&ocr_only=${
        params?.ocrOnly ? '1' : '0'
      }`
    ),

  getTask: (taskId: string) =>
    fetchTranslateApi<TaskDetail>(`/api/tasks/${taskId}`),

  getTaskView: (taskId: string) =>
    fetchTranslateApi<TaskView>(`/api/tasks/${taskId}/view`),

  /** 与 PATCH `/api/tasks/:id/parse-result` 相同（保存前将外链/data URL 图片写入 R2）。 */
  patchOcrParseResult: (taskId: string, body: unknown) =>
    fetchTranslateApi<{ ok: boolean; object_key: string }>(
      `/api/tasks/${taskId}/parse-result`,
      { method: 'PATCH', body: JSON.stringify(body) }
    ),

  getTaskParseResult: (taskId: string) =>
    fetchTranslateApi<Record<string, unknown>>(
      `/api/tasks/${taskId}/parse-result`
    ),

  getTaskMarkdown: (taskId: string) =>
    fetchTranslateApi<{
      markdown: string;
      object_key: string;
      /** `parse_result_rebuild`：从 R2 parse JSON 实时生成，不再依赖 ocr-translated.md */
      source?: string;
      updated_at?: string;
    }>(`/api/tasks/${taskId}/markdown`),

  patchTaskMarkdown: (taskId: string, markdown: string) =>
    fetchTranslateApi<{ ok: boolean; object_key: string }>(
      `/api/tasks/${taskId}/markdown`,
      { method: 'PATCH', body: JSON.stringify({ markdown }) }
    ),

  getTaskOutputPreviewUrl: (taskId: string, page = 1) =>
    fetchTranslateApi<DocumentPreviewUrlResponse>(
      `/api/tasks/${taskId}/output-preview-url?page=${encodeURIComponent(String(page))}`
    ),

  cancelTask: (taskId: string) =>
    fetchTranslateApi<{ ok: boolean; status: string }>(
      `/api/tasks/${taskId}/cancel`,
      { method: 'POST' }
    ),

  deleteTask: (taskId: string) =>
    fetchTranslateApi<void>(`/api/tasks/${taskId}`, { method: 'DELETE' }),

  retryOcrTask: (taskId: string) =>
    fetchTranslateApi<{ ok: boolean; task_id: string; resume_stage?: string | null }>(
      `/api/ocr/tasks/${taskId}/retry`,
      { method: 'POST' }
    ),

  listOcrTaskExports: (taskId: string) =>
    fetchTranslateApi<{ exports: OcrTaskExportItem[] }>(
      `/api/ocr/tasks/${taskId}/exports`
    ),

  retryOcrTaskExport: (
    taskId: string,
    format: 'pdf' | 'md' | 'html',
    snapshot?: {
      pdfMode?: OcrPdfExportMode;
      htmlDocument?: string;
      rasterPages?: OcrExportRasterPage[];
      orientation?: 'portrait' | 'landscape';
    }
  ) =>
    fetchTranslateApi<{
      ok: boolean;
      export_id: string;
      format: 'pdf' | 'md' | 'html';
      status: 'pending' | 'processing' | 'ready' | 'failed' | 'cancelled';
    }>(`/api/ocr/tasks/${taskId}/exports`, {
      method: 'POST',
      body: JSON.stringify({
        format,
        pdfMode: snapshot?.pdfMode,
        htmlDocument: snapshot?.htmlDocument,
        rasterPages: snapshot?.rasterPages,
        orientation: snapshot?.orientation,
      }),
    }),

  getOcrTaskExportDownloadUrl: (taskId: string, format: 'pdf' | 'md' | 'html') =>
    fetchTranslateApi<{
      format: 'pdf' | 'md' | 'html';
      status: string;
      download_url: string;
      file_name?: string;
      expires_in_seconds?: number;
      via?: string;
    }>(
      `/api/ocr/tasks/${taskId}/exports?downloadUrl=1&format=${encodeURIComponent(format)}`
    ),

  cancelOcrTaskExport: (taskId: string, format: 'pdf' | 'md' | 'html') =>
    fetchTranslateApi<{ ok: boolean; format: string; status: string }>(
      `/api/ocr/tasks/${taskId}/exports`,
      {
        method: 'POST',
        body: JSON.stringify({ format, action: 'cancel' }),
      }
    ),

  deleteOcrTaskExport: (taskId: string, format: 'pdf' | 'md' | 'html') =>
    fetchTranslateApi<{ ok: boolean }>(
      `/api/ocr/tasks/${taskId}/exports?format=${encodeURIComponent(format)}`,
      { method: 'DELETE' }
    ),

  postOcrExportsDownloadList: (body: {
    task_ids: string[];
    formats?: ('pdf' | 'md')[];
  }) =>
    fetchTranslateApi<{
      expires_in_seconds: number;
      items: Array<{
        task_id: string;
        source_filename: string;
        format: 'pdf' | 'md';
        status: 'ready' | 'not_ready' | 'missing' | 'error';
        reason?: string;
        download_url?: string;
      }>;
    }>('/api/ocr/exports/download-list', {
      method: 'POST',
      body: JSON.stringify({
        task_ids: body.task_ids,
        formats: body.formats,
      }),
    }),
};
