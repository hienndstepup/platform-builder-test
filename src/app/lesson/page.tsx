'use client';

import { BookOutlined, DeleteOutlined, PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Card, Input, Modal, Select, Skeleton, Tag, Typography, message } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import ActivityApi from '@/api/activity';
import ActivityDetail from '@/components/activity-detail/ActivityDetail';

const { Title, Text } = Typography;

interface Activity {
  id: string;
  name: string;
  botId: string;
  status: string;
}

interface DeleteActivityModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLoading?: boolean;
  activityName: string;
}

const DeleteActivityModal = ({ isOpen, onConfirm, onCancel, confirmLoading, activityName }: DeleteActivityModalProps) => {
  return (
    <Modal
      title="Delete Activity"
      open={isOpen}
      onOk={onConfirm}
      onCancel={onCancel}
      okText="Delete"
      cancelText="Cancel"
      okType="danger"
      confirmLoading={confirmLoading}
    >
      <p>
        Are you sure you want to delete "<strong>{activityName}</strong>"?
        This action cannot be undone.
      </p>
    </Modal>
  );
};

const LessonPage = () => {
  const [lessonData, setLessonData] = useState<Activity[]>([]);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [activityToDelete, setActivityToDelete] = useState<{id: string, name: string} | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'init' | 'reviewed_1' | 'reviewed_2' | 'reviewed_3'>('all');
  const [loading, setLoading] = useState(false);
  const [creatingActivity, setCreatingActivity] = useState(false);
  const [deletingActivityId, setDeletingActivityId] = useState<string | null>(null);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);

  const renderStatusBadge = (status: string) => {
    const normalized = (status || '').toLowerCase();
    switch (normalized) {
      case 'reviewed_1':
        return <Tag color="#3b82f6cc" style={{ borderRadius: 6, padding: '0 8px', fontWeight: 600, fontSize: 11 }}>Reviewed 1</Tag>;
      case 'reviewed_2':
        return <Tag color="#f59e0bcc" style={{ borderRadius: 6, padding: '0 8px', fontWeight: 600, fontSize: 11 }}>Reviewed 2</Tag>;
      case 'reviewed_3':
        return <Tag color="#10b981cc" style={{ borderRadius: 6, padding: '0 8px', fontWeight: 600, fontSize: 11 }}>Reviewed 3</Tag>;
      case 'init':
      default:
        return <Tag color="#94a3b8cc" style={{ borderRadius: 6, padding: '0 8px', fontWeight: 600, fontSize: 11 }}>Init</Tag>;
    }
  }

  // Fetch activities from API
  const fetchActivities = async () => {
    try {
      setLoading(true);
      const response = await ActivityApi.getListActivity();
      if (response.data && Array.isArray(response.data)) {
        setLessonData(response.data);
      }
    } catch (error: any) {
      console.error('Error fetching activities:', error);
      message.error('Failed to load activities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  // Filter activities based on search query
  const filteredLessonData = useMemo(() => {
    if (!searchQuery.trim()) {
      // Apply only status filter when no search query
      return lessonData.filter((lesson) => {
        if (statusFilter === 'all') return true;
        return (lesson.status || '').toLowerCase() === statusFilter;
      });
    }

    const query = searchQuery.toLowerCase().trim();
    return lessonData.filter((lesson) => {
      const nameMatch = lesson.name?.toLowerCase().includes(query);
      const idMatch = lesson.id?.toLowerCase().includes(query);
      const botIdMatch = lesson.botId?.toLowerCase().includes(query);
      const matchesSearch = nameMatch || idMatch || botIdMatch;
      const matchesStatus = statusFilter === 'all' ? true : (lesson.status || '').toLowerCase() === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [lessonData, searchQuery, statusFilter]);

  const handleDeleteClick = (activityId: string, activityName: string, event: React.MouseEvent) => {
    event.stopPropagation(); // Prevent triggering onSelect
    setActivityToDelete({ id: activityId, name: activityName });
    setDeleteModalVisible(true);
  };

  const handleDeleteConfirm = async () => {
    if (activityToDelete) {
      try {
        setDeletingActivityId(activityToDelete.id);
        await ActivityApi.deleteActivity(activityToDelete.id);
        message.success('Activity deleted successfully');
        setDeleteModalVisible(false);
        setActivityToDelete(null);
        // Refresh the list
        await fetchActivities();
      } catch (error: any) {
        console.error('Error deleting activity:', error);
        message.error('Failed to delete activity');
      } finally {
        setDeletingActivityId(null);
      }
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalVisible(false);
    setActivityToDelete(null);
  };

  const handleReload = async () => {
    await fetchActivities();
  };

  const handleAddActivity = async () => {
    try {
      setCreatingActivity(true);
      await ActivityApi.createActivity({
        name: 'New Activity',
        status: 'init',
        template: {},
        creative_concept: '',
        learning_material: '',
        parts: []
      });
      message.success('Activity created successfully');
      await fetchActivities();
    } catch (error: any) {
      console.error('Error creating activity:', error);
      message.error('Failed to create activity');
    } finally {
      setCreatingActivity(false);
    }
  };

  const handleSelect = (activity: Activity) => {
    setSelectedActivity(activity);
  };

  const handleReturnToList = () => {
    setSelectedActivity(null);
    fetchActivities();
  };

  const handleSwitchToActivity = (activityId: string) => {
    const activity = lessonData.find(a => a.id === activityId);
    if (activity) {
      setSelectedActivity(activity);
    } else {
      // If activity not in current list, fetch it
      setSelectedActivity({
        id: activityId,
        name: 'Loading...',
        botId: 'N/A',
        status: 'init'
      });
    }
  };

  const renderHeader = () => {
    return (
      <div className="flex justify-between items-center mb-6 px-1">
        <div className="flex items-center gap-3">
          <Title level={4} style={{
            margin: 0,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontWeight: 700,
            fontSize: '24px',
          }}>
            Activities
          </Title>
          <div
            className="px-3 py-1 rounded-full shadow-sm"
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: '1px solid rgba(252, 182, 159, 0.3)'
            }}
          >
            <Text style={{
              fontSize: '14px',
              fontWeight: 600,
              color: '#ffffff'
            }}>
              {searchQuery ? `${filteredLessonData.length}/${lessonData.length}` : lessonData.length}
            </Text>
          </div>
          {/* Search Bar */}
          <div className="flex-1 max-w-xs mx-4">
            <Input
              placeholder="Search activities..."
              prefix={<SearchOutlined className="text-gray-400" />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              allowClear
              size="small"
              style={{
                background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                border: '1px solid rgba(148, 163, 184, 0.3)',
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                height: '32px',
              }}
              className="hover:border-blue-300 focus:border-blue-400 transition-colors duration-200"
            />
          </div>
          {/* Status Filter */}
          <Select
            size="small"
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as typeof statusFilter)}
            options={[
              { label: 'All', value: 'all' },
              { label: 'Init', value: 'init' },
              { label: 'Reviewed 1', value: 'reviewed_1' },
              { label: 'Reviewed 2', value: 'reviewed_2' },
              { label: 'Reviewed 3', value: 'reviewed_3' },
            ]}
            style={{ minWidth: 130 }}
          />
        </div>
        <div className="flex gap-2 items-center">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleAddActivity}
            loading={creatingActivity}
            size="small"
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              borderRadius: '10px',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
              fontWeight: 600,
              height: '34px',
              padding: '0 14px'
            }}
          >
            Add Activity
          </Button>
          <Button
            type="default"
            icon={<ReloadOutlined />}
            onClick={handleReload}
            loading={loading}
            size="small"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              border: '1px solid rgba(148, 163, 184, 0.3)',
              borderRadius: '10px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              height: '34px',
              padding: '0 14px',
              color: '#64748b',
              fontWeight: 500
            }}
          >
            Reload
          </Button>
        </div>
      </div>
    )
  }

  const renderActivityList = () => {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {filteredLessonData.map((lesson, index) => {
          // Create different subtle gradients for variety
          const gradients = [
            'linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)',
            'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)',
            'linear-gradient(135deg, #ffffff 0%, #fef7ff 100%)',
            'linear-gradient(135deg, #ffffff 0%, #fffbeb 100%)',
            'linear-gradient(135deg, #ffffff 0%, #fdf2f8 100%)',
            'linear-gradient(135deg, #ffffff 0%, #f0fdfa 100%)'
          ];
          const borderColors = [
            'rgba(59, 130, 246, 0.15)',
            'rgba(34, 197, 94, 0.15)',
            'rgba(168, 85, 247, 0.15)',
            'rgba(245, 158, 11, 0.15)',
            'rgba(236, 72, 153, 0.15)',
            'rgba(20, 184, 166, 0.15)'
          ];
          return (
            <Card
              key={lesson.id}
              hoverable
              size="small"
              className="group transition-all duration-200 hover:shadow-xl border-0 hover:scale-[1.03]"
              style={{
                background: gradients[index % gradients.length],
                borderRadius: '12px',
                border: `1px solid ${borderColors[index % borderColors.length]}`,
                cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                position: 'relative',
                overflow: 'hidden',
                height: 'fit-content'
              }}
              styles={{
                body: {
                  padding: '14px',
                  position: 'relative'
                }
              }}
              onClick={() => handleSelect(lesson)}
            >
            {/* Top accent border with varied colors */}
            <div
              className="absolute left-0 top-0 right-0 h-1.5 opacity-70 group-hover:opacity-100 transition-opacity duration-200"
              style={{
                background: [
                  'linear-gradient(90deg, #3b82f6, #1d4ed8)',
                  'linear-gradient(90deg, #22c55e, #15803d)',
                  'linear-gradient(90deg, #a855f7, #7c3aed)',
                  'linear-gradient(90deg, #f59e0b, #d97706)',
                  'linear-gradient(90deg, #ec4899, #be185d)',
                  'linear-gradient(90deg, #14b8a6, #0d9488)'
                ][index % 6]
              }}
            />

            <Skeleton loading={loading} active paragraph={{ rows: 1 }}>
              <div className="space-y-3">
                {/* Header with icon and delete button */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <div
                      className="flex items-center justify-center w-6 h-6 rounded-lg shadow-sm group-hover:shadow-md transition-all duration-200 shrink-0"
                      style={{
                        background: [
                          'linear-gradient(135deg, #dbeafe, #bfdbfe)',
                          'linear-gradient(135deg, #dcfce7, #bbf7d0)',
                          'linear-gradient(135deg, #f3e8ff, #e9d5ff)',
                          'linear-gradient(135deg, #fef3c7, #fde68a)',
                          'linear-gradient(135deg, #fce7f3, #fbcfe8)',
                          'linear-gradient(135deg, #ccfbf1, #99f6e4)'
                        ][index % 6]
                      }}
                    >
                      <BookOutlined
                        className="text-xs"
                        style={{
                          color: [
                            '#1d4ed8',
                            '#15803d',
                            '#7c3aed',
                            '#d97706',
                            '#be185d',
                            '#0d9488'
                          ][index % 6]
                        }}
                      />
                    </div>
                    <Text
                      strong
                      className="text-gray-900 group-hover:text-blue-700 transition-colors duration-200 truncate"
                      style={{
                        fontSize: '16px',
                        fontWeight: 600,
                        lineHeight: '1.3'
                      }}
                      title={lesson.name}
                    >
                      {lesson.name}
                    </Text>
                    <span title={lesson.status} className="ml-1">
                      {renderStatusBadge(lesson.status)}
                    </span>
                  </div>
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    size="small"
                    loading={deletingActivityId === lesson.id}
                    onClick={(e) => handleDeleteClick(lesson.id, lesson.name, e)}
                    className="opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-50 shrink-0"
                    style={{
                      color: '#ef4444',
                      border: 'none',
                      borderRadius: '4px',
                      width: '24px',
                      height: '24px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px'
                    }}
                    title="Delete Activity"
                  />
                </div>

                {/* Activity ID */}
                <div className="flex flex-col justify-center gap-2">
                  <Text
                    type="secondary"
                    className="inline-flex items-center px-2 py-1 rounded text-xs font-mono group-hover:shadow-sm transition-all duration-200 truncate"
                    title={lesson.id}
                    style={{
                      fontSize: '14px',
                      letterSpacing: '0.025em',
                      color: '#64748b',
                      maxWidth: '100%',
                      background: [
                        'linear-gradient(135deg, #f1f5f9, #e2e8f0)',
                        'linear-gradient(135deg, #f0fdf4, #dcfce7)',
                        'linear-gradient(135deg, #faf5ff, #f3e8ff)',
                        'linear-gradient(135deg, #fffbeb, #fef3c7)',
                        'linear-gradient(135deg, #fdf2f8, #fce7f3)',
                        'linear-gradient(135deg, #f0fdfa, #ccfbf1)'
                      ][index % 6],
                      border: `1px solid ${borderColors[index % borderColors.length]}`
                    }}
                  >
                    {lesson.id}
                  </Text>
                  <Text
                    type="secondary"
                    className="inline-flex items-center px-2 py-1 rounded text-xs font-mono group-hover:shadow-sm transition-all duration-200 truncate"
                    title={lesson.id}
                    style={{
                      fontSize: '14px',
                      letterSpacing: '0.025em',
                      maxWidth: '100%',
                      color: [
                        '#1d4ed8',
                        '#15803d',
                        '#7c3aed',
                        '#d97706',
                        '#be185d',
                        '#0d9488'
                      ][index % 6],
                      fontWeight: '600',
                    }}
                  >
                    Bot ID: {lesson.botId === 'None' ? 'N/A' : lesson.botId}
                  </Text>
                </div>
              </div>
            </Skeleton>
          </Card>
          );
        })}
        {/* Loading skeleton cards */}
        {loading && filteredLessonData.length === 0 && (
          <>
            {Array.from({ length: 8 }).map((_, index) => {
              const gradients = [
                'linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)',
                'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)',
                'linear-gradient(135deg, #ffffff 0%, #fef7ff 100%)',
                'linear-gradient(135deg, #ffffff 0%, #fffbeb 100%)',
                'linear-gradient(135deg, #ffffff 0%, #fdf2f8 100%)',
                'linear-gradient(135deg, #ffffff 0%, #f0fdfa 100%)'
              ];
              const borderColors = [
                'rgba(59, 130, 246, 0.15)',
                'rgba(34, 197, 94, 0.15)',
                'rgba(168, 85, 247, 0.15)',
                'rgba(245, 158, 11, 0.15)',
                'rgba(236, 72, 153, 0.15)',
                'rgba(20, 184, 166, 0.15)'
              ];

              return (
                <Card
                  key={`skeleton-${index}`}
                  size="small"
                  style={{
                    background: gradients[index % gradients.length],
                    borderRadius: '12px',
                    border: `1px solid ${borderColors[index % borderColors.length]}`,
                    height: 'fit-content'
                  }}
                  styles={{
                    body: {
                      padding: '14px'
                    }
                  }}
                >
                  <Skeleton loading={true} active paragraph={{ rows: 1 }} />
                </Card>
              );
            })}
          </>
        )}

        {/* No results found */}
        {!loading && searchQuery && filteredLessonData.length === 0 && lessonData.length > 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-12">
            <div
              className="flex items-center justify-center w-16 h-16 rounded-full mb-4"
              style={{
                background: 'linear-gradient(135deg, #f1f5f9, #e2e8f0)'
              }}
            >
              <SearchOutlined className="text-2xl text-gray-400" />
            </div>
            <Text className="text-gray-500 text-center">
              No activities found matching "<strong>{searchQuery}</strong>"
            </Text>
            <Text type="secondary" className="text-sm mt-1">
              Try searching with different keywords or clear the search to see all activities
            </Text>
          </div>
        )}
      </div>
    )
  }

  // If an activity is selected, show ActivityDetail
  if (selectedActivity) {
    return (
      <ActivityDetail
        activity={{
          id: selectedActivity.id,
          name: selectedActivity.name,
          template: {},
          creative_concept: '',
          learning_material: ''
        }}
        returnToList={handleReturnToList}
        switchToActivity={handleSwitchToActivity}
      />
    );
  }

  // Otherwise show the activity list
  return (
    <div
      className="p-6 rounded-2xl"
      style={{
        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%)',
        border: '0px solid rgba(148, 163, 184, 0.2)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)'
      }}
    >
      {renderHeader()}
      {renderActivityList()}
      <DeleteActivityModal
        isOpen={deleteModalVisible}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        confirmLoading={deletingActivityId === activityToDelete?.id}
        activityName={activityToDelete?.name || ''}
      />
    </div>
  )
}

export default LessonPage;
