import { NotificationInstance } from "antd/es/notification/interface";

const notiGenerateStep2PartSuccess = (notificationApi: NotificationInstance, partTitle: string, mode: string) => {
  notificationApi.success({
    message: 'Step 2 Generated',
    description: 'Step 2 for part ' + partTitle + ' with mode ' + mode + ' generated successfully!',
    placement: 'topRight',
    duration: 3,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiGenerateStep2PartError = (notificationApi: NotificationInstance, partTitle: string, mode: string) => {
  notificationApi.error({
    message: 'Generate Failed',
    description: 'Failed to generate step 2 for part ' + partTitle + ' with mode ' + mode + '. Please try again.',
    placement: 'topRight',
    duration: 5,
    showProgress: true,
  });
}

const notiGenerateStep3PartSuccess = (notificationApi: NotificationInstance, partTitle: string) => {
  notificationApi.success({
    message: 'Step 3 Generated',
    description: 'Step 3 for part ' + partTitle + ' generated successfully!',
    placement: 'topRight',
    duration: 3,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiGenerateStep3PartError = (notificationApi: NotificationInstance, partTitle: string) => {
  notificationApi.error({
    message: 'Generate Failed',
    description: 'Failed to generate step 3 for part ' + partTitle + '. Please try again.',
    placement: 'topRight',
    duration: 5,
    showProgress: true,
  });
}

export { notiGenerateStep2PartSuccess, notiGenerateStep3PartSuccess, notiGenerateStep2PartError, notiGenerateStep3PartError };

