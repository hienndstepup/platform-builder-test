import { NotificationInstance } from "antd/es/notification/interface";

const notiSaveActivitySuccess = (notificationApi: NotificationInstance) => {
  notificationApi.success({
    message: 'Save Successful',
    description: 'Activity has been saved successfully!',
    placement: 'topRight',
    duration: 4,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiSaveActivityError = (notificationApi: NotificationInstance) => {
  notificationApi.error({
    message: 'Save Failed',
    description: 'Failed to save activity. Please try again.',
    placement: 'topRight',
    duration: 5,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

export { notiSaveActivitySuccess, notiSaveActivityError };

