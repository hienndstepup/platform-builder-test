import { NotificationInstance } from "antd/es/notification/interface";

const notiAddPartSuccess = (notificationApi: NotificationInstance) => {
  notificationApi.success({
    message: 'Part Created',
    description: 'Part created successfully!',
    placement: 'topRight',
    duration: 3,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiAddPartError = (notificationApi: NotificationInstance) => {
  notificationApi.error({
    message: 'Create Failed',
    description: 'Failed to create part. Please try again.',
    placement: 'topRight',
    duration: 5,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

export { notiAddPartSuccess, notiAddPartError };

