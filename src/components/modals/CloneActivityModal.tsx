import { Modal, Form, Select, FormInstance } from "antd";

interface ICloneActivityModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLoading: boolean;
  cloneActivityForm: FormInstance;
}

const TASK_TYPE = [
  { value: 'nothing', label: 'Nothing' },
  { value: 'translate', label: 'Translate' },
] as const;

const CloneActivityModal = ({isOpen, onConfirm, onCancel, confirmLoading, cloneActivityForm} : ICloneActivityModalProps) => {
  return (
    <Modal
      title="Duplicate this Activity?"
      open={isOpen}
      onOk={onConfirm}
      onCancel={onCancel}
      okText="Duplicate"
      cancelText="Cancel"
      confirmLoading={confirmLoading}
      width={600}
    >
      <Form
        form={cloneActivityForm}
        layout="vertical"
        initialValues={{
          type: 'translate'
        }}
      >
        <Form.Item
          label="Type"
          name="type"
          rules={[{ required: true, message: 'Please select a part type' }]}
        >
          <Select placeholder="Select part type">
            {TASK_TYPE.map(type => (
              <Select.Option key={type.value} value={type.value}>
                {type.label}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default CloneActivityModal;

