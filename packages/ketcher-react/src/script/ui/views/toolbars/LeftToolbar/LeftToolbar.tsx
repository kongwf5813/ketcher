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

import { FC, MutableRefObject, useRef } from 'react';
import { IMAGE_KEY } from 'ketcher-core';
import {
  ToolbarGroupItem,
  ToolbarGroupItemCallProps,
  ToolbarGroupItemProps,
} from '../ToolbarGroupItem';
import { ToolbarItem, ToolbarItemVariant } from '../toolbar.types';
import {
  arrowsOptions,
  bondCommon,
  bondQuery,
  bondSpecial,
  bondStereo,
  mappingOptions,
  rGroupOptions,
  selectOptions,
  shapeOptions,
} from './leftToolbarOptions';

import { ArrowScroll } from '../ArrowScroll';
import { Bond } from './Bond';
import { RGroup } from './RGroup';
import { Shape } from './Shape';
import classes from './LeftToolbar.module.less';
import clsx from 'clsx';
import { useInView } from 'react-intersection-observer';
import { useResizeObserver } from '../../../../../hooks';

interface LeftToolbarProps
  extends Omit<ToolbarGroupItemProps, 'id' | 'options'> {
  className?: string;
}

type LeftToolbarCallProps = ToolbarGroupItemCallProps;

type Props = LeftToolbarProps & LeftToolbarCallProps;

const LeftToolbar = (props: Props) => {
  const { className, ...rest } = props;
  const { ref, height } = useResizeObserver<HTMLDivElement>();
  const scrollRef = useRef() as MutableRefObject<HTMLDivElement>;
  const [startRef, startInView] = useInView({ threshold: 1 });
  const [endRef, endInView] = useInView({ threshold: 1 });
  const sizeRef = useRef() as MutableRefObject<HTMLDivElement>;

  type ItemProps = {
    id: ToolbarItemVariant;
    options?: ToolbarItem[];
    dataTestId?: string;
  };
  const Item = ({ id, options, dataTestId }: ItemProps) =>
    ToolbarGroupItem({ id, options, dataTestId, ...rest });

  const scrollUp = () => {
    scrollRef.current.scrollTop -= sizeRef.current.offsetHeight;
  };

  const scrollDown = () => {
    scrollRef.current.scrollTop += sizeRef.current.offsetHeight;
  };

  const status = rest.status;

  type GridItemProps = ItemProps & {
    row: number;
    col: number;
  };

  // 创建一个网格布局的组件
  const GridGroup: FC<{ items?: GridItemProps[]; className?: string }> = ({
    items,
    className,
  }) => {
    // 过滤可见的项目
    const visibleItems: GridItemProps[] = [];
    if (items) {
      items.forEach((item) => {
        let visible = true;
        if (status[item.id]?.hidden) {
          visible = false;
        } else if (item.options?.every((option) => status[option.id]?.hidden)) {
          visible = false;
        }
        if (visible) visibleItems.push(item);
      });
    }

    // 计算网格的最大行和列
    const maxRow = visibleItems.reduce(
      (max, item) => Math.max(max, item.row),
      0,
    );
    const maxCol = visibleItems.reduce(
      (max, item) => Math.max(max, item.col),
      0,
    );

    // 创建网格单元格
    const gridCells: React.ReactNode[] = [];
    for (let row = 0; row <= maxRow; row++) {
      for (let col = 0; col <= maxCol; col++) {
        // 查找当前单元格的项目
        const item = visibleItems.find((i) => i.row === row && i.col === col);
        if (item) {
          // 渲染工具按钮
          switch (item.id) {
            case 'bond-common':
              gridCells.push(
                <Bond {...rest} height={height} key={`${row}-${col}`} />,
              );
              break;
            case 'rgroup':
              gridCells.push(<RGroup {...rest} key={`${row}-${col}`} />);
              break;
            case 'shapes':
              gridCells.push(<Shape {...rest} key={`${row}-${col}`} />);
              break;
            case 'bonds':
              gridCells.push(
                <Item
                  id={item.id}
                  options={item.options}
                  key={`${row}-${col}`}
                  dataTestId="bonds"
                />,
              );
              break;
            default:
              gridCells.push(
                <Item
                  id={item.id}
                  options={item.options}
                  key={`${row}-${col}`}
                />,
              );
          }
        } else {
          // 渲染空单元格
          gridCells.push(
            <div className={classes.emptyCell} key={`${row}-${col}`} />,
          );
        }
      }
    }

    return visibleItems.length ? (
      <div className={clsx(classes.twoColumnGrid, className)}>{gridCells}</div>
    ) : null;
  };

  return (
    <div
      data-testid="left-toolbar"
      className={clsx(classes.root, className)}
      ref={ref}
    >
      <div
        className={classes.buttons}
        ref={scrollRef}
        data-testid="left-toolbar-buttons"
      >
        <div className={classes.listener} ref={startRef}>
          <GridGroup
            items={[
              // 第一列
              { id: 'hand', row: 1, col: 1 },
              { id: 'select-rectangle', row: 0, col: 0 },
              { id: 'select-lasso', row: 0, col: 1 },
              { id: 'erase', row: 1, col: 0 },
              { id: 'bond-single', row: 2, col: 0 },
              { id: 'bond-double', row: 2, col: 1 },
              { id: 'bond-triple', row: 3, col: 0 },
              { id: 'bond-aromatic', row: 3, col: 1 },
              { id: 'bond-up', row: 4, col: 0 },
              { id: 'bond-down', row: 4, col: 1 },
              { id: 'bond-any', row: 5, col: 0 },
              { id: 'bond-singlebold', row: 8, col: 0 },
              {
                id: 'bonds',
                options: [
                  ...bondCommon,
                  ...bondQuery,
                  ...bondSpecial,
                  ...bondStereo,
                ],
                row: 5,
                col: 1,
              },
              { id: 'chain', row: 6, col: 0 },
              { id: 'text', row: 6, col: 1 },
              { id: 'shapes', options: shapeOptions, row: 7, col: 0 },
              { id: 'arrows', options: arrowsOptions, row: 7, col: 1 },
              { id: 'sgroup', row: 8, col: 1 },

              // { id: 'enhanced-stereo', row: 3, col: 1 },
              { id: 'charge-plus', row: 9, col: 0 },
              { id: 'charge-minus', row: 9, col: 1 },
              { id: 'reaction-plus', row: 10, col: 0 },
              { id: 'rgroup', options: rGroupOptions, row: 10, col: 1 },
              {
                id: 'reaction-mapping-tools',
                options: mappingOptions,
                row: 11,
                col: 0,
              },
              { id: IMAGE_KEY, row: 11, col: 1 },
            ]}
          />
        </div>

        {/* 保留sizeRef和endRef用于滚动功能 */}
        <div className={classes.listener} ref={sizeRef}></div>
        <div ref={endRef}></div>
      </div>
      {height && scrollRef?.current?.scrollHeight > height && (
        <ArrowScroll
          startInView={startInView}
          endInView={endInView}
          scrollUp={scrollUp}
          scrollDown={scrollDown}
        />
      )}
    </div>
  );
};

export type { LeftToolbarProps, LeftToolbarCallProps };
export { LeftToolbar };
