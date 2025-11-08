/****************************************************************************
 * Copyright 2021 EPAM Systems
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *    http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 ***************************************************************************/

import { TopToolbarIconButton } from './TopToolbarIconButton';

interface AlignControlsProps {
  onAlignLeft: () => void;
  onAlignCenter: () => void;
  onAlignRight: () => void;
  onAlignTop: () => void;
  onAlignMiddle: () => void;
  onAlignBottom: () => void;
  disabledButtons?: string[];
  hiddenButtons?: string[];
  shortcuts?: Record<string, string>;
  isCollapsed?: boolean;
}

export function AlignControls({
  onAlignLeft,
  onAlignCenter,
  onAlignRight,
  onAlignTop,
  onAlignMiddle,
  onAlignBottom,
  disabledButtons = [],
  hiddenButtons = [],
  shortcuts = {},
  isCollapsed = false,
}: AlignControlsProps) {
  const isHidden = (buttonId: string): boolean => {
    return hiddenButtons.includes(buttonId);
  };

  const isDisabled = (buttonId: string): boolean => {
    return disabledButtons.includes(buttonId);
  };

  if (isCollapsed) {
    return null;
  }

  return (
    <>
      <TopToolbarIconButton
        iconName="align-left"
        title="Align Left"
        onClick={onAlignLeft}
        disabled={isDisabled('align-left')}
        isHidden={isHidden('align-left')}
        shortcut={shortcuts['align-left']}
      />
      <TopToolbarIconButton
        iconName="align-center-x"
        title="Align Center Vertical"
        onClick={onAlignCenter}
        disabled={isDisabled('align-center-x')}
        isHidden={isHidden('align-center-x')}
        shortcut={shortcuts['align-center-x']}
      />
      <TopToolbarIconButton
        iconName="align-right"
        title="Align Right"
        onClick={onAlignRight}
        disabled={isDisabled('align-right')}
        isHidden={isHidden('align-right')}
        shortcut={shortcuts['align-right']}
      />
      <TopToolbarIconButton
        iconName="align-top"
        title="Align Top"
        onClick={onAlignTop}
        disabled={isDisabled('align-top')}
        isHidden={isHidden('align-top')}
        shortcut={shortcuts['align-top']}
      />
      <TopToolbarIconButton
        iconName="align-center-y"
        title="Align Center Horizontal"
        onClick={onAlignMiddle}
        disabled={isDisabled('align-center-y')}
        isHidden={isHidden('align-center-y')}
        shortcut={shortcuts['align-center-y']}
      />
      <TopToolbarIconButton
        iconName="align-bottom"
        title="Align Bottom"
        onClick={onAlignBottom}
        disabled={isDisabled('align-bottom')}
        isHidden={isHidden('align-bottom')}
        shortcut={shortcuts['align-bottom']}
      />
    </>
  );
}
