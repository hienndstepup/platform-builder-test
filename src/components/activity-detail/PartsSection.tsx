import { CaretRightOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Badge, Button, Collapse, Input, Switch, Typography } from 'antd';
import React, { useState } from 'react';
import PartItem from '../parts/PartItem';
import HeaderButtons, { HeaderButtonType } from '../parts/HeaderButtons';
const { Title } = Typography;

// Part types constants for displaying labels
const PART_TYPE_LABELS: Record<string, string> = {
  'academic_round': 'Academic Round',
  'intro': 'Intro',
  'mood_check': 'Mood Check',
  'ending': 'Ending',
  'instruction_demo': 'Instruction Demo'
};

const getPartTypeLabel = (type: string): string => {
  return PART_TYPE_LABELS[type] || type;
};

interface PartsSectionProps {
  parts: {
    id: string;
    title: string;
    content: string;
    type: string;
    data: any;
  }[];
  activeKey: string[];
  mode?: 'normal' | 'strict';
  onCollapseChange: (keys: string[]) => void;
  onAddPart: () => void;
  onGenerateStep1: () => void;
  onGenerateStep2: () => void;
  onGenerateStep3: () => void;
  onGenerateAll: () => void;
  onEditPartType: (index: number) => void;
  onGenerateStepForPart: (step: number, index: number) => void;
  onPartTitleChange: (index: number, title: string) => void;
  onPartContentChange: (index: number, content: string) => void;
  onPartDataChange: (index: number, data: any) => void;
  onSavePart: (partId: string) => void;
  onDeletePart: (partId: string) => void;
  onModeChange?: (mode: 'normal' | 'strict') => void;
  generatingStep1?: boolean;
  generatingStep2?: boolean;
  generatingStep3?: boolean;
  generatingAll?: boolean;
  generatingStep2ForPart?: boolean;
  generatingStep3ForPart?: boolean;
  deletingPartId?: string | null;
  step3Refs?: React.RefObject<any>[];
  partItemRefs?: React.RefObject<any>[];
}

const PartsSection: React.FC<PartsSectionProps> = ({
  parts,
  activeKey,
  mode = 'normal',
  onCollapseChange,
  onAddPart,
  onGenerateStep1,
  onGenerateStep2,
  onGenerateStep3,
  onGenerateAll,
  onEditPartType,
  onGenerateStepForPart,
  onPartTitleChange,
  onPartContentChange,
  onPartDataChange,
  onSavePart,
  onDeletePart,
  onModeChange,
  generatingStep1 = false,
  generatingStep2 = false,
  generatingStep3 = false,
  generatingAll = false,
  generatingStep2ForPart = false,
  generatingStep3ForPart = false,
  deletingPartId = null,
  step3Refs = [],
  partItemRefs = [],
}) => {
  const [editingPartIndex, setEditingPartIndex] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');

  const isGenerating = generatingStep1 || generatingStep2 || generatingStep3 || generatingAll || generatingStep2ForPart || generatingStep3ForPart;

  const handleTitleClick = (index: number, currentTitle: string) => {
    setEditingPartIndex(index);
    setEditingTitle(currentTitle);
  };

  const handleTitleSave = (index: number) => {
    if (editingTitle.trim() !== '') {
      onPartTitleChange(index, editingTitle.trim());
    }
    setEditingPartIndex(null);
    setEditingTitle('');
  };

  const handleTitleCancel = () => {
    setEditingPartIndex(null);
    setEditingTitle('');
  };

  const handleTitleKeyPress = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'Enter') {
      handleTitleSave(index);
    } else if (e.key === 'Escape') {
      handleTitleCancel();
    }
  };

  const renderHeaderButtons = () => {
    return (
      <div className="flex gap-3">
        <HeaderButtons
          onClick={onGenerateStep1}
          loading={generatingStep1}
          disabled={isGenerating}
          type={HeaderButtonType.GENERATE_STEP1}
        />
        <HeaderButtons
          onClick={onGenerateStep2}
          loading={generatingStep2}
          disabled={isGenerating}
          type={HeaderButtonType.GENERATE_STEP2}
        />
        <HeaderButtons
          onClick={onGenerateStep3}
          loading={generatingStep3}
          disabled={isGenerating}
          type={HeaderButtonType.GENERATE_STEP3}
        />
        <HeaderButtons
          onClick={onGenerateAll}
          loading={generatingAll}
          disabled={isGenerating}
          type={HeaderButtonType.GENERATE_ALL}
        />
      </div>
    )
  }

  const renderHeader = () => {
    return (
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full"></div>
            <Title level={3} className="mb-0 bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent font-bold">Parts Management</Title>
          </div>
          <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-xl p-3 border border-blue-200/50 shadow-md">
            <span className="text-sm font-medium text-blue-700">Generation Mode:</span>
            <Switch
              size="default"
              checked={mode === 'strict'}
              onChange={(checked) => {
                const newMode = checked ? 'strict' : 'normal';
                onModeChange?.(newMode);
              }}
              checkedChildren="Strict"
              unCheckedChildren="Normal"
            />
          </div>
        </div>
        {renderHeaderButtons()}
      </div>
    )
  }

  const renderPartTitle = (index: number, part: any) => {
    return (
      <div className="flex flex-1 items-center gap-3 p-2">
        <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md">
          {index + 1}
        </div>
        <div className="flex flex-col items-start">
          {
            editingPartIndex === index ? (
              <Input
                value={editingTitle}
                onChange={(e) => setEditingTitle(e.target.value)}
                onBlur={() => handleTitleSave(index)}
                onKeyDown={(e) => handleTitleKeyPress(e, index)}
                autoFocus
                placeholder="Untitled"
                size="small"
              />
            ) : (
              <span
                className="font-semibold text-base cursor-pointer hover:text-blue-600 transition-colors duration-200"
                onClick={(e : any) => {
                  e.stopPropagation();
                  handleTitleClick(index, part.data?.title || part.title || 'Untitled')
                }}
                title="Click to edit title"
              >
                {(part.data?.title || part.title || '').trim() !== '' ? (part.data?.title || part.title) : 'Untitled'}
                <EditOutlined className="text-gray-500 ml-1"/>
              </span>
            )
          }
          <div className="text-sm text-gray-500 italic">
            {part.data?._id || part.id}
          </div>
        </div>
        <Badge
          count={getPartTypeLabel(part.data?.type || part.type)}
          style={{
            background: 'linear-gradient(135deg, #9068ed, #6899ed)',
            color: 'white',
            fontSize: '14px',
            fontWeight: '600',
            height: '40px',
            lineHeight: '40px',
            borderRadius: '11px',
            padding: '0 10px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
        />
      </div>
    )
  }


  const renderPartList = () => {
    // Only render first part for performance testing
    const partsToRender = parts.length > 0 ? [parts[0]] : [];
    
    return (
      <Collapse
        bordered={false}
        expandIcon={({ isActive }) => <CaretRightOutlined rotate={isActive ? 90 : 0} className="text-blue-600" />}
        className="bg-white/80 backdrop-blur-sm mb-6 rounded-xl shadow-md border border-white/50"
        activeKey={activeKey}
        onChange={(keys) => onCollapseChange(keys as string[])}
        items={partsToRender.map((part, index) => ({
          key: part.id,
          label: renderPartTitle(index, part),
          children: (
            <PartItem
              ref={partItemRefs[index]}
              part={part}
              index={index}
              generatingStep2ForPart={generatingStep2ForPart}
              generatingStep3ForPart={generatingStep3ForPart}
              step3Ref={step3Refs[index]}
              onContentChange={(content) => onPartContentChange(index, content)}
              onEditTypeClick={() => onEditPartType(index)}
              onGenerateStep2Click={() => onGenerateStepForPart(2, index)}
              onGenerateStep3Click={() => onGenerateStepForPart(3, index)}
              onDataChange={(data) => onPartDataChange(index, data)}
              onSavePart={onSavePart}
              onDeletePart={onDeletePart}
              deletingPartId={deletingPartId}
            />
          ),
          className: "mb-4 border-l-4 border-gradient-to-b from-blue-100 to-indigo-100 bg-gradient-to-r from-blue-50/30 to-indigo-50/30 rounded-lg shadow-sm"
        }))}
      />
    )
  }

  const renderAddPartButton = () => {
    return (
      <Button
        onClick={onAddPart}
        icon={<PlusOutlined />}
        size="large"
        className="w-full py-4 text-lg"
        style={{
          background: 'white',
          border: '1px solid #06b6d4',
          color: '#06b6d4',
          fontWeight: '500',
          borderRadius: '12px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
          transition: 'all 0.2s ease-in-out'
        }}
      >
        Add New Part
      </Button>
    )
  }

  return (
    <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6 rounded-2xl border border-blue-200/50 shadow-lg relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-400/5 via-indigo-400/5 to-purple-400/5 rounded-2xl pointer-events-none"></div>
      <div className="relative z-10">
        {renderHeader()}
        {renderPartList()}
        {renderAddPartButton()}
      </div>
    </div>
  );
};

export default PartsSection;

