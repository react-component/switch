import * as React from 'react';
import Switch from '../src';

function renderSwitch({
  className,
  style,
  tabIndex,
  title,
  onKeyDown,
}: React.HTMLAttributes<HTMLButtonElement>) {
  return (
    <Switch
      className={className}
      style={style}
      tabIndex={tabIndex}
      title={title}
      onKeyDown={onKeyDown}
    />
  );
}

void renderSwitch;
