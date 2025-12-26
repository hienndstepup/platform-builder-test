import ActivityApi from '@/api/activity';
import PartApi from '@/api/part';
import { App, Card, Form, notification } from 'antd';
import { NotificationInstance } from 'antd/es/notification/interface';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import CloneActivityModal from '../modals/CloneActivityModal';
import { AddPartModal, PartType, PartTypeModal } from '../modals/PartModal';
import UnsavedChangesModal from '../modals/UnsavedChanges';
import { notiAddPartError, notiAddPartSuccess } from '../notifications/addPart';
import { notiCloneActivityError, notiCloneActivitySuccess } from '../notifications/cloneActivity';
import { notiDeletePartError, notiDeletePartSuccess } from '../notifications/deletePart';
import { notiExportError, notiExportSuccess } from '../notifications/exportActivity';
import { notiGenerateAllSuccess, notiGenerateStep2Error, notiGenerateStep2Success, notiGenerateStep3Error, notiGenerateStep3Success } from '../notifications/generateAll';
import { notiGenerateStep1AllError, notiGenerateStep1AllSuccess, notiGenerateStep2AllSuccess, notiGenerateStep3AllSuccess, notiGenerateStepAllError } from '../notifications/generateStepAll';
import { notiGenerateStep2PartError, notiGenerateStep2PartSuccess, notiGenerateStep3PartError, notiGenerateStep3PartSuccess } from '../notifications/generateStepPart';
import { notiSaveActivityError, notiSaveActivitySuccess } from '../notifications/saveActivity';
import { notiSavePartError, notiSavePartSuccess } from '../notifications/savePart';
import ActivityDetailHeader from './ActivityDetailHeader';
import ActivitySection from './ActivitySection';
import PartsSection from './PartsSection';

interface IActivityDetailProps {
  activity: {
    id: string;
    name: string;
    template?: any;
    creative_concept?: string;
    learning_material?: string;
  };
  returnToList: () => void;
  switchToActivity: (activityId: string) => void;
}

type Part = {
  id: string;
  title: string;
  content: string;
  type: PartType;
  data: any;
}

const ActivityDetail = ({ activity, returnToList, switchToActivity }: IActivityDetailProps) => {
  let notificationApi : NotificationInstance;
  try {
    const app = App.useApp();
    notificationApi = app.notification;
  } catch (error) {
    notificationApi = notification;
  }

  const hasUnsavedActivityChanges = useRef<boolean>(false);
  const hasUnsavedPartsChanges = useRef<boolean[]>([]);

  const [activityName, setActivityName] = useState<string>(activity.name || "Untitled");
  const [activityTemplate, setActivityTemplate] = useState<any>(activity.template || {});
  const [activityCreativeConcept, setActivityCreativeConcept] = useState<string>(activity.creative_concept || "");
  const [activityLearningMaterial, setActivityLearningMaterial] = useState<string>(activity.learning_material || "");
  const [activityStatus, setActivityStatus] = useState<string>("loading");
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [botId, setBotId] = useState<string | null>(null);

  const [parts, setParts] = useState<Part[]>([]);
  const [activeKey, setActiveKey] = useState<string[]>([]);
  const [editingPartIndex, setEditingPartIndex] = useState<number | null>(null);
  const [editingPartType, setEditingPartType] = useState<PartType | "">("");

  const [addPartModalVisible, setAddPartModalVisible] = useState<boolean>(false);
  const [addPartForm] = Form.useForm();
  const [cloneActivityModalVisible, setCloneActivityModalVisible] = useState<boolean>(false);
  const [cloneActivityForm] = Form.useForm();
  const [creatingPart, setCreatingPart] = useState<boolean>(false);
  const [cloningActivity, setCloningActivity] = useState<boolean>(false);

  const [generatingStep1, setGeneratingStep1] = useState<boolean>(false);
  const [generatingStep2, setGeneratingStep2] = useState<boolean>(false);
  const [generatingStep3, setGeneratingStep3] = useState<boolean>(false);
  const [generatingAll, setGeneratingAll] = useState<boolean>(false);

  const [generatingStep2ForPart, setGeneratingStep2ForPart] = useState<boolean>(false);
  const [generatingStep3ForPart, setGeneratingStep3ForPart] = useState<boolean>(false);

  const [deletingPartId, setDeletingPartId] = useState<string | null>(null);

  const [mode, setMode] = useState<'normal' | 'strict'>('strict');

  const [showUnsavedChangesModal, setShowUnsavedChangesModal] = useState<boolean>(false);

  const [step3Refs, setStep3Refs] = useState<React.RefObject<any>[]>([]);
  const [partItemRefs, setPartItemRefs] = useState<React.RefObject<any>[]>([]);

  const fetchActivityDetail = async (activityId: string) => {
    const response = await ActivityApi.getActivityDetail(activityId);
    setBotId(response.data.bot_id || 'N/A');
    setActivityName(response.data.name || "Untitled");
    setActivityTemplate(response.data.template);
    setActivityCreativeConcept(response.data.creative_concept);
    setActivityLearningMaterial(response.data.learning_material);
    setActivityStatus(response.data.status || "draft");

    const parsedMap = response.data.parts.map((part: any) => {
      return {
        id: part._id,
        title: part.title,
        content: part.content,
        type: part.type || 'academic_round',
        data: part
      }
    });

    setParts(parsedMap);
    setActiveKey(parsedMap.map((part: any) => part.id));

    const step3Refs = parsedMap.map((part: any) => React.createRef());
    setStep3Refs(step3Refs);

    const partItemRefs = parsedMap.map((part: any) => React.createRef());
    setPartItemRefs(partItemRefs);

    hasUnsavedActivityChanges.current = false;
    hasUnsavedPartsChanges.current = parsedMap.map(() => false);
  }

  useEffect(() => {
    fetchActivityDetail(activity.id);
  }, [activity]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedActivityChanges.current || hasUnsavedPartsChanges.current.some(change => change)) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return 'You have unsaved changes. Are you sure you want to leave?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const handleBackClick = () => {
    if (hasUnsavedActivityChanges.current || hasUnsavedPartsChanges.current.some(change => change)) {
      setShowUnsavedChangesModal(true);
    } else {
      returnToList();
    }
  };

  const handleDiscardChanges = () => {
    setShowUnsavedChangesModal(false);
    hasUnsavedActivityChanges.current = false;
    hasUnsavedPartsChanges.current = hasUnsavedPartsChanges.current.map(() => false);
    returnToList();
  };

  const handleSaveAndLeave = async () => {
    try {
      await handleSave();
      setShowUnsavedChangesModal(false);
      returnToList();
    } catch (error) {
      console.error('Failed to save before leaving:', error);
    }
  };

  const handleCancelLeave = () => {
    setShowUnsavedChangesModal(false);
  };

  const handleActivityNameChange = (name: string) => {
    setActivityName(name);
    hasUnsavedActivityChanges.current = true;
  };

  const handleActivityStatusChange = (status: string) => {
    setActivityStatus(status);
    hasUnsavedActivityChanges.current = true;
  };

  const handleActivityCreativeConceptChange = (concept: string) => {
    setActivityCreativeConcept(concept);
    hasUnsavedActivityChanges.current = true;
  };

  const handleActivityLearningMaterialChange = (material: string) => {
    setActivityLearningMaterial(material);
    hasUnsavedActivityChanges.current = true;
  };

  const handleAddPart = () => {
    setAddPartModalVisible(true);
  };

  const handleAddPartModalOk = async () => {
    try {
      const values = await addPartForm.validateFields();
      setCreatingPart(true);

      const response = await PartApi.createPart(activity.id, values.type, values.content);

      if (response.data) {
        const newPart: Part = {
          id: response.data.id || response.data._id,
          title: response.data.title,
          content: response.data.content,
          type: response.data.type || values.type,
          data: response.data || {}
        };

        setParts([...parts, newPart]);
        notiAddPartSuccess(notificationApi);

        setAddPartModalVisible(false);
        addPartForm.resetFields();
      }
    } catch (error) {
      console.error('Error creating part:', error);
      notiAddPartError(notificationApi);
    } finally {
      setCreatingPart(false);
    }
  };

  const handleAddPartModalCancel = () => {
    setAddPartModalVisible(false);
    addPartForm.resetFields();
  };

  const handleCloneActivityModalOk = async () => {
    const values = await cloneActivityForm.validateFields();
    await handleSave();
    setCloningActivity(true);

    try {
      const response = await ActivityApi.cloneActivity(activity.id, values.type);
      setCloneActivityModalVisible(false);
      if (response.data.activity_id) {
        notiCloneActivitySuccess(
          notificationApi,
          response.data.activity_id,
          () => switchToActivity(response.data.activity_id)
        )
      }
    }
    catch (error) {
      console.error('Error cloning activity', error);
      notiCloneActivityError(notificationApi, activity.id)
    }
    finally {
      addPartForm.resetFields();
      setCloningActivity(false);
    }
  }

  const handleCloneActivityModalCancel = async () => {
    setCloneActivityModalVisible(false);
    cloneActivityForm.resetFields();
  }

  const generateStep = async (step: number) => {
    await handleSave();
    try {
      if (step === 1) {
        if (activityCreativeConcept.trim() === '' || activityLearningMaterial.trim() === '' || activityTemplate.content.trim() === '') {
          notiGenerateStep1AllError(notificationApi, true);
          return;
        }
        setGeneratingStep1(true);
        await ActivityApi.generateAllStep1(activity.id);
        notiGenerateStep1AllSuccess(notificationApi);
      } else if (step === 2) {
        setGeneratingStep2(true);
        await ActivityApi.generateAllStep2(activity.id, mode);
        notiGenerateStep2AllSuccess(notificationApi, mode);
      } else if (step === 3) {
        setGeneratingStep3(true);
        await ActivityApi.generateAllStep3(activity.id);
        notiGenerateStep3AllSuccess(notificationApi);
      }
      await fetchActivityDetail(activity.id);
    } catch (error: any) {
      console.error(`Error generating step ${step}:`, error);
      if (step === 1 && error.response?.status === 504) {
        notiGenerateStep1AllError(notificationApi, false);
      } else {
        notiGenerateStepAllError(notificationApi, step);
      }
    } finally {
      if (step === 1) {
        setGeneratingStep1(false);
      } else if (step === 2) {
        setGeneratingStep2(false);
      } else if (step === 3) {
        setGeneratingStep3(false);
      }
    }
  };

  const generateStepForPart = async (step: number, partIndex: number) => {
    await handleSave();
    if (step === 2) {
      try {
        setGeneratingStep2ForPart(true);
        await PartApi.generateStep2(parts[partIndex].id, activity.id, mode);
        notiGenerateStep2PartSuccess(notificationApi, parts[partIndex].title, mode);
        await fetchActivityDetail(activity.id);
      } catch (error) {
        console.error('Error generating step 2 for part:', error);
        notiGenerateStep2PartError(notificationApi, parts[partIndex].title, mode);
      } finally {
        setGeneratingStep2ForPart(false);
      }
    } else if (step === 3) {
      try {
        setGeneratingStep3ForPart(true);
        await PartApi.generateStep3(parts[partIndex].id, activity.id);
        notiGenerateStep3PartSuccess(notificationApi, parts[partIndex].title);
        await fetchActivityDetail(activity.id);
      } catch (error) {
        console.error('Error generating step 3 for part:', error);
        notiGenerateStep3PartError(notificationApi, parts[partIndex].title);
      }
      finally {
        setGeneratingStep3ForPart(false);
      }
    }
  };

  const visualizeAll = async () => {
    try {
      setGeneratingAll(true);
      console.log("Generating all steps");

      console.log("Generating step 2...");
      try {
        await ActivityApi.generateAllStep2(activity.id, mode);
        notiGenerateStep2Success(notificationApi, mode);
      } catch (step2Error) {
        console.error('Step 2 generation failed:', step2Error);
        notiGenerateStep2Error(notificationApi, mode);
        throw step2Error;
      }

      console.log("Step 2 successful, generating step 3...");
      try {
        await ActivityApi.generateAllStep3(activity.id);
        notiGenerateStep3Success(notificationApi);
      } catch (step3Error) {
        console.error('Step 3 generation failed:', step3Error);
        notiGenerateStep3Error(notificationApi);
        await fetchActivityDetail(activity.id);
        return;
      }

      notiGenerateAllSuccess(notificationApi);
      await fetchActivityDetail(activity.id);
    } catch (error) {
      console.error('Error in generate all process:', error);
    } finally {
      setGeneratingAll(false);
    }
  };

  const openEditPartTypeModal = (index: number) => {
    setEditingPartIndex(index);
    setEditingPartType(parts[index].type);
  };

  const handleEditPartTypeCancel = () => {
    setEditingPartIndex(null);
    setEditingPartType("");
  };

  const handleEditPartTypeSave = async () => {
    if (editingPartIndex !== null && editingPartType !== "") {
        const updatedParts = [...parts];
        updatedParts[editingPartIndex].data.type = editingPartType as PartType;
        setParts(updatedParts);

        setEditingPartIndex(null);
        setEditingPartType("");
        hasUnsavedPartsChanges.current[editingPartIndex] = true;
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      console.log('Sending save request...');
      await ActivityApi.updateActivity(activity.id, {
        name: activityName,
        status: activityStatus,
        template: activityTemplate,
        creative_concept: activityCreativeConcept,
        learning_material: activityLearningMaterial,
        parts: parts.map((part) => ({
          id: part.id,
          content: part.data.content,
          type: part.data.type,
          checkpoints: part.data.checkpoints,
        }))
      });

      hasUnsavedActivityChanges.current = false;
      hasUnsavedPartsChanges.current = hasUnsavedPartsChanges.current.map(() => false);

      notiSaveActivitySuccess(notificationApi);
    } catch (error) {
      console.error('Failed to save activity:', error);
      notiSaveActivityError(notificationApi);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDataChange = (index: number, newData: any) => {
    const updatedParts = [...parts];
    updatedParts[index].data = newData;
    setParts(updatedParts);
    hasUnsavedPartsChanges.current[index] = true;
  };

  const handleTemplateContentChange = useCallback((template: any) => {
    setActivityTemplate((prev: any) => ({
      ...prev,
      content: template
    }));
    hasUnsavedActivityChanges.current = true;
  }, []);

  const handleTemplateHasDemoInstructionChange = useCallback((has_demo_instruction: boolean) => {
    setActivityTemplate((prev: any) => ({
      ...prev,
      has_demo_instruction: has_demo_instruction
    }));
    hasUnsavedActivityChanges.current = true;
  }, []);

  const handleResponseConfigChange = useCallback((responseConfig: any) => {
    setActivityTemplate((prev: any) => ({
      ...prev,
      response_config: responseConfig
    }));
    hasUnsavedActivityChanges.current = true;
  }, []);

  const handleRetriesConfigChange = useCallback((retriesConfig: any) => {
    setActivityTemplate((prev: any) => ({
      ...prev,
      retries_config: retriesConfig
    }));
    hasUnsavedActivityChanges.current = true;
  }, []);

  const handlePartTitleChange = (index: number, title: string) => {
    const updatedParts = [...parts];
    updatedParts[index].data.title = title;
    setParts(updatedParts);
    hasUnsavedPartsChanges.current[index] = true;
  };

  const handlePartContentChange = (index: number, content: string) => {
    const updatedParts = [...parts];
    updatedParts[index].data.content = content;
    setParts(updatedParts);
    hasUnsavedPartsChanges.current[index] = true;
  };

  const handleSavePart = async (partId: string) => {
    const part = parts.find(p => p.id === partId);
    if (!part) {
      console.error('Part not found:', partId);
      return;
    }
    try {
      await PartApi.updatePart(partId, {...part});

      const index = parts.findIndex(p => p.id === partId);
      if (index !== undefined) {
        hasUnsavedPartsChanges.current[index] = false;
      }

      notiSavePartSuccess(notificationApi, part.title);
    } catch (error) {
      console.error('Failed to save part:', error);
      notiSavePartError(notificationApi, part.title);
    }
  };

  const handleExpandAllParts = () => {
    const allPartIds = parts.map(part => part.id);
    setActiveKey(allPartIds);
  };

  const handleDeletePart = async (partId: string) => {
    setDeletingPartId(partId);

    const part = parts.find(p => p.id === partId);
    const partTitle = part ? part.title : partId;
    try {
      await PartApi.deletePart(partId);
      setParts(parts.filter(p => p.id !== partId));
      setActiveKey(activeKey.filter(key => key !== partId));
      notiDeletePartSuccess(notificationApi, partTitle);
    } catch (error) {
      console.error('Failed to delete part:', error);
      notiDeletePartError(notificationApi, partTitle);
    } finally {
      setDeletingPartId(null);
    }
  };

  const renderPartTypeModal = () => {
    return (
      <PartTypeModal
        editingPartIndex={editingPartIndex}
        editingPartType={editingPartType}
        onConfirmEdit={handleEditPartTypeSave}
        onCancelEdit={handleEditPartTypeCancel}
        onSelectPartType={setEditingPartType}
      />
    )
  }

  const renderAddPartModal = () => {
    return (
      <AddPartModal
        isOpen={addPartModalVisible}
        onConfirm={handleAddPartModalOk}
        onCancel={handleAddPartModalCancel}
        confirmLoading={creatingPart}
        addPartForm={addPartForm}
      />
    )
  }

  const renderUnsavedChangesModal = () => {
    return (
      <UnsavedChangesModal
        isOpen={showUnsavedChangesModal}
        onCancel={handleCancelLeave}
        onDiscard={handleDiscardChanges}
        onSave={handleSaveAndLeave}
        isLoading={isSaving}
      />
    )
  }

  const renderCloneActivityModal = () => {
    return (
      <CloneActivityModal
        isOpen={cloneActivityModalVisible}
        onConfirm={handleCloneActivityModalOk}
        onCancel={handleCloneActivityModalCancel}
        confirmLoading={cloningActivity}
        cloneActivityForm={cloneActivityForm}
      />
    )
  }

  const renderHeader = () => {
    return (
      <ActivityDetailHeader
        step3Refs={step3Refs}
        partItemRefs={partItemRefs}
        parts={parts}
        onExpandAllParts={handleExpandAllParts}
        activityName={activityName}
        activityId={activity.id}
        status={activityStatus}
        onBack={handleBackClick}
        onNameChange={handleActivityNameChange}
        onStatusChange={handleActivityStatusChange}
        handleSave={() => handleSave()}
        botId={botId}
        setBotId={setBotId}
        onExportSuccess={() =>  notiExportSuccess(notificationApi)}
        onExportError={() => notiExportError(notificationApi)}
        handleClone={() => setCloneActivityModalVisible(true)}
      />
    )
  }

  const renderActivitySection = () => {
    return (
      <ActivitySection
        activityTemplate={activityTemplate}
        activityCreativeConcept={activityCreativeConcept}
        activityLearningMaterial={activityLearningMaterial}
        onTemplateChange={{
          onContentChange: handleTemplateContentChange,
          onHasDemoInstructionChange: handleTemplateHasDemoInstructionChange,
          onResponseConfigChange: handleResponseConfigChange,
          onRetriesConfigChange: handleRetriesConfigChange
        }}
        onSomethingChange={() => hasUnsavedActivityChanges.current = true}
        onCreativeConceptChange={handleActivityCreativeConceptChange}
        onLearningMaterialChange={handleActivityLearningMaterialChange}
        onSave={handleSave}
        isSaving={isSaving}
      />
    )
  }

  const renderPartsSection = () => {
    return (
      <PartsSection
        parts={parts}
        generatingStep2ForPart={generatingStep2ForPart}
        generatingStep3ForPart={generatingStep3ForPart}
        step3Refs={step3Refs}
        partItemRefs={partItemRefs}
        activeKey={activeKey}
        mode={mode}
        onCollapseChange={(keys) => setActiveKey(keys)}
        onAddPart={handleAddPart}
        onGenerateStep1={() => generateStep(1)}
        onGenerateStep2={() => generateStep(2)}
        onGenerateStep3={() => generateStep(3)}
        onGenerateAll={visualizeAll}
        onEditPartType={openEditPartTypeModal}
        onGenerateStepForPart={generateStepForPart}
        onPartTitleChange={handlePartTitleChange}
        onPartContentChange={handlePartContentChange}
        onPartDataChange={handleDataChange}
        onSavePart={handleSavePart}
        onDeletePart={handleDeletePart}
        onModeChange={setMode}
        generatingStep1={generatingStep1}
        generatingStep2={generatingStep2}
        generatingStep3={generatingStep3}
        generatingAll={generatingAll}
        deletingPartId={deletingPartId}
      />
    )
  }

  return (
    <div className="w-full h-[calc(100vh)] overflow-auto bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-0">
      <div className="w-full">
        <Card className="mb-8 shadow-xl border-0 bg-white/90 backdrop-blur-sm rounded-2xl overflow-hidden w-full">
          <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 h-1"></div>
          <div className="w-full">
            {renderHeader()}
            {renderActivitySection()}
            {renderPartsSection()}
          </div>
        </Card>
      </div>
      {renderPartTypeModal()}
      {renderAddPartModal()}
      {renderUnsavedChangesModal()}
      {renderCloneActivityModal()}
    </div>
  )
}

export default ActivityDetail;

