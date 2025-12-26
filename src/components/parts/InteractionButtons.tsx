import { DeleteOutlined, EditOutlined, RightOutlined, SaveOutlined, LockOutlined } from "@ant-design/icons";
import { Button } from "antd";

interface IButtonsProps {
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  type: InteractionButtonType;
}

export enum InteractionButtonType {
  EDIT_TYPE = 'edit_type',
  SAVE_PART = 'save_part',
  DELETE_PART = 'delete_part',
  GENERATE_STEP2 = 'generate_step2',
  GENERATE_STEP3 = 'generate_step3',
  QC = 'qc',
}

const ButtonIcon: Record<InteractionButtonType, React.ReactNode> = {
  [InteractionButtonType.EDIT_TYPE]: <EditOutlined />,
  [InteractionButtonType.SAVE_PART]: <SaveOutlined />,
  [InteractionButtonType.DELETE_PART]: <DeleteOutlined />,
  [InteractionButtonType.GENERATE_STEP2]: <RightOutlined />,
  [InteractionButtonType.GENERATE_STEP3]: <RightOutlined />,
  [InteractionButtonType.QC]: <LockOutlined />,
}

const ButtonLabel: Record<InteractionButtonType, string> = {
  [InteractionButtonType.EDIT_TYPE]: 'Edit Type',
  [InteractionButtonType.SAVE_PART]: 'Save Part',
  [InteractionButtonType.DELETE_PART]: 'Delete Part',
  [InteractionButtonType.GENERATE_STEP2]: 'Generate Step 2',
  [InteractionButtonType.GENERATE_STEP3]: 'Generate Step 3',
  [InteractionButtonType.QC]: 'QC Part',
}

const ButtonColor: Record<InteractionButtonType, string> = {
  [InteractionButtonType.EDIT_TYPE]: '#64748b',
  [InteractionButtonType.SAVE_PART]: '#f97316',
  [InteractionButtonType.DELETE_PART]: '#ef4444',
  [InteractionButtonType.GENERATE_STEP2]: '#10b981',
  [InteractionButtonType.GENERATE_STEP3]: '#3b82f6',
  [InteractionButtonType.QC]: '#06b6d4',
}

const InteractionButtons = ({ onClick, loading = false, disabled = false, type }: IButtonsProps) => {
  return (
    <Button
      icon={ButtonIcon[type]}
      loading={loading}
      style={{
        border: `1px solid ${ButtonColor[type]}`,
        color: ButtonColor[type],
        background: 'white',
        fontWeight: '500',
        borderRadius: '8px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        transition: 'all 0.2s ease-in-out'
      }}
      onMouseEnter={(e) => {
        if (loading || disabled) return;
        e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)';
        e.currentTarget.style.transform = 'scale(1.05)';
      }}
      onMouseLeave={(e) => {
        if (loading || disabled) return;
        e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
        e.currentTarget.style.transform = 'scale(1)';
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (loading || disabled) return;
        onClick();
      }}
      disabled={disabled}
    >
      {ButtonLabel[type]}
    </Button>
  )
}

export default InteractionButtons;

