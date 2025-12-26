import React from 'react';
import { Resizable } from "react-resizable";

const ResizableBox = Resizable as any;

interface ResizableTitleProps {
  onResize: (e: React.SyntheticEvent, { size }: { size: { width: number } }) => void;
  width?: number;
  [key: string]: any;
}

const ResizableTitle: React.FC<ResizableTitleProps> = (props) => {
  const { onResize, width, maxWidth, ...restProps } = props;

  if (!width) {
    return <th {...restProps} />;
  }

  return (
    <ResizableBox
      width={width}
      height={0}
      onResize={onResize}
      draggableOpts={{
        enableUserSelectHack: false,
        preventDefault: true
      }}
      handle={
        <span
          className="react-resizable-handle"
          onClick={e => {
            e.stopPropagation();
          }}
        />
      }
      minConstraints={[150, 0]}
      maxConstraints={[1000, 0]}
    >
      <th {...restProps} />
    </ResizableBox>
  );
};

export default ResizableTitle;

