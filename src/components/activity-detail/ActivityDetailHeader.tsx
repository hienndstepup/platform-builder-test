import ActivityApi from '@/api/activity';
import { App, Badge, Button, Input, notification, Select, Typography } from 'antd';
import React, { useEffect, useState } from 'react';
import ManageButtons, { ManageButtonType } from './ManageButtons';

const { Title, Text } = Typography;

interface ActivityDetailHeaderProps {
  activityName: string;
  activityId: string;
  status: string;
  onBack: () => void;
  onNameChange: (name: string) => void;
  onStatusChange: (status: string) => void;
  handleSave: () => void;
  onExportSuccess: () => void;
  onExportError: () => void;
  botId: string | null;
  setBotId: (botId: string) => void;
  step3Refs: React.RefObject<any>[];
  partItemRefs: React.RefObject<any>[];
  parts: any[];
  onExpandAllParts: () => void;
  handleClone: () => void;
}

const ActivityDetailHeader: React.FC<ActivityDetailHeaderProps> = ({
  activityName,
  activityId,
  status,
  onBack,
  onNameChange,
  onStatusChange,
  handleSave,
  onExportSuccess,
  onExportError,
  botId,
  setBotId,
  step3Refs,
  partItemRefs,
  parts,
  onExpandAllParts,
  handleClone,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [tempName, setTempName] = useState(activityName);
  const [tempStatus, setTempStatus] = useState(status);

  let notificationApi;
  try {
    const app = App.useApp();
    notificationApi = app.notification;
  } catch (error) {
    notificationApi = notification;
  }

  // Update temp values when props change
  useEffect(() => {
    setTempName(activityName);
  }, [activityName]);

  useEffect(() => {
    setTempStatus(status);
  }, [status]);

  const statusOptions = [
    { value: 'init', label: 'Init' },
    { value: 'reviewed_1', label: 'Reviewed 1' },
    { value: 'reviewed_2', label: 'Reviewed 2' },
    { value: 'reviewed_3', label: 'Reviewed 3' },
  ];

  const handleNameClick = () => {
    setTempName(activityName);
    setIsEditingName(true);
  };

  const handleNameSave = () => {
    onNameChange(tempName);
    setIsEditingName(false);
  };

  const handleNameCancel = () => {
    setTempName(activityName);
    setIsEditingName(false);
  };

  const handleStatusClick = () => {
    setTempStatus(status);
    setIsEditingStatus(true);
  };

  const handleStatusChange = (value: string) => {
    setTempStatus(value);
    onStatusChange(value);
    setIsEditingStatus(false);
  };

  const handleStatusCancel = () => {
    setTempStatus(status);
    setIsEditingStatus(false);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'init':
        return 'default';
      case 'reviewed_1':
        return 'processing';
      case 'reviewed_2':
        return 'warning';
      case 'reviewed_3':
        return 'success';
      default:
        return 'default';
    }
  };

  const handleShareUrl = async (isContent: boolean) => {
    const page = isContent ? 'collab-content' : 'collab-preview';
    const shareUrl = `${window.location.origin}/${page}?activityId=${activityId}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      notificationApi.success({
        message: 'Collaboration URL Copied!',
        description: 'The collaborative preview for ' + (isContent ? 'content' : 'response') + ' URL has been copied to your clipboard.',
        placement: 'topRight',
        duration: 3,
        style: {
          width: 350,
          fontSize: '16px'
        }
      });
    } catch (error) {
      console.error('Failed to copy URL:', error);
      // Fallback for browsers that don't support clipboard API
      try {
        const textArea = document.createElement('textarea');
        textArea.value = shareUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);

        notificationApi.success({
          message: 'Collaboration URL Copied!',
          description: 'The collaborative preview for ' + (isContent ? 'content' : 'response') + ' URL has been copied to your clipboard.',
          placement: 'topRight',
          duration: 3,
          style: {
            width: 350,
            fontSize: '16px'
          }
        });
      } catch (fallbackError) {
        console.error('Fallback copy failed:', fallbackError);
        notificationApi.error({
          message: 'Copy Failed',
          description: 'Failed to copy URL to clipboard. Please copy manually from the address bar.',
          placement: 'topRight',
          duration: 5,
          style: {
            width: 350,
            fontSize: '16px'
          }
        });
      }
    }
  };

  const handleExport = async () => {
    let isError = false;
    try {
      // Step 1: Expand all parts first
      console.log('Expanding all parts...');
      onExpandAllParts();

      // Step 2: Expand all step3 sections within each part
      console.log('Expanding all step3 sections...');
      const expansionPromises = partItemRefs.map(async (ref, index) => {
        if (ref.current && typeof ref.current.expandStep3 === 'function') {
          await ref.current.expandStep3();
        }
      });

      // Wait for all expansions to complete
      await Promise.all(expansionPromises);
      console.log('All expansions completed');

      // Step 3: Wait a bit more to ensure DOM is fully updated
      await new Promise(resolve => setTimeout(resolve, 200));

      // Step 4: Now run validation on all step3 refs
      console.log('Running validation on all step3 refs...');
      for (const ref of step3Refs) {
        // Check if ref.current exists before calling handleValidatePart
        if (ref.current && typeof ref.current.handleValidatePart === 'function') {
          const _isError = await ref.current.handleValidatePart();
          if (_isError) {
            isError = true;
          }
        }
      }
      console.log('Validation completed');

    } catch (error) {
      console.error('Error during export process:', error);
    }

    if (isError) {
      notificationApi.error({
        message: 'Validation Failed',
        description: 'Validation failed. Please fix the errors and try again.',
        placement: 'topRight',
        duration: 5,
      });
    }
    else {
      try {
        await handleSave();
        try {
          const result = await ActivityApi.exportActivity(activityId);

          if (result.data && result.data.bot_id) {
            setBotId(result.data.bot_id);
            onExportSuccess();
          } else {
            onExportError();
          }
        } catch (exportError) {
          console.error('Error during export API call:', exportError);
          onExportError();
        }
      } catch (saveError) {
        console.error('Error during save process:', saveError);
        notificationApi.error({
          message: 'Save Failed',
          description: 'Failed to save activity before export. Please try again.',
          placement: 'topRight',
          duration: 5,
        });
        return;
      }
    }
  };

  const handleQC = async () => {
    const url = 'http://103.253.20.30:9433/autoQC_part.html';
    const win = window.open(url, '_blank');
    if (win) {
      win.opener = null;
    }
  }

  const renderActivityName = () => {
    if (isEditingName) {
      return (
        <div className="flex items-center gap-2">
          <Input
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            onPressEnter={handleNameSave}
            onBlur={handleNameSave}
            autoFocus
            className="max-w-xs"
          />
          <Button size="small" type="primary" onClick={handleNameSave}>
            Save
          </Button>
          <Button size="small" onClick={handleNameCancel}>
            Cancel
          </Button>
        </div>
      )
    }
    else {
      return (
        <Title
          level={3}
          className="!m-0 flex items-center gap-2 shrink-0 cursor-pointer hover:text-transparent hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600 hover:bg-clip-text transition-all duration-300 font-bold"
          onClick={handleNameClick}
          title="Click to edit"
          style={{ fontSize: '1.5rem' }}
        >
          {activityName}
        </Title>
      )
    }
  }

  const renderStatus = () => {
    if (isEditingStatus) {
      return (
        <Select
          value={tempStatus}
          onChange={handleStatusChange}
          options={statusOptions}
          autoFocus
          open={isEditingStatus}
          onBlur={handleStatusCancel}
          className="min-w-32"
        />
      )
    }
    else {
      return (
        <div
          className="shrink-0 bg-gradient-to-r from-white to-gray-50 border border-gray-200 rounded-xl p-3 cursor-pointer hover:from-blue-50 hover:to-purple-50 hover:border-blue-300 transition-all duration-200 shadow-sm hover:shadow-md"
          onClick={handleStatusClick}
          title="Click to edit"
        >
          <Badge
            status={getStatusColor(status)}
            text={statusOptions.find(opt => opt.value === status)?.label || status}
            className="font-medium"
          />
        </div>
      )
    }
  }

  const renderInformation = () => {
    return (
      <div className="flex gap-2 flex-col">
        <div className='flex flex-row items-center gap-6'>
          <ManageButtons
            onClick={onBack}
            type={ManageButtonType.BACK}
          />
          {renderActivityName()}
          {renderStatus()}
        </div>
        <div className="flex flex-col bg-gradient-to-br from-slate-50 to-slate-100 p-3 rounded-lg border border-slate-200 shadow-sm">
          <Text type="secondary" className="shrink-0 text-xs font-medium text-slate-600">ID: <span className="font-mono text-slate-800">{activityId}</span></Text>
          <Text type="secondary" className="shrink-0 text-xs font-medium text-slate-600">Bot ID: <span className="font-mono text-slate-800">{botId || 'N/A'}</span></Text>
        </div>
      </div>
    )
  }

  const renderButtons = () => {
    return (
      <div className="flex flex-col items-center gap-3 ml-auto">
        <div className="flex items-center gap-3 ml-4">
        <ManageButtons
          onClick={handleExport}
          type={ManageButtonType.EXPORT}
        />

        <ManageButtons
          onClick={handleClone}
          type={ManageButtonType.DUPLICATE}
        />
        <ManageButtons
          onClick={handleQC}
          type={ManageButtonType.QC}
        />
        </div>
        <div className="flex items-center gap-3 ml-4">
        <ManageButtons
          onClick={() => handleShareUrl(true)}
          type={ManageButtonType.SHARE_CONTENT}
        />
        <ManageButtons
          onClick={() => handleShareUrl(false)}
          type={ManageButtonType.SHARE_RESPONSE}
          disabled={status !== 'reviewed_3' && status !== 'reviewed_2'}
        />

        </div>
        
      </div>
    )
  }

  return (
    <div className="flex items-center mb-6 bg-gradient-to-r from-white via-blue-50 to-purple-50 p-6 rounded-2xl shadow-lg border border-white/50 backdrop-blur-sm relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-indigo-500/5 rounded-2xl pointer-events-none"></div>
      <div className="flex items-center w-full relative z-10">
        {renderInformation()}
        {renderButtons()}
      </div>
    </div>
  );
};

export default ActivityDetailHeader;

