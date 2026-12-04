import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';
import unwrapList from '../lib/unwrapList.js';

/**
 * @param {object} [params]
 */
export async function listJobs(params = {}) {
  try {
    const response = await apiClient.get('/jobs', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} id
 */
export async function getJob(id) {
  try {
    const response = await apiClient.get(`/jobs/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {number|string} jobId
 * @param {{ coverNote?: string, cv: File, applicantName?: string, applicantEmail?: string, applicantPhone?: string }} payload
 */
export async function applyToJob(jobId, payload = {}) {
  try {
    const { coverNote, cv, applicantName, applicantEmail, applicantPhone } = payload;
    if (!cv) {
      throw ErrorTraits.fromAxios({
        response: { status: 422, data: { success: false, error: { message: 'CV is required' } } },
      });
    }

    const formData = new FormData();
    formData.append('cv', cv);
    if (coverNote?.trim()) formData.append('coverNote', coverNote.trim());
    if (applicantName?.trim()) formData.append('applicantName', applicantName.trim());
    if (applicantEmail?.trim()) formData.append('applicantEmail', applicantEmail.trim());
    if (applicantPhone?.trim()) formData.append('applicantPhone', applicantPhone.trim());
    const response = await apiClient.post(`/jobs/${jobId}/apply`, formData, {
      headers: { 'Content-Type': undefined },
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {object} [params]
 */
export async function listMyApplications(params = {}) {
  try {
    const response = await apiClient.get('/jobs/applications/me', { params });
    return unwrapList(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const jobsService = {
  listJobs,
  getJob,
  applyToJob,
  listMyApplications,
};

export default jobsService;
