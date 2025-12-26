import { RightOutlined } from "@ant-design/icons";
import { Button } from "antd";

interface IButtonsProps {
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  type: HeaderButtonType;
}

export enum HeaderButtonType {
  GENERATE_STEP1 = 'generate_step1',
  GENERATE_STEP2 = 'generate_step2',
  GENERATE_STEP3 = 'generate_step3',
  GENERATE_ALL = 'generate_all',
}

const ButtonIcon: Record<HeaderButtonType, React.ReactNode> = {
  [HeaderButtonType.GENERATE_STEP1]: <RightOutlined />,
  [HeaderButtonType.GENERATE_STEP2]: <RightOutlined />,
  [HeaderButtonType.GENERATE_STEP3]: <RightOutlined />,
  [HeaderButtonType.GENERATE_ALL]: <RightOutlined />,
}

const ButtonLabel: Record<HeaderButtonType, string> = {
  [HeaderButtonType.GENERATE_STEP1]: 'Generate Step 1',
  [HeaderButtonType.GENERATE_STEP2]: 'Generate Step 2',
  [HeaderButtonType.GENERATE_STEP3]: 'Generate Step 3',
  [HeaderButtonType.GENERATE_ALL]: 'Generate All',
}

const ButtonColor: Record<HeaderButtonType, string> = {
  [HeaderButtonType.GENERATE_STEP1]: '#10b981',
  [HeaderButtonType.GENERATE_STEP2]: '#3b82f6',
  [HeaderButtonType.GENERATE_STEP3]: '#06b6d4',
  [HeaderButtonType.GENERATE_ALL]: '#a855f7',
}

const HeaderButtons = ({ onClick, loading, disabled, type }: IButtonsProps) => {
  return (
    <Button
      onClick={onClick}
      loading={loading}
      icon={!loading && ButtonIcon[type]}
      disabled={disabled}
      size="large"
      style={{
        background: 'white',
        border: `1px solid ${ButtonColor[type]}`,
        color: ButtonColor[type],
        fontWeight: '500',
        borderRadius: '12px',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        transition: 'all 0.2s ease-in-out'
      }}
      onMouseEnter={(e) => {
        if (!loading && !disabled) {
          e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
          e.currentTarget.style.transform = 'scale(1.05)';
        }
      }}
      onMouseLeave={(e) => {
        if (!loading && !disabled) {
          e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)';
          e.currentTarget.style.transform = 'scale(1)';
        }
      }}
    >
      {ButtonLabel[type]}
    </Button>
  )
}

export default HeaderButtons;

