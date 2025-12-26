'use client';
import { CloseOutlined, DeleteOutlined, PlusOutlined, VerticalAlignBottomOutlined } from '@ant-design/icons';
import { Button, Checkbox, Dropdown, Input, Select, Tag } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import EnumSelectionModal from '../modals/EnumSelectionModal';
import FieldsInputModal from '../modals/FieldsInputModal';
import MjpegPreview from './MjpegPreview';
// Removed url-file-size import - using fetch instead

interface TableCellProps {
  moodList?: any[];
  servoList?: any[];
  patternList?: string[];
  text: any;
  maxLength?: number;
  maxLines?: number;
  canEdit?: boolean;
  onSave?: (newValue: string) => void;
  canAdd?: boolean;
  onAdd?: (isBefore: boolean) => void;
  canDelete?: boolean;
  onDelete?: () => void;
  enumValues?: string[];
  uniqueEnum?: string;
  isHidden?: boolean;
  isError?: boolean;
  isMultiple?: boolean;
  canCopy?: boolean;
  canPaste?: boolean;
  onPaste?: () => void;
  isSelected?: boolean;
  onSelectionChange?: (selected: boolean) => void;
  canClear?: boolean;
  showPreview?: boolean;
  showSize?: boolean;
  showAudio?: boolean;
  childFields?: any[];
}

const { TextArea } = Input;

const TableCell: React.FC<TableCellProps> = ({ text, maxLength = 20, maxLines = 3, onSave, canEdit = false, canAdd = false, onAdd, canDelete = false, onDelete, enumValues, uniqueEnum, isHidden = false, moodList, servoList, patternList, isError = false, isMultiple = false, canCopy = false, canPaste = false, isSelected = false, onSelectionChange, onPaste, canClear = false, showPreview = false, showSize, showAudio = false, childFields }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState<string | string[]>('');
  const [uniqueEnumValues, setUniqueEnumValues] = useState<string[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isInputPopupVisible, setIsInputPopupVisible] = useState(false)
  const [imageUrlMap, setImageUrlMap] = useState<Record<string, string>>({});
  const textAreaRef = useRef<any>(null);
  const [imageSize, setImageSize] = useState<number>(0);

  // Helper function to parse comma-separated string to array for multiple values
  const parseMultipleValue = (value: string): string[] => {
    if (!value || value.trim() === '') return [];
    return value.split(',').map(item => item.trim()).filter(item => item !== '');
  };

  // Helper function to format array to comma-separated string for multiple values
  const formatMultipleValue = (values: string[]): string => {
    return values.length > 0 ? values.join(', ') : '';
  };

  useEffect(() => {
    if (uniqueEnum) {
      switch (uniqueEnum) {
        case 'moods':
          setUniqueEnumValues(moodList?.map((m: any) => m.mood_name) || []);
          break;
        case 'servos':
          setUniqueEnumValues(servoList?.map((s: any) => s.type) || []);
          break;
        case 'patterns':
          setUniqueEnumValues(patternList || []);
          break;
        default:
          break;
      }
    }
  }, [uniqueEnum, moodList, servoList, patternList]);

  useEffect(() => {
    if (showSize && text)
      handleGetImageSize();
  }, [text])

  const handleGetImageSize = async () => {
    if (showSize && (text.endsWith('.jpg') || text.endsWith('.gif') || text.endsWith('.mjpeg'))) {
      try {
        const response = await fetch(text, { method: 'HEAD' });
        const contentLength = response.headers.get('Content-Length');
        if (contentLength) {
          setImageSize(Math.round(parseInt(contentLength, 10) / 1000));
        }
      } catch (error) {
        console.error('Failed to fetch image size:', error);
      }
    }
  }

  // Fetch image URLs when showPreview is true and we have a uniqueEnum
  useEffect(() => {
    if (showPreview && uniqueEnum && Object.keys(imageUrlMap).length === 0) {
      const fetchImageUrls = async () => {
        try {
          if (uniqueEnum === 'moods') {

            const urlMap: Record<string, string> = {};
            moodList?.forEach((mood: any) => {
              if (mood.mood_name && mood.url) {
                urlMap[mood.mood_name] = mood.url;
              }
            });
            setImageUrlMap(urlMap);
          } else if (uniqueEnum === 'servos') {
            const urlMap: Record<string, string> = {};
            servoList?.forEach((servo: any) => {
              if (servo.type && servo.use_case) {
                urlMap[servo.type] = servo.use_case;
              }
            });
            setImageUrlMap(urlMap);
          }
        } catch (error) {
          console.error(`Error fetching ${uniqueEnum} image URLs:`, error);
        }
      };

      fetchImageUrls();
    }
  }, [showPreview, uniqueEnum, servoList, moodList]);

  // Convert the value to string and handle different types
  // For index cells (canAdd = true), display actual value + 1
  const actualValue = typeof text === 'string'
    ? text
    : text === null || text === undefined
      ? ''
      : typeof text === 'object'
        ? JSON.stringify(text, null, 2)
        : String(text);

  const stringValue = canAdd && !isNaN(Number(actualValue))
    ? String(Number(actualValue) + 1)
    : actualValue;

  const handleStartEditing = () => {
    // Prevent editing if not editable or if canAdd is true (index cells are not editable)
    if (!canEdit || canAdd) return;

    // If this is a uniqueEnum cell, show modal instead of dropdown
    if (uniqueEnum && (uniqueEnum === 'moods' || uniqueEnum === 'servos')) {
      setIsModalVisible(true);
      return;
    }
    if (childFields && childFields.length > 0) {
      setIsInputPopupVisible(true);
      return;
    }

    if (isMultiple) {
      // For multiple values, set editValue as the parsed array (will be handled by Select component)
      const parsedValues = parseMultipleValue(stringValue);
      setEditValue(parsedValues);
    } else {
      setEditValue(stringValue);
    }
    setIsEditing(true);
  };

  const handleSave = () => {
    if (onSave) {
      let valueToSave;

      if (isMultiple) {
        // For multiple values, format as JSON string
        const currentValues = Array.isArray(editValue) ? editValue : [];
        valueToSave = formatMultipleValue(currentValues);
      } else {
        // For single values, handle as before
        const singleValue = typeof editValue === 'string' ? editValue.trim() : '';
        valueToSave = canAdd && !isNaN(Number(singleValue))
          ? String(Number(singleValue) - 1)
          : singleValue;
      }

      // Only save if value has changed
      if (valueToSave !== stringValue) {
        onSave(valueToSave);
      }
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (isMultiple) {
      const parsedValues = parseMultipleValue(stringValue);
      setEditValue(parsedValues);
    } else {
      setEditValue(stringValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const handleModalConfirm = (selectedValue: string) => {
    if (onSave && selectedValue !== stringValue) {
      onSave(selectedValue);
    }
    setIsModalVisible(false);
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
  };

  // Focus the textarea when editing starts
  useEffect(() => {
    if (isEditing && textAreaRef.current) {
      textAreaRef.current.focus();
    }
  }, [isEditing]);

  const renderEditText = () => {
    return (
      <TextArea
        ref={textAreaRef}
        value={typeof editValue === 'string' ? editValue : ''}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        autoSize={{ minRows: 1, maxRows: 10 }}
        className="w-full p-1"
        style={{
          resize: 'none',
          maxWidth: '100%',
          boxSizing: 'border-box'
        }}
      />
    );
  }

  const renderEditDropdown = () => {
    return (
      <Select
        value={editValue}
        mode={isMultiple ? "multiple" : undefined}
        autoFocus
        onChange={(value) => {
          setEditValue(value);
          if (isMultiple) {
            // For multiple selection, don't auto-save on each selection
            return;
          }
          // For single selection, auto-save
          if (onSave && value !== stringValue) {
            const singleValue = typeof value === 'string' ? value : '';
            const valueToSave = canAdd && !isNaN(Number(singleValue))
              ? String(Number(singleValue) - 1)
              : singleValue;
            onSave(valueToSave);
          }
          setIsEditing(false);
        }}
        onBlur={() => {
          // Save current editValue when losing focus
          handleSave();
        }}
        className="w-full"
        size="small"
        style={{
          maxWidth: '100%',
          boxSizing: 'border-box'
        }}
        open={true}
        onOpenChange={(open) => {
          if (!open) {
            handleSave();
          }
        }}
        showSearch={true}
        optionFilterProp="label"
        filterOption={(input, option) => {
          const labelText = String(option?.label ?? '').toLowerCase();
          return labelText.includes(input.toLowerCase());
        }}
        placeholder={isMultiple ? "Select multiple options..." : "Select an option..."}
        options={enumValues ? enumValues.map(value => ({ label: value, value })) : uniqueEnumValues.map(value => ({ label: value, key: value, value })).concat({ label: 'None', key: 'None', value: '' })}
      />
    );
  };

  const renderEditCell = () => {
    const cellType = (enumValues && enumValues.length > 0) || (uniqueEnumValues && uniqueEnumValues.length > 0)
      ? 'dropdown'
      : 'text'

    if (cellType === 'dropdown') {
      return renderEditDropdown()
    }
    else {
      return renderEditText()
    }
  }

  const renderSelectCheckbox = () => {
    if (canCopy && !isHidden) {
      return (
        <Checkbox
          checked={isSelected}
          onChange={(e) => onSelectionChange?.(e.target.checked)}
          className="mt-1"
          onClick={(e) => e.stopPropagation()}
        />
      );
    }
    return <></>;
  };

  const renderPasteButton = () => {
    if (canPaste && !isHidden) {
      return (
        <Button
          type={'primary'}
          icon={<VerticalAlignBottomOutlined />}
          // className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          onClick={(e) => {
            e.stopPropagation();
            onPaste?.();
          }}
          title="Paste row"
        />
      );
    }
    return <></>;
  };

  const renderClearButton = () => {
    if (canClear && stringValue && !isHidden) {
      return (
        <Button
          type="text"
          size="small"
          icon={<CloseOutlined />}
          className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0"
          onClick={(e) => {
            e.stopPropagation();
            if (onSave) {
              onSave('');
            }
          }}
          title="Clear selection"
        />
      );
    }
    return <></>;
  };

  const renderAddButton = () => {
    if (canAdd && !isHidden) {
      return (
        <Dropdown
          trigger={['click']}
          menu={{
            items: [
              {
                key: 'before',
                label: <div onClick={() => onAdd?.(true)}>Add previous</div>
              },
              {
                key: 'after',
                label: <div onClick={() => onAdd?.(false)}>Add next</div>
              }
            ]
          }}
        >
          <Button
            type="primary"
            icon={<PlusOutlined />}
            className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0"
            onClick={(e) => {
              e.stopPropagation();
            }}
            title="Add new row"
          />
        </Dropdown>
      );
    }
    return <></>;
  };

  const renderDeleteButton = () => {
    if (canDelete && !isHidden) {
      return (
        <Button
          type="primary"
          danger
          icon={<DeleteOutlined />}
          className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0"
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.();
          }}
          title="Delete row"
        />
      );
    }
    return <></>;
  };

  const renderImageSize = () => {
    if (!showSize || !text) return;
    const isOverLimit = imageSize > 850;
    return (
      <div className={`mt-2 px-2 py-1 rounded-md font-semibold text-sm inline-block ${
        isOverLimit
          ? 'bg-red-100 text-red-700 border border-red-300'
          : 'bg-blue-100 text-blue-700 border border-blue-300'
      }`}>
        {imageSize}KB
      </div>
    );
  }

  const renderPreviewImage = () => {
    if (showPreview && typeof stringValue === 'string' && stringValue) {
      if (stringValue.endsWith('.mjpeg')) {
        return (
          <div className="mt-2">
            <MjpegPreview url={stringValue}/>
          </div>
        );
      }
      return (
        <div className="mt-2">
          <img
            src={imageUrlMap[stringValue] || stringValue}
            alt="preview"
            className="w-48 h-48 object-contain rounded border border-gray-200"
            onClick={(e) => e.stopPropagation()}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      );
    }

    if (showAudio && typeof stringValue === 'string' && stringValue) {
      return (
        <div className="mt-2">
          <audio controls src={stringValue}>
          </audio>
        </div>
      );
    }
  }

  const renderEditPopup = () => {
    if (uniqueEnum && (uniqueEnum === 'moods' || uniqueEnum === 'servos')) {
      return (
        <EnumSelectionModal
          moodList={moodList || []}
          servoList={servoList || []}
          visible={isModalVisible}
          onCancel={handleModalCancel}
          onConfirm={handleModalConfirm}
          enumType={uniqueEnum}
          currentValue={stringValue}
          title={`Select ${uniqueEnum === 'moods' ? 'Mood' : 'Servo'}`}
        />
      )
    }
    return null;
  };

  const handleSaveChildFields = (data: string) => {
    if (onSave) {
      onSave(`${data}`);
      setIsInputPopupVisible(false);
    };
  };

  const renderChildFieldsPopup = () => {
    if (childFields) {
      return (
        <FieldsInputModal
          initialValue={stringValue}
          fields={childFields}
          isOpen={isInputPopupVisible}
          onCancel={() => setIsInputPopupVisible(false)}
          onConfirm={handleSaveChildFields}
        />
      )
    }
    return null;
  }

  const renderMultipleValue = () => {
    return (
      <>
        {parseMultipleValue(stringValue).map((value, index) => (
          <Tag key={index} color="purple" className="text-xs">
            {value}
          </Tag>
        ))}
      </>
    )
  };

  const renderDisplayCell = () => {
    return (
      <>
        <div className="flex items-start gap-2 w-full h-full">
          {renderSelectCheckbox()}
          {renderPasteButton()}
          <div className="flex-grow min-w-0">
            <div
              className={`p-1 rounded min-h-[1.5em] h-full overflow-auto leading-6 break-words whitespace-normal ${
              isError && 'border-red-500 border-2 bg-red-50'
              } ${
                canEdit && !canAdd && !isHidden
                  ? 'cursor-pointer bg-blue-50 border-blue-200 border'
                  : 'cursor-not-allowed'
              }`}
              onClick={handleStartEditing}
              title={canEdit && !canAdd ? 'Click to edit' : canAdd ? 'Index cell cannot be edited' : 'This cell cannot be edited (no original key mapping)'}
            >
              {!isHidden && (
                isMultiple ? (
                  <div className="flex flex-wrap gap-1">
                    {renderMultipleValue()}
                  </div>
                ) : (
                  <span className='break-words whitespace-normal'>{stringValue}</span>
                )
              )}
            </div>
            {renderImageSize()}
            {renderPreviewImage()}
          </div>
          {/* Clear button for cells that support clearing */}
          {renderClearButton()}
          {renderAddButton()}
          {renderDeleteButton()}
        </div>
        {renderEditPopup()}
        {renderChildFieldsPopup()}
      </>
    );
  };

  return (
    <div className="relative group w-full h-full max-w-full overflow-hidden">
      {isEditing ? renderEditCell() : renderDisplayCell()}
    </div>
  );
};

export default TableCell;

