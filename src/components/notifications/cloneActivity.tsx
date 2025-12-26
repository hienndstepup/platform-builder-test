import { NotificationInstance } from "antd/es/notification/interface";
import { Button, Space } from "antd";

const notiCloneActivitySuccess = (notificationApi: NotificationInstance, activityId: string, goToActivity: () => void) => {
  notificationApi.success({
    message: 'Activity Cloned',
    description: 'Clone activity ' + activityId + ' created successfully!',
    placement: 'topRight',
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    },
    duration: 0,
    actions: (
      <Space>
        <Button type="primary" size="small" onClick={() => goToActivity()}>
          Go to the duplicated activity
        </Button>
      </Space>
    )
  });
}

const notiCloneActivityError = (notificationApi: NotificationInstance, activityId: string) => {
  notificationApi.error({
    message: 'Clone Failed',
    description: 'Failed to clone activity ' + activityId + '. Please check the activity\'s review status and try again.',
    placement: 'topRight',
    duration: 5,
    showProgress: true,
    style: {
      width: 350,
      fontSize: '16px'
    }
  });
}

export { notiCloneActivitySuccess, notiCloneActivityError };

