import { Form, FormInstance, Input, Modal, Select } from "antd";

const PART_TYPES = [
  { value: 'academic_round', label: 'Academic Round' },
  { value: 'intro', label: 'Intro' },
  { value: 'mood_check', label: 'Mood Check' },
  { value: 'ending', label: 'Ending' },
  { value: 'instruction_demo', label: 'Instruction Demo' }
] as const;

export type PartType = typeof PART_TYPES[number]['value'];

interface IPartTypeModalProps {
  editingPartIndex: number | null;
  editingPartType: PartType | "";
  onConfirmEdit: () => Promise<void>;
  onCancelEdit: () => void;
  onSelectPartType: (type: PartType) => void;
}

const PartTypeModal = ({ editingPartIndex, editingPartType, onConfirmEdit, onCancelEdit, onSelectPartType }: IPartTypeModalProps) => {
  return (
    <Modal
        title="Edit Part Type"
        open={editingPartIndex !== null}
        onOk={onConfirmEdit}
        onCancel={onCancelEdit}
        okText="Save"
        cancelText="Cancel"
      >
        <Select
          value={editingPartType}
          onChange={(value : any) => onSelectPartType(value)}
          placeholder="Select part type"
          className="w-full"
          autoFocus
        >
          {PART_TYPES.map(type => (
            <Select.Option key={type.value} value={type.value}>
              {type.label}
            </Select.Option>
          ))}
        </Select>
      </Modal>
  )
};

interface IAddPartModalProps {
  isOpen: boolean;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
  confirmLoading: boolean;
  addPartForm: FormInstance;
}

const AddPartModal = ({ isOpen, onConfirm, onCancel, confirmLoading, addPartForm }: IAddPartModalProps) => {
  return (
    <Modal
      title="Add New Part"
      open={isOpen}
      onOk={onConfirm}
      onCancel={onCancel}
      okText="Create Part"
      cancelText="Cancel"
      confirmLoading={confirmLoading}
      width={600}
    >
      <Form
        form={addPartForm}
        layout="vertical"
        initialValues={{
          type: 'academic_round'
        }}
      >
        <Form.Item
          label={`Content (Tips: Thêm \<cs\> ngăn cách giữa các phần để AI chia checkpoint chuẩn hơn)`}
          name="content"
          rules={[
            { required: true, message: 'Please enter the part content' },
            { min: 3, message: 'Content must be at least 3 characters long' }
          ]}
        >
          <Input.TextArea
            rows={4}
            placeholder="Enter the content for this part..."
            showCount
          />
        </Form.Item>
        <Form.Item
          label="Type"
          name="type"
          rules={[{ required: true, message: 'Please select a part type' }]}
        >
          <Select placeholder="Select part type">
            {PART_TYPES.map(type => (
              <Select.Option key={type.value} value={type.value}>
                {type.label}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  )
}

interface IDeletePartModal {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLoading: boolean;
  partTitle: string;
  partIndex: number;
}

const DeletePartModal = ({visible, onConfirm, onCancel, confirmLoading, partIndex, partTitle}: IDeletePartModal) => {
  return (
    <Modal
      title="Delete Part"
      open={visible}
      onOk={onConfirm}
      onCancel={onCancel}
      okText="Delete"
      cancelText="Cancel"
      okType="danger"
      confirmLoading={confirmLoading}
    >
      <p>
        Are you sure you want to delete "<strong>Part {partIndex}: {partTitle || 'Untitled'}</strong>"?
        This action cannot be undone.
      </p>
    </Modal>
  )
};

export {
  PartTypeModal,
  AddPartModal,
  DeletePartModal,
}

