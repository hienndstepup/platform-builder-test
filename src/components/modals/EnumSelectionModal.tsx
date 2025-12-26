import { Button, Card, Col, Image, Input, Modal, Row, Spin, Switch, Typography } from 'antd';
import React, { useEffect, useState } from 'react';

const { Title, Text } = Typography;

interface EnumItem {
  label: string;
  description?: string;
  gifUrl?: string;
  value: string;
}

interface EnumSelectionModalProps {
  moodList: any[];
  servoList: any[];
  visible: boolean;
  onCancel: () => void;
  onConfirm: (selectedValue: string) => void;
  enumType: 'moods' | 'servos';
  currentValue?: string;
  title: string;
}

const EnumSelectionModal: React.FC<EnumSelectionModalProps> = ({
  moodList,
  servoList,
  visible,
  onCancel,
  onConfirm,
  enumType,
  currentValue,
  title
}) => {
  const [items, setItems] = useState<EnumItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<EnumItem[]>([]);
  const [selectedValue, setSelectedValue] = useState<string>(currentValue || '');
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [autoConfirm, setAutoConfirm] = useState<boolean>(true);

  useEffect(() => {
    if (visible) {
      setSelectedValue(currentValue || '');
      setSearchTerm('');
    }
  }, [visible, currentValue]);

  useEffect(() => {
    filterItems();
  }, [items, searchTerm]);

  useEffect(() => {
    if (items.length > 1) {
      return
    }
    fetchItems()
  }, [servoList, moodList])

  const fetchItems = async () => {
    setLoading(true);
    try {
      let items: EnumItem[] = [];

      if (enumType === 'moods') {
        items = moodList?.map((mood: any) => ({
          label: mood.mood_name,
          description: mood.description,
          gifUrl: mood.url,
          value: mood.mood_name
        }));
      } else if (enumType === 'servos') {
        items = servoList?.map((servo: any) => ({
          label: servo.type,
          description: servo.description,
          gifUrl: servo.use_case,
          value: servo.type
        }));
      }

      // Add "None" option at the beginning
      const noneOption: EnumItem = {
        label: 'None',
        description: 'Clear selection',
        value: ''
      };

      setItems([noneOption, ...items]);
    } catch (error) {
      console.error(`Error fetching ${enumType}:`, error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const filterItems = () => {
    if (!searchTerm.trim()) {
      setFilteredItems(items);
      return;
    }

    const filtered = items.filter(item =>
      item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    setFilteredItems(filtered);
  };

  const handleConfirm = () => {
    onConfirm(selectedValue);
  };

  const handleItemClick = (value: string) => {
    setSelectedValue(value);

    // Auto-confirm if toggle is enabled
    if (autoConfirm) {
      onConfirm(value);
    }
  };

  const renderModalContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center py-8">
          <Spin size="large" />
        </div>
      )
    }
    return (
      <div className="h-[80vh] flex flex-col">
        <div className="px-4 py-4 space-y-3">
          <Input
            placeholder={`Search ${enumType} by name or description...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="large"
            allowClear
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Switch
                checked={autoConfirm}
                onChange={setAutoConfirm}
                size="small"
              />
              <Text className="text-sm ml-2">
                Auto-confirm selection
              </Text>
            </div>
            {!autoConfirm && (
              <Text type="secondary" className="text-xs">
                Click an item to select, then press Confirm
              </Text>
            )}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4">
          <Row gutter={[16, 16]}>
            {filteredItems.map((item) => (
              <Col key={item.value} xs={24} sm={12} md={6} lg={4}>
                {renderItemContent(item)}
              </Col>
            ))}
          </Row>
          {renderNoItemsContent()}
        </div>
      </div>
    )
  }

  const renderNoItemsContent = () => {
    if (filteredItems.length === 0 && !loading) {
      return (
        <div className="text-center py-8">
          <Text type="secondary">
            {searchTerm ? `No ${enumType} found matching "${searchTerm}"` : `No ${enumType} available`}
          </Text>
        </div>
      )
    }
    return null;
  }

  const renderItemContent = (item: EnumItem) => {
    return (
      <Card
        hoverable
        className={`cursor-pointer transition-all duration-200 ${
          selectedValue === item.value
            ? 'border-2 border-blue-500 bg-indigo-500'
            : 'hover:shadow-md border-4 border-gray-200'
        }`}
        style={{ borderRadius: '10px', borderColor: selectedValue === item.value ? '#1677ff' : '#e0e0e0', backgroundColor: selectedValue === item.value ? '#1677ff55' : '#fff' }}
        onClick={() => handleItemClick(item.value)}
      >
        <div className="text-center">
          {item.gifUrl && (
            <div className="mb-3">
              <Image
                src={item.gifUrl}
                alt={item.label}
                width={200}
                height={200}
                style={{ objectFit: 'contain' }}
              />
            </div>
          )}
          <Title level={5} className="mb-2 text-2xl">
            {item.label}
          </Title>
          {item.description && (
            <Text type="secondary" className="text-lg">
              {item.description}
            </Text>
          )}
        </div>
      </Card>
    )
  }

  return (
    <Modal
      title={title}
      open={visible}
      onCancel={onCancel}
      width={'85%'}
      height={'85%'}
      footer={[
        <Button key="cancel" size="large" onClick={onCancel}>
          Cancel
        </Button>,
        <Button key="confirm" type="primary" size="large" onClick={handleConfirm}>
          Confirm
        </Button>
      ]}
    >
      {renderModalContent()}
    </Modal>
  );
};

export default EnumSelectionModal;

