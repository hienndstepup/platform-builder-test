import { NotificationInstance } from "antd/es/notification/interface";

const notiDeletePartSuccess = (notificationApi: NotificationInstance, partTitle: string) => {
  notificationApi.success({
    message: 'Part Deleted',
    description: `Part "${partTitle}" deleted successfully!`,
    placement: 'topRight',
    duration: 3,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiDeletePartError = (notificationApi: NotificationInstance, partTitle: string) => {
  notificationApi.error({
    message: 'Delete Failed',
    description: 'Failed to delete part ' + partTitle + '. Please try again.',
    placement: 'topRight',
    duration: 5,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

export { notiDeletePartSuccess, notiDeletePartError };

