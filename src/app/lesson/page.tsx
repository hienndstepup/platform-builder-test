'use client';

import { useMemo, useState } from 'react';
import mockup from '@/data/mockup';

// Icon components using SVG
const BookOutlined = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg className={className} style={style} fill="currentColor" viewBox="0 0 24 24" width="16" height="16">
    <path d="M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z"/>
  </svg>
);

const DeleteOutlined = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" width="16" height="16">
    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
  </svg>
);

const PlusOutlined = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" width="16" height="16">
    <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
  </svg>
);

const ReloadOutlined = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" width="16" height="16">
    <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
  </svg>
);

const SearchOutlined = ({ className }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24" width="16" height="16">
    <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
  </svg>
);

interface Activity {
  id: string;
  name: string;
  botId: string;
  status: string;
}

const LessonPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'init' | 'reviewed_1' | 'reviewed_2' | 'reviewed_3'>('all');
  const [loading, setLoading] = useState(false);

  const renderStatusBadge = (status: string) => {
    const normalized = (status || '').toLowerCase();
    switch (normalized) {
      case 'reviewed_1':
        return (
          <span
            className="inline-flex items-center px-2 py-0 rounded"
            style={{
              backgroundColor: '#3b82f6cc',
              borderRadius: 6,
              padding: '0 8px',
              fontWeight: 600,
              fontSize: 11,
              color: '#ffffff'
            }}
          >
            Reviewed 1
          </span>
        );
      case 'reviewed_2':
        return (
          <span
            className="inline-flex items-center px-2 py-0 rounded"
            style={{
              backgroundColor: '#f59e0bcc',
              borderRadius: 6,
              padding: '0 8px',
              fontWeight: 600,
              fontSize: 11,
              color: '#ffffff'
            }}
          >
            Reviewed 2
          </span>
        );
      case 'reviewed_3':
        return (
          <span
            className="inline-flex items-center px-2 py-0 rounded"
            style={{
              backgroundColor: '#10b981cc',
              borderRadius: 6,
              padding: '0 8px',
              fontWeight: 600,
              fontSize: 11,
              color: '#ffffff'
            }}
          >
            Reviewed 3
          </span>
        );
      case 'init':
      default:
        return (
          <span
            className="inline-flex items-center px-2 py-0 rounded"
            style={{
              backgroundColor: '#94a3b8cc',
              borderRadius: 6,
              padding: '0 8px',
              fontWeight: 600,
              fontSize: 11,
              color: '#ffffff'
            }}
          >
            Init
          </span>
        );
    }
  };

  // Filter activities based on search query
  const filteredLessonData = useMemo(() => {
    if (!searchQuery.trim()) {
      // Apply only status filter when no search query
      return mockup.filter((lesson) => {
        if (statusFilter === 'all') return true;
        return (lesson.status || '').toLowerCase() === statusFilter;
      });
    }

    const query = searchQuery.toLowerCase().trim();
    return mockup.filter((lesson) => {
      const nameMatch = lesson.name?.toLowerCase().includes(query);
      const idMatch = lesson.id?.toLowerCase().includes(query);
      const botIdMatch = lesson.botId?.toLowerCase().includes(query);
      const matchesSearch = nameMatch || idMatch || botIdMatch;
      const matchesStatus = statusFilter === 'all' ? true : (lesson.status || '').toLowerCase() === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [searchQuery, statusFilter]);

  const handleReload = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500);
  };

  const renderHeader = () => {
    return (
      <div className="flex justify-between items-center mb-6 px-1">
        <div className="flex items-center gap-3">
          <h4
            className="m-0"
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              fontWeight: 700,
              fontSize: '24px',
            }}
          >
            Activities
          </h4>
          <div
            className="px-3 py-1 rounded-full shadow-sm"
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: '1px solid rgba(252, 182, 159, 0.3)'
            }}
          >
            <span
              style={{
                fontSize: '14px',
                fontWeight: 600,
                color: '#ffffff'
              }}
            >
              {searchQuery ? `${filteredLessonData.length}/${mockup.length}` : mockup.length}
            </span>
          </div>
          {/* Search Bar */}
          <div className="flex-1 max-w-xs mx-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchOutlined className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-1.5 text-sm rounded-lg border transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
                style={{
                  background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                  border: '1px solid rgba(148, 163, 184, 0.3)',
                  borderRadius: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                  height: '32px',
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <span className="text-gray-400 hover:text-gray-600">×</span>
                </button>
              )}
            </div>
          </div>
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="px-3 py-1.5 text-sm rounded-lg border transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              border: '1px solid rgba(148, 163, 184, 0.3)',
              borderRadius: '8px',
              minWidth: 130,
              height: '32px',
            }}
          >
            <option value="all">All</option>
            <option value="init">Init</option>
            <option value="reviewed_1">Reviewed 1</option>
            <option value="reviewed_2">Reviewed 2</option>
            <option value="reviewed_3">Reviewed 3</option>
          </select>
        </div>
        <div className="flex gap-2 items-center">
          <button
            onClick={() => {}}
            disabled={false}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 text-sm font-semibold rounded-lg shadow-md transition-all duration-200 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              borderRadius: '10px',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
              fontWeight: 600,
              height: '34px',
              padding: '0 14px',
              color: '#ffffff'
            }}
          >
            <PlusOutlined />
            Add Activity
          </button>
          <button
            type="button"
            onClick={handleReload}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 text-sm font-medium rounded-lg shadow-sm transition-all duration-200 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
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
            <ReloadOutlined />
            Reload
          </button>
        </div>
      </div>
    );
  };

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
            <div
              key={lesson.id}
              className="group transition-all duration-200 hover:shadow-xl border-0 hover:scale-[1.03] cursor-pointer relative overflow-hidden"
              style={{
                background: gradients[index % gradients.length],
                borderRadius: '12px',
                border: `1px solid ${borderColors[index % borderColors.length]}`,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                height: 'fit-content'
              }}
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

              <div className="p-3.5 relative">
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
                      <span
                        className="text-gray-900 group-hover:text-blue-700 transition-colors duration-200 truncate"
                        style={{
                          fontSize: '16px',
                          fontWeight: 600,
                          lineHeight: '1.3'
                        }}
                        title={lesson.name}
                      >
                        {lesson.name}
                      </span>
                      <span title={lesson.status} className="ml-1">
                        {renderStatusBadge(lesson.status)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle delete
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-red-50 shrink-0 flex items-center justify-center"
                      style={{
                        color: '#ef4444',
                        border: 'none',
                        borderRadius: '4px',
                        width: '24px',
                        height: '24px',
                        fontSize: '12px'
                      }}
                      title="Delete Activity"
                    >
                      <DeleteOutlined />
                    </button>
                  </div>

                  {/* Activity ID */}
                  <div className="flex flex-col justify-center gap-2">
                    <span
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
                    </span>
                    <span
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
                    </span>
                  </div>
                </div>
              </div>
            </div>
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
                <div
                  key={`skeleton-${index}`}
                  className="p-3.5"
                  style={{
                    background: gradients[index % gradients.length],
                    borderRadius: '12px',
                    border: `1px solid ${borderColors[index % borderColors.length]}`,
                    height: 'fit-content'
                  }}
                >
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* No results found */}
        {!loading && searchQuery && filteredLessonData.length === 0 && mockup.length > 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-12">
            <div
              className="flex items-center justify-center w-16 h-16 rounded-full mb-4"
              style={{
                background: 'linear-gradient(135deg, #f1f5f9, #e2e8f0)'
              }}
            >
              <SearchOutlined className="text-2xl text-gray-400" />
            </div>
            <p className="text-gray-500 text-center">
              No activities found matching "<strong>{searchQuery}</strong>"
            </p>
            <p className="text-sm mt-1 text-gray-400">
              Try searching with different keywords or clear the search to see all activities
            </p>
          </div>
        )}
      </div>
    );
  };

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
    </div>
  );
};

export default LessonPage;