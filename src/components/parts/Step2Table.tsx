import TableCell from '@/components/parts/TableCell';
import config from '@/utils/data-v2/config-step2.json';
import { deleteRowByPath, getMappedRows, insertRowByPath, updateValueByPath } from '@/utils/data-v2/rows-step2';
import { Checkbox, Modal, Select, Space, Table, Tag } from 'antd';
import React, { useEffect, useState } from 'react';
import ResizableTitle from './ResizableTitle';

interface Step2TableProps {
  data: any;
  onDataChange: (newData: any) => void;
}

const Step2Table: React.FC<Step2TableProps> = ({
  data,
  onDataChange,
}) => {
  const [checkedList, setCheckedList] = useState<any[]>([]);
  // Local state for table
  const [columns, setColumns] = useState<any[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [localPageSize, setLocalPageSize] = useState<number>(20);

  // Modal state
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    column: string;
    record: any;
    path: string;
  } | null>(null);

  // Highlight state for newly added rows
  const [highlightedRowKey, setHighlightedRowKey] = useState<string | null>(null);

  // Update rows when data changes
  useEffect(() => {
    if (data) {
      let _rows = getMappedRows(data);

      setRows(_rows);
    }
  }, [data]);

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

  // Handle page size change
  const handlePageSizeChange = (newPageSize: number) => {
    setLocalPageSize(newPageSize);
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
        text={text}
        maxLines={5}
        canAdd={column.canAdd}
        onAdd={(isBefore: boolean) => handleAddRow(column.key, record, record.originalKeys[column.key], isBefore)}
        canEdit={!!record.originalKeys[column.key]}
        isHidden={record?.hiddenKeys?.includes(column.key) && column.key !== 'col-section'}
        isMultiple={column.multiple}
        key={`${record.key}-${column.key}`}
        onSave={(newValue: string) => {
          handleSave(newValue, record.originalKeys[column.key]);
        }}
        canDelete={column.canAdd}
        onDelete={() => handleDeleteRow(column.key, record, record.originalKeys[column.key])}
        enumValues={column.enum}
        uniqueEnum={column.uniqueEnum}
        showPreview={column.showPreview}
        canClear={column.canClear}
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
        minWidth: '50px'
      }
    }) as any,
  }));

  const tagRender = (props: any) => {
    const { label, value, closable, onClose } = props;
    const onPreventMouseDown = (event: React.MouseEvent<HTMLSpanElement>) => {
      event.preventDefault();
      event.stopPropagation();
    };
    return (
      <Tag
      color={'blue'}
      onMouseDown={onPreventMouseDown}
      closable={closable}
      onClose={onClose}
      style={{ marginInlineEnd: 4 }}
    >
      {label}
    </Tag>
    );
  };

  const renderColumnFilter = () => {
    return (
      <Space className='mb-4'>
        <Select
          showSearch={false}
          mode="multiple"
          placeholder={'Hide columns...'}
          tagRender={tagRender}
          value={checkedList}
          maxTagPlaceholder={`Hiding ${checkedList.length} columns`}
          defaultValue={options}
          maxTagCount={0}
          style={{ width: '150px' }}
          options={options}
          onChange={value => setCheckedList(value)}
        />
        <Checkbox
          title='Hide All'
          checked={checkedList.length === options.length}
          onChange={e => {
            if (e.target.checked) setCheckedList(options.map(item => item.value))
            else setCheckedList([])
          }}
        >
          Hide All
        </Checkbox>
      </Space>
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
        `}
      </style>
      {renderColumnFilter()}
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
        rowClassName={(record) =>
          highlightedRowKey === record.key ? 'highlighted-row' : ''
        }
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
};

export default Step2Table;

