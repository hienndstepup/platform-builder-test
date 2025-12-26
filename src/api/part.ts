import { apiGlobal } from './index';

const PartEndpoints = {
  getListPart: (activityId: string) => `/activities/${activityId}/parts`,
  getPartDetail: (partId: string) => `/parts/${partId}`,
  createPart: (activityId: string, type?: string, content?: string) => {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (content) params.append('content', content);
    return `/activities/${activityId}/parts${params.toString() ? `?${params.toString()}` : ''}`;
  },
  updatePart: (partId: string) => `/parts/${partId}`,
  deletePart: (partId: string) => `/parts/${partId}`,
  generateStep2: (partId: string, activityId: string, mode?: 'normal' | 'strict') => {
    const baseUrl = `/generate-partially-step-2/${activityId}/${partId}`;
    return mode ? `${baseUrl}?mode=${mode}` : baseUrl;
  },
  generateStep3: (partId: string, activityId: string) => `/generate-partially-step-3/${activityId}/${partId}`,

  getPatterns: `/database/get_patterns`
};

const PartApi = {
  getListPart: (activityId: string) => apiGlobal.get(PartEndpoints.getListPart(activityId), {}),
  getPartDetail: (partId: string) => apiGlobal.get(PartEndpoints.getPartDetail(partId), {}),
  createPart: (activityId: string, type: string, content: string) =>
    apiGlobal.post(PartEndpoints.createPart(activityId), {
      type: type,
      content: content,
    }, {}),
  updatePart: (partId: string, data : any) => {
    console.log('data', data);
    // If data has a nested data property, use that, otherwise use the data directly
    const requestData = data.data ? data.data : data;
    return apiGlobal.put(PartEndpoints.updatePart(partId), requestData, {});
  },
  deletePart: (partId: string) => apiGlobal.delete(PartEndpoints.deletePart(partId), {}),
  generateStep2: (partId: string, activityId: string, mode?: 'normal' | 'strict') => apiGlobal.post(PartEndpoints.generateStep2(partId, activityId, mode), '', {}),
  generateStep3: (partId: string, activityId: string) => apiGlobal.post(PartEndpoints.generateStep3(partId, activityId), '', {}),

  getPatterns: () => apiGlobal.get(PartEndpoints.getPatterns, {}),
};

export default PartApi;

