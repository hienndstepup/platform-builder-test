import { NotificationInstance } from "antd/es/notification/interface";

const notiExportSuccess = (notificationApi: NotificationInstance) => {
  notificationApi.success({
    message: 'Export Successful',
    description: 'Activity has been exported successfully!',
    placement: 'topRight',
    duration: 3,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

const notiExportError = (notificationApi: NotificationInstance) => {
  notificationApi.error({
    message: 'Export Failed',
    description: 'Failed to export activity. Please try again.',
    placement: 'topRight',
    duration: 5,
    showProgress: true,
  });
}

export { notiExportSuccess, notiExportError };

