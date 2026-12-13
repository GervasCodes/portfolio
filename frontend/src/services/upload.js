import { api } from './api';

/** Turns an axios error into a readable message and (optionally) tells the toast layer. */
function reportUploadError(err, notify = true) {
  const status = err.response?.status;
  let message = err.response?.data?.message || err.message;
  if (status === 413) message = 'File is too large for the server.';
  else if (status === 401 || status === 403) message = 'Your admin session expired. Log in again and retry.';
  else if (!err.response) message = 'Could not reach the server. Check your connection and try again.';
  if (notify && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('upload:error', { detail: message }));
  }
  return message;
}

/**
 * Uploads a single file (image, resume, or document) to the backend,
 * which streams it to Supabase Storage and returns a public URL.
 *
 * NOTE: api.js already sets the baseURL to <host>/api, so the path
 * here is just '/media' (not '/api/media').
 */
export async function uploadFile(file, { kind = 'image', relatedTo } = {}) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('kind', kind);
  if (relatedTo) formData.append('related_to', relatedTo);

  try {
    // No manual Content-Type: the browser must add the multipart boundary itself.
    const res = await api.post('/media', formData);
    return { data: res.data?.data, error: null };
  } catch (err) {
    return { data: null, error: reportUploadError(err) };
  }
}

/**
 * Uploads an image or video straight into a project's gallery
 * (`project_media` table), appended after whatever is already there.
 */
export async function uploadProjectMedia(projectId, file, { mediaType = 'image', caption } = {}) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('media_type', mediaType);
  if (caption) formData.append('caption', caption);

  try {
    const res = await api.post(`/projects/${projectId}/media`, formData);
    return { data: res.data?.data, error: null };
  } catch (err) {
    return { data: null, error: reportUploadError(err, false) };
  }
}

export default uploadFile;
