import { apiGlobal } from './index';

const ActivityEndpoints = {
  getListActivity: () => `/activities`,
  getActivityDetail: (activityId: string) => `/activities/${activityId}`,
  createActivity: '/activities',
  updateActivity: (activityId: string) => `/activities/${activityId}`,
  deleteActivity: (activityId: string) => `/activities/${activityId}`,
  generateAllStep1: (activityId: string) => `/generate-all-step-1/${activityId}`,
  generateAllStep2: (activityId: string, mode?: 'normal' | 'strict') => {
    const baseUrl = `/generate-all-step-2/${activityId}`;
    return mode ? `${baseUrl}?mode=${mode}` : baseUrl;
  },
  generateAllStep3: (activityId: string) => `/generate-all-step-3/${activityId}`,
  exportActivity: (activityId: string) => `/export-activity/${activityId}`,
  cloneActivity: (activityId: string) => `/clone/${activityId}`,
};

const ActivityApi = {
  getListActivity: () => apiGlobal.get(ActivityEndpoints.getListActivity(), {}),
  getActivityDetail: (activityId: string) => apiGlobal.get(ActivityEndpoints.getActivityDetail(activityId), {}),
  createActivity: (data : any) => apiGlobal.post(ActivityEndpoints.createActivity, data, {}),
  updateActivity: (activityId: string, data : any) => apiGlobal.put(ActivityEndpoints.updateActivity(activityId), data, {}),
  deleteActivity: (activityId: string) => apiGlobal.delete(ActivityEndpoints.deleteActivity(activityId), {}),
  generateAllStep1: (activityId: string) => apiGlobal.post(ActivityEndpoints.generateAllStep1(activityId), '', {}),
  generateAllStep2: (activityId: string, mode?: 'normal' | 'strict') => apiGlobal.post(ActivityEndpoints.generateAllStep2(activityId, mode), '', {}),
  generateAllStep3: (activityId: string) => apiGlobal.post(ActivityEndpoints.generateAllStep3(activityId), '', {}),
  exportActivity: (activityId: string) => apiGlobal.post(ActivityEndpoints.exportActivity(activityId), '', {}),
  cloneActivity: (activityId: string, task: 'nothing' | 'translate' = 'nothing') => apiGlobal.post(ActivityEndpoints.cloneActivity(activityId), {task: task}, {}),
};

export default ActivityApi;

