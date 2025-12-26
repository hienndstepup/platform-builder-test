import { Button, Input, Space } from 'antd';
import React, { useState } from 'react'

interface IFindAndReplaceBarProps {
  onReplace: (find: string, search: string) => void;
};

const FindAndReplaceBar = (props : IFindAndReplaceBarProps) => {
  const [findValue, setFindValue] = useState<string>('');
  const [searchValue, setSearchValue] = useState<string>('');

  return (
    <Space.Compact direction='horizontal'>
      <Input
        style={{ width: '50%' }}
        placeholder='Find images/audios...'
        value={findValue}
        onChange={e => setFindValue(e.target.value)}
      />
      <Input
        style={{ width: '50%' }}
        placeholder='Replace with...'
        value={searchValue}
        onChange={e => setSearchValue(e.target.value)}
      />
      <Button type="primary"
        disabled={findValue.trim() === '' || searchValue.trim() === ''}
        onClick={() => props.onReplace(findValue, searchValue)}
      >
        YOLO
      </Button>
    </Space.Compact>
  );
};

export default FindAndReplaceBar;

