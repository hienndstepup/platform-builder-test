import { NotificationInstance } from "antd/es/notification/interface";

const notiSavePartSuccess = (notificationApi: NotificationInstance, partTitle: string) => {
  notificationApi.success({
    message: 'Part Saved',
    description: `Part "${partTitle}" has been saved successfully!`,
    placement: 'topRight',
    duration: 3,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiSavePartError = (notificationApi: NotificationInstance, partTitle: string) => {
  notificationApi.error({
    message: 'Save Failed',
    description: 'Failed to save part ' + partTitle + '. Please try again.',
    placement: 'topRight',
    duration: 5,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

export { notiSavePartSuccess, notiSavePartError };

