import TableCell from '@/components/parts/TableCell';
import { ClearOutlined, CopyOutlined, StopOutlined } from '@ant-design/icons';
import { getMoods, getServos } from '@/api/external';
import config from '@/utils/data-v2/config-step3.json';
import { deleteRowByPath, getMappedRows, insertRowByPath, pasteRowsByPath, updateValueByPath } from '@/utils/data-v2/rows-step3';
import { Button, Modal, Select, Space, Table, Tag } from 'antd';
import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import ResizableTitle from './ResizableTitle';
import FindAndReplaceBar from './FindAndReplaceBar';

interface Step3TableProps {
  data: any;
  onDataChange: (newData: any) => void;
}

const Step3Table = forwardRef<any, Step3TableProps>(({
  data,
  onDataChange,
}, ref) => {
  const [checkedList, setCheckedList] = useState<any[]>([]);

  const [columns, setColumns] = useState<any[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [localPageSize, setLocalPageSize] = useState<number>(20);
  const [moodList, setMoodList] = useState<any[]>([]);
  const [servoList, setServoList] = useState<any[]>([]);
  const [selectedCells, setSelectedCells] = useState<Set<string>>(new Set());
  const [selectedCellsType, setSelectedCellsType] = useState<string>('');
  const [copiedOriginalKeys, setCopiedOriginalKeys] = useState<string[]>([]);
  const [copiedRowSignatures, setCopiedRowSignatures] = useState<Set<string>>(new Set());

  // Modal state
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    column: string;
    record: any;
    path: string;
  } | null>(null);

  // Highlight state for newly added rows
  const [highlightedRowKey, setHighlightedRowKey] = useState<string | null>(null);

  useEffect(() => {
    getMoods().then(response => {
      setMoodList(response.data.data.moods || []);
    });

    getServos().then(response => {
      setServoList(response.data.data || []);
    });
  }, [])

  // Update rows when data changes
  useEffect(() => {
    if (data) {
      let _rows = getMappedRows(data);

      handleValidatePart(_rows);
      // setRows(_rows);
    }
  }, [data]);

  const validateText = (text : string) => {
    // Regex bắt tất cả các thẻ
    const tagRegex = /<\/?([a-zA-Z]+)>/g;
    const allowedTags = new Set(["vi", "en"]);
    let match;
    const stack : any = [];
    const invalidTags = [];

    // Quét tất cả các tag
    while ((match = tagRegex.exec(text)) !== null) {
      const fullTag = match[0]; // vd: "<vi>" hoặc "</vi>"
      const tagName = match[1]; // vd: "vi"

      // Kiểm tra hợp lệ
      if (!allowedTags.has(tagName)) {
        invalidTags.push(tagName);
        continue;
      }

      if (fullTag.startsWith("</")) {
        // Thẻ đóng
        if (stack.length === 0 || stack[stack.length - 1] !== tagName) {
          return false
        }
        stack.pop();
      } else {
        // Thẻ mở
        stack.push(tagName);
      }
    }

    if (invalidTags.length > 0) {
      return false;
    }

    if (stack.length > 0) {
      return false
    }

    return true;
  }

  const handleValidatePart = async (directRows?: any[]) => {
    let isError = false;
    const inputRows = directRows ? directRows : rows;
    const _rows = inputRows.map(row => {
      const updatedRow = { ...row };
      updatedRow.errorCells = [];

      if (updatedRow['col-text-vietnamese']) {
        const isValid = validateText(updatedRow['col-text-vietnamese'])
        if (!isValid) updatedRow.errorCells.push('col-text-vietnamese')
      }
      if ((updatedRow['col-image'] && updatedRow['col-mood'])) {
        updatedRow.errorCells.push('col-image');
        updatedRow.errorCells.push('col-mood');
      }
      if ((updatedRow['col-text-vietnamese'] && updatedRow['col-audio']) || (!updatedRow['col-text-vietnamese'] && !updatedRow['col-audio'])) {
        updatedRow.errorCells.push('col-text-vietnamese');
        updatedRow.errorCells.push('col-audio');
      }
      if (updatedRow['col-servo-duration']) {
        // if not a number, add error
        if (isNaN(Number(updatedRow['col-servo-duration']))) {
          updatedRow.errorCells.push('col-servo-duration');
        }
      }
      if (updatedRow['col-mood'] && moodList.length > 0 && !moodList.map(mood => mood.mood_name).includes(updatedRow['col-mood'])) {
        updatedRow.errorCells.push('col-mood');
      }
      if (updatedRow['col-servo'] && servoList.length > 0 && !servoList.map(servo => servo.type).includes(updatedRow['col-servo'])) {
        updatedRow.errorCells.push('col-servo');
      }
      if (updatedRow['col-image'] && !(updatedRow['col-image'].endsWith('.jpg') || updatedRow['col-image'].endsWith('.mjpeg') || updatedRow['col-image'].endsWith('.gif'))) {
        updatedRow.errorCells.push('col-image');
      }
      if (updatedRow['col-image-listening'] && !(updatedRow['col-image-listening'].endsWith('.jpg') || updatedRow['col-image-listening'].endsWith('.mjpeg') || updatedRow['col-image-listening'].endsWith('.gif'))) {
        updatedRow.errorCells.push('col-image-listening');
      }
      if (updatedRow['col-audio'] && !(updatedRow['col-audio'].endsWith('.mp3') || updatedRow['col-audio'].endsWith('.wav'))) {
        updatedRow.errorCells.push('col-audio');
      }
      if (updatedRow['col-audio-listening'] && !(updatedRow['col-audio-listening'].endsWith('.mp3') || updatedRow['col-audio-listening'].endsWith('.wav'))) {
        updatedRow.errorCells.push('col-audio-listening');
      }
      if (updatedRow['col-mood'] && !updatedRow['col-mood'].startsWith('lesson_')) {
        updatedRow.errorCells.push('col-mood');
      }

      if (updatedRow.errorCells.length > 0) {
        isError = true;
      }

      return updatedRow;
    });

    setRows(_rows);
    return isError;
  }

  useImperativeHandle(ref, () => ({
    handleValidatePart: handleValidatePart
  }));

  // Handle resize for table columns
  const handleResize = (index: number) =>
    (e: React.SyntheticEvent, { size }: { size: { width: number } }) => {
      setColumns((prevColumns) => {
        const nextColumns = [...prevColumns];
        nextColumns[index] = {
          ...nextColumns[index],
          width: size.width
        };
        return nextColumns;
      });
  };

  // Handle save for table cell edits
  const handleSave = (newValue: string, originalPath: string) => {
    if (!originalPath) return;

    const updatedData = updateValueByPath(data, originalPath, newValue);
    onDataChange(updatedData);
  };

  const handleSaveMultiple = (newValue: string, paths: string[]) => {
    let updatedData = data;
    for (const path of paths) {
      if (!path) continue;

      updatedData = updateValueByPath(updatedData, path, newValue);
    }
    onDataChange(updatedData)
  }

  // Scroll to a specific row by its key
  const scrollToRow = (rowKey: string) => {
    setTimeout(() => {
      const tableBody = document.querySelector('.ant-table-tbody');
      const targetRow = document.querySelector(`[data-row-key="${rowKey}"]`);

      if (tableBody && targetRow) {
        const tableContainer = tableBody.closest('.ant-table-body');
        if (tableContainer) {
          const containerRect = tableContainer.getBoundingClientRect();
          const rowRect = targetRow.getBoundingClientRect();
          const scrollTop = tableContainer.scrollTop + rowRect.top - containerRect.top - containerRect.height / 2;

          tableContainer.scrollTo({
            top: Math.max(0, scrollTop),
            behavior: 'smooth'
          });
        }
      }
    }, 200); // Allow time for DOM to update
  };

  // Handle adding a row to the table
  const handleAddRow = (column: string, record: any, path: string, isBefore: boolean) => {
    if (!path) {
      console.error('No path provided for adding row');
      return;
    }

    const result = insertRowByPath(data, path, isBefore);
    onDataChange(result.data);

    // Use the returned newRowInfo to find and highlight the new row
    if (result.newRowInfo) {
      const { uniqueMarker } = result.newRowInfo;

      setTimeout(() => {
        const updatedRows = getMappedRows(result.data);
        const filteredRows = updatedRows.filter((row: any) => !row.hidden && !(row['col-section'] === "Intent" && row['col-checkpoint-type'] === "narrative"));

        // Find the row that contains our unique marker
        const newRow = filteredRows.find((row: any) => {
          return Object.values(row).some((value: any) => {
            return typeof value === 'string' && value.includes(uniqueMarker);
          });
        });

        if (newRow) {
          // Clean up the marker from the original data
          const cleanDataString = JSON.stringify(result.data).replace(new RegExp(uniqueMarker, 'g'), '');
          const finalCleanData = JSON.parse(cleanDataString);

          // Update the data without the marker
          onDataChange(finalCleanData);

          setHighlightedRowKey(newRow.key);
          scrollToRow(newRow.key);

          // Remove highlight after 10 seconds
          setTimeout(() => {
            setHighlightedRowKey(null);
          }, 1000);
        }
      }, 200);
    }
  };

  // Handle deleting a row from the table
  const handleDeleteRow = (column: string, record: any, path: string) => {
    if (!path) {
      console.error('No path provided for deleting row');
      return;
    }

    setPendingDelete({ column, record, path });
    setIsDeleteModalVisible(true);
  };

  // Handle confirming delete
  const handleConfirmDelete = () => {
    if (pendingDelete) {
      console.log('Modal confirmed, deleting row');
      const updatedData = deleteRowByPath(data, pendingDelete.path);
      onDataChange(updatedData);
    }
    setIsDeleteModalVisible(false);
    setPendingDelete(null);
  };

  // Handle canceling delete
  const handleCancelDelete = () => {
    console.log('Modal cancelled');
    setIsDeleteModalVisible(false);
    setPendingDelete(null);
  };

  const handlePasteRows = (path: string) => {
    const updatedData = pasteRowsByPath(data, path, copiedOriginalKeys);
    onDataChange(updatedData);
    setSelectedCellsType('')
  };

  // Generate a stable signature for a row based on its content and original keys
  const generateRowSignature = (row: any): string => {
    if (!row.originalKeys) return '';
    // Create a signature based on the original keys and their values
    const signatureParts: string[] = [];

    // Use the most stable identifiers from the row
    const stableKeys = ['col-checkpoint-index', 'col-intent-index', 'col-sequence', 'col-pika-responses-index'];

    stableKeys.forEach(key => {
      if (row.originalKeys[key]) {
        signatureParts.push(`${key}:${row.originalKeys[key]}`);
      }
    });

    // If no stable keys found, use the first available original key
    if (signatureParts.length === 0) {
      const firstKey = Object.keys(row.originalKeys)[0];
      if (firstKey) {
        signatureParts.push(`${firstKey}:${row.originalKeys[firstKey]}`);
      }
    }

    return signatureParts.join('|');
  };

  // Handle page size change
  const handlePageSizeChange = (newPageSize: number) => {
    setLocalPageSize(newPageSize);
  };

  // Handle selection change
  const handleSelectionChange = (valueToCopy: any, selected: boolean) => {
    console.log('valueToCopy', valueToCopy);
    console.log('selected', selected);
    if (!selected && selectedCells.size === 1) {
      setSelectedCellsType('')
    }
    setSelectedCells(prev => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(valueToCopy);
      } else {
        newSet.delete(valueToCopy);
      }
      return newSet;
    });
  };

  // Handle copy selected cells
  const handleCopySelected = () => {
    const newCopiedOriginalKeys: string[] = [];
    const newCopiedRowSignatures: Set<string> = new Set();

    selectedCells.forEach(cellKey => {
      newCopiedOriginalKeys.push(cellKey);
      // Find the row that contains this cell
      const row = rows.find((r: any) => {
        return Object.values(r.originalKeys || {}).includes(cellKey);
      });
      if (row) {
        const signature = generateRowSignature(row);
        if (signature) {
          newCopiedRowSignatures.add(signature);
        }
      }
    });

    setCopiedOriginalKeys(newCopiedOriginalKeys);
    setCopiedRowSignatures(newCopiedRowSignatures);
    setSelectedCells(new Set<string>())
  };

  // Handle cancel selection
  const handleCancelSelection = () => {
    setSelectedCells(new Set());
    setCopiedOriginalKeys([]);
    setCopiedRowSignatures(new Set());
    setSelectedCellsType('')
  };

  // Handle clear copied rows
  const handleClearCopied = () => {
    setCopiedRowSignatures(new Set());
    setCopiedOriginalKeys([]);
    setSelectedCellsType('')
  };

  const components = {
    header: {
      cell: ResizableTitle
    }
  };

  // Initialize columns with config
  useEffect(() => {
    setColumns(config.rawColumns.map((column: any) => ({
      ...column
    })));
  }, []);

  const options = columns.map(({ key, title }) => ({
    label: title,
    value: key,
  }));

  const tableColumns = columns.map((column: any, index: number) => ({
    ...column,
    hidden: checkedList.includes(column.key as string),
    render: (text: string, record: any) => (
      <TableCell
        isError={record.errorCells && record.errorCells.includes(column.key)}
        servoList={servoList}
        moodList={moodList}
        text={text}
        maxLines={5}
        canAdd={column.canAdd && (record['col-section'] === 'Intent' || column.key === 'col-checkpoint-index' || column.key === 'col-pika-responses-index')}
        onAdd={(isBefore: boolean) => handleAddRow(column.key, record, record.originalKeys[column.key], isBefore)}
        canEdit={!!record.originalKeys[column.key]}
        isHidden={record?.hiddenKeys?.includes(column.key) && column.key !== 'col-section'}
        isMultiple={column.multiple}
        key={`${record.key}-${column.key}`}
        onSave={(newValue: string) => {
          handleSave(newValue, record.originalKeys[column.key]);
        }}
        canDelete={column.canAdd && (record['col-section'] === 'Intent' || column.key === 'col-checkpoint-index' || column.key === 'col-pika-responses-index')}
        onDelete={() => handleDeleteRow(column.key, record, record.originalKeys[column.key])}
        enumValues={column.enum}
        uniqueEnum={column.uniqueEnum}
        childFields={column.childFields}
        showPreview={column.showPreview}
        showSize={column.showSize}
        showAudio={column.showAudio}
        canClear={column.canClear}
        canCopy={column.canCopy && (record['col-section'] === 'Intent' || column.key === 'col-checkpoint-index' || column.key === 'col-pika-responses-index') && copiedRowSignatures.size === 0 && (selectedCellsType === '' || selectedCellsType === column.key)}
        canPaste={column.canCopy && (record['col-section'] === 'Intent' || column.key === 'col-checkpoint-index') && copiedRowSignatures.size > 0 && ((selectedCellsType === column.key))}
        isSelected={selectedCells.has(record.originalKeys[column.key])}
        onSelectionChange={(selected: boolean) => {
          if (selectedCells.size === 0) {
            setSelectedCellsType(column.key)
          }
          handleSelectionChange(record.originalKeys[column.key], selected);
        }}
        onPaste={() => handlePasteRows(record.originalKeys[column.key])}
      />
    ),
    onCell: (record: any, index: number) => ({
      style: {
        verticalAlign: 'top',
        padding: '4px',
        height: '100%',
        width: column.width || 'auto',
        maxWidth: column.maxWidth || column.width || 'auto',
        minWidth: column.width || 'auto',
        overflow: 'hidden',
      }
    }),
    onHeaderCell: (column: any) => ({
      width: column.width,
      maxWidth: column.maxWidth,
      onResize: handleResize(index),
      style: {
        whiteSpace: 'normal',
        overflow: 'hidden',
        minWidth: '50px',
        alignItem: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }
    }) as any,
  }));

  const tagRender = (props: any) => {
    const { label, value, closable, onClose } = props;
    const onPreventMouseDown = (event: React.MouseEvent<HTMLSpanElement>) => {
      // event.preventDefault();
      // event.stopPropagation();
    };
    return (
      <Tag
        color={'red'}
        onMouseDown={onPreventMouseDown}
        closable={closable}
        onClose={onClose}
      >
        {label}
      </Tag>
    );
  };

  const renderColumnFilter = () => {
    return (
      <Space.Compact className='w-full'>
        <Select
          showSearch={false}
          mode="multiple"
          placeholder={'Hide columns...'}
          tagRender={tagRender}
          value={checkedList}
          maxTagPlaceholder={`Hiding ${checkedList.length} columns`}
          defaultValue={options}
          maxTagCount={0}
          style={{ width: '100%'}}
          options={options}
          onChange={value => setCheckedList(value)}
        />
        <Space>
          <Button
            className='flex-1'
            type='dashed'
            danger
            onClick={() => {
              if (checkedList.length > 0) {
                setCheckedList([])
              }
              else {
                setCheckedList(options.map(item => item.value))
              }
            }}
          >
            {checkedList.length > 0
              ? 'Unhide All'
              : 'Hide All'
            }
          </Button>
        </Space>
      </Space.Compact>
    );
  };

  const handleFindAndReplace = (find: string, replace: string) => {
    const tableRows = rows.filter((row: any) => !row.hidden && !(row['col-section'] === "Intent" && row['col-checkpoint-type'] === "narrative"))

    const replacbleColumns = ['col-image', 'col-audio', 'col-image-listening', 'col-audio-listening']

    let replaceList: string[] = [];

    tableRows.forEach(row => {
      for (const key in row) {
        if (replacbleColumns.includes(key) && row[key] === find) {
          replaceList.push(row.originalKeys[key]);
        }
      }
    })
    handleSaveMultiple(replace, replaceList)
  };

  const renderFindAndReplaceBar = () => {
    return (
      <FindAndReplaceBar
        onReplace={handleFindAndReplace}
      />
    )
  }

  const renderPikaResponseCopyManager = () => {
    return (
      <>
        <div className="text-sm text-gray-600">
          {selectedCells.size > 0 && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-2">
              {selectedCells.size} selected
            </span>
          )}
          {copiedRowSignatures.size > 0 && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
              {copiedRowSignatures.size} rows copied
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            icon={<CopyOutlined />}
            type="primary"
            disabled={selectedCells.size === 0}
            onClick={handleCopySelected}
            style={{
              border: selectedCells.size > 0 ? '1px solid #3b82f6' : '#d1d5db',
              color: selectedCells.size > 0 ? '#3b82f6' : '#d1d5db',
              background: 'white',
              fontWeight: '500',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
              transition: 'all 0.2s ease-in-out'
            }}
          >
            Copy
          </Button>
          <Button
            icon={<StopOutlined />}
            disabled={selectedCells.size === 0}
            onClick={handleCancelSelection}
            style={{
              background: 'white',
              border: selectedCells.size > 0 ? '1px solid #ef4444' : '#d1d5db',
              color: selectedCells.size > 0 ? '#ef4444' : '#d1d5db',
              fontWeight: '500',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
              transition: 'all 0.2s ease-in-out'
            }}
          >
            Cancel
          </Button>
          <Button
            icon={<ClearOutlined />}
            disabled={copiedRowSignatures.size === 0}
            onClick={handleClearCopied}
            style={{
              background: 'white',
              border: copiedRowSignatures.size > 0 ? '1px solid #f59e0b' : '#d1d5db',
              color: copiedRowSignatures.size > 0 ? '#f59e0b' : '#d1d5db',
              fontWeight: '500',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
              transition: 'all 0.2s ease-in-out'
            }}
          >
            Clear Copied
          </Button>
        </div>
      </>
    );
  };

  return (
    <div className="overflow-auto">
      <style>
        {`
          .highlighted-row {
            background-color: #fff7e6 !important;
            border: 2px solid #ffa940 !important;
            animation: highlight-pulse 2s ease-in-out infinite;
          }

          @keyframes highlight-pulse {
            0%, 100% {
              background-color: #fff7e6;
            }
            50% {
              background-color: #ffe7ba;
            }
          }

          .highlighted-row:hover {
            background-color: #ffe7ba !important;
          }

          .selected-row {
            background-color: #e6f3ff !important;
          }

          .selected-row:hover {
            background-color: #cce7ff !important;
          }

          .copied-row {
            background-color: #f0f9ff !important;
            animation: copied-pulse 1s ease-in-out;
          }

          .copied-row:hover {
            background-color: #e6f7ff !important;
          }

          @keyframes copied-pulse {
            0% {
              background-color: #dcfce7;
            }
            50% {
              background-color: #f0f9ff;
            }
            100% {
              background-color: #f0f9ff;
            }
          }
        `}
      </style>

      <div className="flex justify-between items-center mb-4">
        <Space direction='vertical'>
          {renderColumnFilter()}
          {renderFindAndReplaceBar()}
        </Space>
        <Space>
          {renderPikaResponseCopyManager()}
        </Space>
      </div>
      <Table
        columns={tableColumns.filter((col: any) => !col.hidden)}
        dataSource={rows.filter((row: any) => !row.hidden && !(row['col-section'] === "Intent" && row['col-checkpoint-type'] === "narrative"))}
        size="small"
        pagination={{
          pageSize: localPageSize,
          showSizeChanger: true,
          pageSizeOptions: [10, 20, 50, 100],
          onChange: (page, newPageSize) => {
            handlePageSizeChange(newPageSize);
          },
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          style: {
            marginTop: '16px',
          }
        }}
        scroll={{
          x: 'max-content',
          y: 800
        }}
        bordered
        className="mb-4"
        components={components}
        rowClassName={(record) => {
          let className = '';
          if (highlightedRowKey === record.key) {
            className += 'highlighted-row ';
          }
          const rowSignature = generateRowSignature(record);
          if (rowSignature && copiedRowSignatures.has(rowSignature)) {
            className += 'copied-row ';
          }
          return className.trim();
        }}
      />
      <Modal
        title="Confirm Delete"
        open={isDeleteModalVisible}
        onOk={handleConfirmDelete}
        onCancel={handleCancelDelete}
        okText="Yes, Delete"
        cancelText="Cancel"
        okType="danger"
      >
        <p>Are you sure you want to delete this row? This action cannot be undone.</p>
      </Modal>
    </div>
  );
});

Step3Table.displayName = 'Step3Table';

export default Step3Table;

