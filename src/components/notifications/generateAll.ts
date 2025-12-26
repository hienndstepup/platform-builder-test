import { NotificationInstance } from "antd/es/notification/interface";

const notiGenerateStep2Success = (notificationApi: NotificationInstance, mode: string) => {
  notificationApi.success({
    message: 'Step 2 Generated',
    description: 'Step 2 generated successfully in ' + mode + ' mode!',
    placement: 'topRight',
    duration: 3,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiGenerateStep2Error = (notificationApi: NotificationInstance, mode: string) => {
  notificationApi.error({
    message: 'Generate Failed',
    description: 'Failed to generate step 2. Step 3 will not be generated.',
    placement: 'topRight',
    duration: 5,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiGenerateStep3Success = (notificationApi: NotificationInstance) => {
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

const notiGenerateStep3Error = (notificationApi: NotificationInstance) => {
  notificationApi.error({
    message: 'Generate Failed',
    description: 'Step 2 succeeded but step 3 failed to generate.',
    placement: 'topRight',
    duration: 5,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiGenerateAllSuccess = (notificationApi: NotificationInstance) => {
  notificationApi.success({
    message: 'All Steps Generated',
    description: 'All steps generated successfully!',
    placement: 'topRight',
    duration: 3,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

export { notiGenerateStep2Success, notiGenerateStep2Error, notiGenerateStep3Success, notiGenerateStep3Error, notiGenerateAllSuccess };

