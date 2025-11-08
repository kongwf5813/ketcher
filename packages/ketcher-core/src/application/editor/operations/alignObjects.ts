/****************************************************************************
 * Copyright 2024 EPAM Systems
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

import { ReStruct } from '../../render';
import { EditorSelection } from '../../editor';
import { Vec2 } from 'domain/entities';
import { BaseOperation } from './base';
import { OperationType } from './OperationType';
import { selectionKeys } from '../shared/constants';

export type AlignType =
  | 'left'
  | 'center-x'
  | 'right'
  | 'top'
  | 'center-y'
  | 'bottom';

export class AlignObjects extends BaseOperation {
  private readonly alignType: AlignType;
  private readonly selection: EditorSelection;

  constructor(alignType: AlignType, selection: EditorSelection) {
    super(OperationType.ALIGN_OBJECTS);
    this.alignType = alignType;
    this.selection = selection;
  }

  execute(restruct: ReStruct) {
    debugger;
    const selectedObjects: Record<string, Map<number, any>> = {};

    // 为每种对象类型创建Map
    selectionKeys.forEach((key) => {
      if (this.selection[key] && this.selection[key].length > 0) {
        selectedObjects[key] = new Map();
        this.selection[key].forEach((id) => {
          if (restruct.molecule[key].has(id)) {
            selectedObjects[key].set(id, restruct.molecule[key].get(id));
          }
        });
      }
    });

    // 检查是否有选中对象
    const hasSelectedObjects = Object.values(selectedObjects).some(
      (map) => map.size > 0,
    );
    if (!hasSelectedObjects) {
      return false;
    }

    // 计算边界框
    const boundingBox = this.calculateBoundingBox(restruct, selectedObjects);
    if (!boundingBox) {
      return false;
    }

    // 计算对齐点
    const alignmentPoint = this.calculateAlignmentPoint(
      boundingBox,
      this.alignType,
    );

    // 执行对齐操作
    this.alignObjects(restruct, selectedObjects, alignmentPoint);

    return true;
  }

  private calculateBoundingBox(
    restruct: ReStruct,
    selectedObjects: Record<string, Map<number, any>>,
  ): { minX: number; minY: number; maxX: number; maxY: number } | null {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    // 处理原子
    if (selectedObjects.atoms) {
      selectedObjects.atoms.forEach((atom) => {
        minX = Math.min(minX, atom.pp.x);
        minY = Math.min(minY, atom.pp.y);
        maxX = Math.max(maxX, atom.pp.x);
        maxY = Math.max(maxY, atom.pp.y);
      });
    }

    // 处理反应箭头
    if (selectedObjects.rxnArrows) {
      selectedObjects.rxnArrows.forEach((arrow) => {
        const start = arrow.pp[0];
        const end = arrow.pp[1];
        minX = Math.min(minX, start.x, end.x);
        minY = Math.min(minY, start.y, end.y);
        maxX = Math.max(maxX, start.x, end.x);
        maxY = Math.max(maxY, start.y, end.y);
      });
    }

    // 处理文本
    if (selectedObjects.texts) {
      selectedObjects.texts.forEach((text) => {
        const box = text.getVBox();
        minX = Math.min(minX, box.minX);
        minY = Math.min(minY, box.minY);
        maxX = Math.max(maxX, box.maxX);
        maxY = Math.max(maxY, box.maxY);
      });
    }

    // 检查是否有有效的边界框
    if (
      minX === Infinity ||
      minY === Infinity ||
      maxX === -Infinity ||
      maxY === -Infinity
    ) {
      return null;
    }

    return { minX, minY, maxX, maxY };
  }

  private calculateAlignmentPoint(
    boundingBox: { minX: number; minY: number; maxX: number; maxY: number },
    alignType: AlignType,
  ): Vec2 {
    const { minX, minY, maxX, maxY } = boundingBox;
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    switch (alignType) {
      case 'left':
        return new Vec2(minX, centerY);
      case 'center-x':
        return new Vec2(centerX, centerY);
      case 'right':
        return new Vec2(maxX, centerY);
      case 'top':
        return new Vec2(centerX, minY);
      case 'center-y':
        return new Vec2(centerX, centerY);
      case 'bottom':
        return new Vec2(centerX, maxY);
      default:
        return new Vec2(centerX, centerY);
    }
  }

  private alignObjects(
    restruct: ReStruct,
    selectedObjects: Record<string, Map<number, any>>,
    alignmentPoint: Vec2,
  ) {
    // 计算每个对象到对齐点的偏移量并移动它们
    // 这里简化实现，实际需要根据不同类型对象进行调整

    // 处理原子
    if (selectedObjects.atoms) {
      const atomsArray = Array.from(selectedObjects.atoms.keys());
      const atomPositions = atomsArray.map(
        (id) => restruct.molecule.atoms.get(id)?.pp,
      );
      const atomsCenter = this.calculateCenter(
        atomPositions.filter((p): p is Vec2 => !!p),
      );
      const offset = alignmentPoint.sub(atomsCenter);

      atomsArray.forEach((id) => {
        const atom = restruct.molecule.atoms.get(id);
        if (!atom) {
          return;
        }
        atom.pp = atom.pp.add(offset);
        restruct.molecule.atoms.set(id, atom);
      });
    }

    // 处理反应箭头
    if (selectedObjects.rxnArrows) {
      const arrowsArray = Array.from(selectedObjects.rxnArrows.keys());
      arrowsArray.forEach((id) => {
        const arrow = restruct.molecule.rxnArrows.get(id);
        if (!arrow) {
          return;
        }
        const arrowCenter = new Vec2(
          (arrow.pos[0].x + arrow.pos[1].x) / 2,
          (arrow.pos[0].y + arrow.pos[1].y) / 2,
        );
        const offset = alignmentPoint.sub(arrowCenter);

        arrow.pos[0] = arrow.pos[0].add(offset);
        arrow.pos[1] = arrow.pos[1].add(offset);
        restruct.molecule.rxnArrows.set(id, arrow);
      });
    }

    // 处理文本
    if (selectedObjects.texts) {
      const textsArray = Array.from(selectedObjects.texts.keys());
      textsArray.forEach((id) => {
        const text = restruct.molecule.texts.get(id);
        if (!text) {
          return;
        }
        const textPos = text.position;
        const offset = alignmentPoint.sub(textPos);

        text.position = text.position.add(offset);
        restruct.molecule.texts.set(id, text);
      });
    }
  }

  private calculateCenter(positions: Vec2[]): Vec2 {
    if (positions.length === 0) {
      return new Vec2(0, 0);
    }

    const sum = positions.reduce((acc, pos) => acc.add(pos), new Vec2(0, 0));
    return sum.scaled(1 / positions.length);
  }
}
