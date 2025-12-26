import { CaretRightOutlined } from '@ant-design/icons';
import { Checkbox, Collapse, Form, Input, Typography } from 'antd';
import React, { useRef } from 'react';
import ManageButtons, { ManageButtonType } from './ManageButtons';

const { Title } = Typography;
const { TextArea } = Input;

interface ResponseConfig {
  false_behaviour: string;
  true_behaviour: string;
  false_callback: string;
}

interface RetriesConfig {
  max_failed_callback: string;
  max_failed_false: string;
  max_failed_link: string;
  max_failed_silence: string;
}

interface ActivitySectionProps {
  activityTemplate: {
    content: string;
    has_demo_instruction: boolean;
    retries_config: RetriesConfig;
    response_config: ResponseConfig;
  };
  activityCreativeConcept: string;
  activityLearningMaterial: string;
  onTemplateChange: {
    onContentChange: (content: string) => void;
    onHasDemoInstructionChange: (has_demo_instruction: boolean) => void;
    onRetriesConfigChange: (config: RetriesConfig) => void;
    onResponseConfigChange: (config: ResponseConfig) => void;
  };
  onSomethingChange: () => void;
  onCreativeConceptChange: (value: string) => void;
  onLearningMaterialChange: (value: string) => void;
  onSave: () => void;
  isSaving?: boolean;
}

const ActivitySection: React.FC<ActivitySectionProps> = ({
  activityTemplate,
  activityCreativeConcept,
  activityLearningMaterial,
  onTemplateChange,
  onSomethingChange,
  onCreativeConceptChange,
  onLearningMaterialChange,
  onSave,
  isSaving = false
}) => {
  const {
    onContentChange = () => {},
    onHasDemoInstructionChange = () => {},
    onRetriesConfigChange = () => {},
    onResponseConfigChange = () => {}
  } = onTemplateChange || {};

  const content = useRef<string>('');
  const creativeConcept = useRef<string>('');
  const learningMaterial = useRef<string>('');

  const renderHeader = () => {
    return (
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-1 h-8 bg-gradient-to-b from-indigo-500 to-cyan-600 rounded-full"></div>
          <Title level={3} className="!mb-0 bg-gradient-to-r from-orange-600 to-amber-700 bg-clip-text text-transparent font-bold">Activity Configuration</Title>
        </div>
        <ManageButtons
          onClick={onSave}
          type={ManageButtonType.SAVE}
          loading={isSaving}
          disabled={isSaving}
        />
      </div>
    )
  }

  const renderSectionTitle = (title: string) => {
    return (
      <span className="font-semibold text-[#000000] flex items-center gap-2">
        <div className="w-3 h-3 bg-gradient-to-r from-indigo-400 to-cyan-500 rounded-full"></div>
        {title}
      </span>
    )
  }

  const renderTemplateConfiguration = () => {
    return (
      <Form layout="vertical">
        <Form.Item>
          <Checkbox
            onClick={(e) => e.stopPropagation()}
            checked={activityTemplate.has_demo_instruction}
            onChange={(e) => onHasDemoInstructionChange(e.target.checked)}
          >
            Has Demo Instruction?
          </Checkbox>
        </Form.Item>
        <Form.Item>
          <TextArea
            rows={4}
            defaultValue={activityTemplate.content}
            onChange={(e) => {
              content.current = (e.target.value)
              onSomethingChange()
            }}
            onBlur={() => onContentChange(content.current)}
            placeholder="Enter template content here"
          />
        </Form.Item>
      </Form>
    )
  }

  const renderCreativeConcept = () => {
    return (
      <Form layout="vertical">
        <Form.Item>
          <TextArea
            rows={4}
            defaultValue={activityCreativeConcept}
            onChange={(e) => {
              creativeConcept.current = (e.target.value)
              onSomethingChange()
            }}
            onBlur={() => onCreativeConceptChange(creativeConcept.current)}
            placeholder="Enter creative concept details here"
          />
        </Form.Item>
      </Form>
    )
  }

  const renderLearningMaterial = () => {
    return (
      <Form layout="vertical">
        <Form.Item>
          <TextArea
            rows={4}
            defaultValue={activityLearningMaterial}
            onChange={(e) => {
              learningMaterial.current = (e.target.value)
              onSomethingChange()
            }}
            onBlur={() => onLearningMaterialChange(learningMaterial.current)}
            placeholder="Enter learning material details here"
          />
        </Form.Item>
      </Form>
    )
  }

  const renderContent = () => {
    return (
      <Collapse
        bordered={false}
        expandIcon={({ isActive }) => <CaretRightOutlined rotate={isActive ? 90 : 0} className="text-orange-600" />}
        className="bg-white/80 backdrop-blur-sm rounded-xl shadow-md border border-white/50"
        items={[
          {
            key: "template",
            label: renderSectionTitle('Template Configuration'),
            className: "mb-3 border-l-4 border-indigo-400 bg-gradient-to-r from-indigo-50/50 to-cyan-50/50 rounded-lg",
            children: renderTemplateConfiguration()
          },
          {
            key: "creative",
            label: renderSectionTitle('Creative Concept'),
            className: "mb-3 border-l-4 border-indigo-400 bg-gradient-to-r from-indigo-50/50 to-cyan-50/50 rounded-lg",
            children: renderCreativeConcept()
          },
          {
            key: "learning",
            label: renderSectionTitle('Learning Material'),
            className: "mb-3 border-l-4 border-indigo-400 bg-gradient-to-r from-indigo-50/50 to-cyan-50/50 rounded-lg",
            children: renderLearningMaterial()
          }
        ]}
      />
    )
  }

  return (
    <div className="mb-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6 rounded-2xl border border-cyan-200/50 shadow-lg relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-400/5 via-indigo-400/5 to-purple-400/5 rounded-2xl pointer-events-none"></div>
      <div className="relative z-10">
        {renderHeader()}
        {renderContent()}
      </div>
    </div>
  );
};

export default ActivitySection;

