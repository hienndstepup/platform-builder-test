import { Collapse, ConfigProvider, Input, Modal, Typography } from 'antd';
import React, { forwardRef, useImperativeHandle, useState } from 'react';
import Step1Table from './Step1Table';
import Step2Table from './Step2Table';
import Step3Table from './Step3Table';

import InteractionButtons, { InteractionButtonType } from './InteractionButtons';
import { DeletePartModal } from '../modals/PartModal';

const { TextArea } = Input;
const { Text } = Typography;

interface PartItemProps {
  part: {
    id: string;
    title: string;
    content: string;
    type: string;
    data: any; // Single data source for both step 2 and step 3
  };
  index: number;
  onContentChange: (content: string) => void;
  onEditTypeClick: () => void;
  onGenerateStep2Click: () => void;
  onGenerateStep3Click: () => void;
  onDataChange: (newData: any) => void; // Single data change handler
  onSavePart: (partId: string) => void;
  onDeletePart: (partId: string) => void;
  deletingPartId?: string | null;
  generatingStep2ForPart?: boolean;
  generatingStep3ForPart?: boolean;
  step3Ref?: React.RefObject<any>;
}

const PartItem = forwardRef<any, PartItemProps>(({
  part,
  index,
  generatingStep2ForPart,
  generatingStep3ForPart,
  step3Ref,
  onContentChange,
  onEditTypeClick,
  onGenerateStep2Click,
  onGenerateStep3Click,
  onDataChange,
  onSavePart,
  onDeletePart,
  deletingPartId,
}, ref) => {
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [step3ActiveKey, setStep3ActiveKey] = useState<string[]>([]);

  // Expose expandStep3 function to parent
  useImperativeHandle(ref, () => ({
    expandStep3: () => {
      return new Promise<void>((resolve) => {
        setStep3ActiveKey(['step3']);
        // Wait for next tick to ensure DOM is updated
        setTimeout(() => {
          resolve();
        }, 100);
      });
    }
  }));

  const handleDeleteClick = () => {
    setDeleteModalVisible(true);
  };

  const handleDeleteConfirm = () => {
    onDeletePart(part.id);
    setDeleteModalVisible(false);
  };

  const handleDeleteCancel = () => {
    setDeleteModalVisible(false);
  };

  const handleQC = async () => {
    const url = `http://103.253.20.30:9433/autoQC_part.html?partId=${part.id}`;
    const win = window.open(url, '_blank');
    if (win) {
      win.opener = null;
    }
  }

  const renderHeader = () => {
    return (
      <div className="flex justify-between items-center mb-6 p-4 bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-1 flex-wrap gap-3">
          <InteractionButtons
            onClick={onEditTypeClick}
            type={InteractionButtonType.EDIT_TYPE}
          />
          <InteractionButtons
            onClick={() => onSavePart(part.id)}
            type={InteractionButtonType.SAVE_PART}
          />
          <InteractionButtons
            onClick={handleDeleteClick}
            type={InteractionButtonType.DELETE_PART}
          />
          <div className='flex flex-1'></div>
          <InteractionButtons
            loading={generatingStep2ForPart}
            disabled={generatingStep2ForPart || generatingStep3ForPart}
            onClick={onGenerateStep2Click}
            type={InteractionButtonType.GENERATE_STEP2}
          />
          <InteractionButtons
            loading={generatingStep3ForPart}
            disabled={generatingStep2ForPart || generatingStep3ForPart}
            onClick={onGenerateStep3Click}
            type={InteractionButtonType.GENERATE_STEP3}
          />
          <InteractionButtons
            onClick={handleQC}
            loading={generatingStep3ForPart || generatingStep2ForPart}
            disabled={generatingStep2ForPart || generatingStep3ForPart}
            type={InteractionButtonType.QC}
          />
        </div>
      </div>
    )
  }

  const renderContent = () => {
    return (
      <div className="mb-6 p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-200/50 shadow-sm">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-1 h-6 bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full"></div>
          <Text className="font-semibold text-indigo-700 text-lg">Content Configuration
            <Text italic style={{color: '#4c4c4c', marginLeft: '12px'}}>{'Tips: Thêm <cs> ngăn cách giữa các phần để AI chia checkpoint chuẩn hơn'}</Text>
          </Text>
        </div>
        <TextArea
          rows={20}
          value={part.data.content}
          onChange={(e) => onContentChange(e.target.value)}
          placeholder="Enter content here"
          className="border-indigo-200 focus:border-indigo-400 focus:ring-indigo-400 rounded-lg shadow-sm"
        />
      </div>
    )
  }

  const renderStep1 = () => {
    return (
      <div className="mb-6">
        <Collapse
          className="bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl border border-blue-200/50 shadow-md"
          expandIcon={({ isActive }) => <div style={{color: 'white'}} className={`w-6 h-6 rounded-full bg-gradient-to-r from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold`}>1</div>}
          items={[
            {
              key: 'step1',
              label: <span className="font-semibold text-white-700 text-lg ml-3">Step 1</span>,
              className: "border-l-4 border-blue-400",
              children: (
                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                  <Step1Table
                    data={part.data}
                    onDataChange={onDataChange}
                  />
                </div>
              )
            }
          ]}
        />
      </div>
    )
  }

  const renderStep2 = () => {
    return (
      <div className="mb-6">
        <Collapse
          className="bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl border border-blue-200/50 shadow-md"
          expandIcon={({ isActive }) => <div style={{color: 'white'}} className={`w-6 h-6 rounded-full bg-gradient-to-r from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold`}>2</div>}
          items={[
            {
              key: 'step2',
              label: <span className="font-semibold text-white-700 text-lg ml-3">Checkpoints</span>,
              className: "border-l-4 border-blue-400",
              children: (
                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                  <Step2Table
                    data={part.data}
                    onDataChange={onDataChange}
                  />
                </div>
              )
            }
          ]}
        />
      </div>
    )
  }

  const renderStep3 = () => {
    return (
      <div className="mb-6">
        <Collapse
          className="bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl border border-blue-200/50 shadow-md"
          activeKey={step3ActiveKey}
          onChange={(keys) => setStep3ActiveKey(keys as string[])}
          expandIcon={({ isActive }) => <div style={{color: 'white'}} className={`w-6 h-6 rounded-full bg-gradient-to-r from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold`}>3</div>}
          items={[
            {
              key: 'step3',
              label: <span className="font-semibold text-white-700 text-lg ml-3">Pika Responses</span>,
              className: "border-l-4 border-blue-400",
              children: (
                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                  <Step3Table
                    ref={step3Ref}
                    data={part.data}
                    onDataChange={onDataChange}
                  />
                </div>
              )
            }
          ]}
        />
      </div>
    )
  }

  const renderDeleteModal = () => {
    return (
      <DeletePartModal
        visible={deleteModalVisible}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        confirmLoading={deletingPartId === part.id}
        partIndex={index + 1}
        partTitle={part.title}
      />
    )
  }

  return (
    <ConfigProvider
      theme={{
        components: {
          Table: {
            borderColor: '#DBE2F4',
            headerBg: '#CAD6F155',
            headerColor: '#000c5e',
            headerBorderRadius: 12,
          },
        },
      }}
    >
      <div className="mb-4 bg-gradient-to-br from-white via-gray-50 to-slate-50 border border-gray-200/50 rounded-2xl p-6 shadow-lg backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-indigo-500/5 rounded-2xl pointer-events-none"></div>
        <div className="relative z-10">
          {renderHeader()}
          {/* {renderContent()} */}
          {renderStep1()}
          {renderStep2()}
          {renderStep3()}
          {renderDeleteModal()}
        </div>
      </div>
    </ConfigProvider>
  );
});

PartItem.displayName = 'PartItem';

export default PartItem;

