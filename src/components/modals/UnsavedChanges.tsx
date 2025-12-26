import { Button, Modal } from "antd";

interface IUnsavedChangesModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onDiscard: () => void;
  onSave: () => void;
  isLoading: boolean;
}

const UnsavedChangesModal = ({ isOpen, onCancel, onDiscard, onSave, isLoading }: IUnsavedChangesModalProps) => {
  return (
    <Modal
        title="Unsaved Changes"
        open={isOpen}
        onCancel={onCancel}
        footer={[
          <Button key="cancel" onClick={onCancel}>
            Cancel
          </Button>,
          <Button key="discard" type="default" danger onClick={onDiscard}>
            Discard Changes
          </Button>,
          <Button key="save" type="primary" onClick={onSave} loading={isLoading}>
            Save and Leave
          </Button>
        ]}
        maskClosable={false}
      >
        <p>You have unsaved changes that will be lost if you leave this page.</p>
        <p>Would you like to save your changes before leaving?</p>
      </Modal>
  )
}

export default UnsavedChangesModal;

