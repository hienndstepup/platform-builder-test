import { NotificationInstance } from "antd/es/notification/interface";

const notiGenerateStep1AllSuccess = (notificationApi: NotificationInstance) => {
  notificationApi.success({
    message: 'Step 1 Generated',
    description: 'Step 1 generated successfully!',
    placement: 'topRight',
    duration: 3,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiGenerateStep2AllSuccess = (notificationApi: NotificationInstance, mode: string) => {
  notificationApi.success({
    message: 'Step 2 Generated',
    description: `Step 2 generated successfully in ${mode} mode!`,
    placement: 'topRight',
    duration: 3,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiGenerateStep3AllSuccess = (notificationApi: NotificationInstance) => {
  notificationApi.success({
    message: 'Step 3 Generated',
    description: 'Step 3 generated successfully!',
    placement: 'topRight',
    duration: 3,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiGenerateStep1AllError = (notificationApi: NotificationInstance, missingField: boolean) => {
  notificationApi.error({
    message: 'Generate Failed',
    description: missingField ? 'Some fields are missing. Please fill in all activity configuration fields and try again.' : 'Step 1 for this activity is still being generated. Please wait for 5 minutes and try reload the page.',
    placement: 'topRight',
    duration: 5,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiGenerateStepAllError = (notificationApi: NotificationInstance, step: number) => {
  notificationApi.error({
    message: 'Generate Failed',
    description: `Failed to generate step ${step}. Please try again.`,
    placement: 'topRight',
    duration: 5,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

export { notiGenerateStep1AllSuccess, notiGenerateStep2AllSuccess, notiGenerateStep3AllSuccess, notiGenerateStep1AllError, notiGenerateStepAllError };

