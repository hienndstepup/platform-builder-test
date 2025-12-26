import { ExportOutlined, ShareAltOutlined, DiffOutlined, LockOutlined, ArrowLeftOutlined, SaveOutlined } from "@ant-design/icons";
import { Button } from "antd";

interface IButtonsProps {
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  type: ManageButtonType;
}

export enum ManageButtonType {
  BACK = 'back',
  EXPORT = 'export',
  SHARE_CONTENT = 'share_content',
  SHARE_RESPONSE = 'share_response',
  DUPLICATE = 'duplicate',
  QC = 'qc',
  SAVE = 'save',
}

const ButtonIcon: Record<ManageButtonType, React.ReactNode> = {
  [ManageButtonType.BACK]: <ArrowLeftOutlined />,
  [ManageButtonType.EXPORT]: <ExportOutlined />,
  [ManageButtonType.SHARE_CONTENT]: <ShareAltOutlined />,
  [ManageButtonType.SHARE_RESPONSE]: <ShareAltOutlined />,
  [ManageButtonType.DUPLICATE]: <DiffOutlined />,
  [ManageButtonType.QC]: <LockOutlined />,
  [ManageButtonType.SAVE]: <SaveOutlined />,
}

const ButtonLabel: Record<ManageButtonType, string> = {
  [ManageButtonType.BACK]: 'Back',
  [ManageButtonType.EXPORT]: 'Export',
  [ManageButtonType.SHARE_CONTENT]: 'Share Content',
  [ManageButtonType.SHARE_RESPONSE]: 'Share Response',
  [ManageButtonType.DUPLICATE]: 'Duplicate',
  [ManageButtonType.QC]: 'QC',
  [ManageButtonType.SAVE]: 'Save Activity',
}

const ButtonColor: Record<ManageButtonType, string> = {
  [ManageButtonType.BACK]: '#000000',
  [ManageButtonType.EXPORT]: '#10b981',
  [ManageButtonType.SHARE_CONTENT]: '#3b82f6',
  [ManageButtonType.SHARE_RESPONSE]: '#06b6d4',
  [ManageButtonType.DUPLICATE]: '#a855f7',
  [ManageButtonType.QC]: '#64748b',
  [ManageButtonType.SAVE]: '#f97316',
}

const HeaderButtons = ({ onClick, loading = false, disabled = false, type }: IButtonsProps) => {
  return (
    <Button
      icon={ButtonIcon[type]}
      onClick={onClick}
      loading={loading}
      disabled={disabled}
      size="large"
      title="Share collaborative preview URL"
      style={{
        background: 'white',
        border: `1px solid ${disabled ? '#ccc' : ButtonColor[type]}`,
        color: disabled ? '#ccc' : ButtonColor[type],
        fontWeight: '500',
        borderRadius: '12px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        transition: 'all 0.2s ease-in-out'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
        e.currentTarget.style.transform = 'scale(1.05)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)';
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
      {ButtonLabel[type]}
    </Button>
  )
}

export default HeaderButtons;

