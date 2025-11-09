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

  invert() {
    return new AlignObjects(this.alignType, this.selection);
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
    const struct = restruct.molecule;

    // 根据对齐类型计算偏移量
    const offset = this.calculateOffset(
      restruct,
      selectedObjects,
      alignmentPoint,
    );

    if (!offset) return;

    // 处理原子
    if (selectedObjects.atoms && selectedObjects.atoms.size > 0) {
      // 移动原子
      selectedObjects.atoms.forEach((atom) => {
        atom.pp.x += offset.x;
        atom.pp.y += offset.y;
      });
    }

    // 移动反应箭头
    if (selectedObjects.rxnArrows) {
      selectedObjects.rxnArrows.forEach((arrow) => {
        arrow.pp[0].x += offset.x;
        arrow.pp[0].y += offset.y;
        arrow.pp[1].x += offset.x;
        arrow.pp[1].y += offset.y;
      });
    }

    // 移动反应加号
    if (selectedObjects.rxnPluses) {
      selectedObjects.rxnPluses.forEach((plus) => {
        plus.pp.x += offset.x;
        plus.pp.y += offset.y;
      });
    }

    // 移动文本
    if (selectedObjects.texts) {
      selectedObjects.texts.forEach((text) => {
        // 对于文本对象，直接移动其位置
        text.position.x += offset.x;
        text.position.y += offset.y;
      });
    }
  }

  private calculateOffset(
    restruct: ReStruct,
    selectedObjects: Record<string, Map<number, any>>,
    alignmentPoint: Vec2,
  ): Vec2 | null {
    // 确定当前的参考点（根据对齐类型）
    let currentReferencePoint: Vec2 | null = null;

    // 收集所有选中对象的关键点
    const keyPoints: Vec2[] = [];

    // 收集原子位置
    if (selectedObjects.atoms && selectedObjects.atoms.size > 0) {
      selectedObjects.atoms.forEach((atom) => {
        keyPoints.push(new Vec2(atom.pp.x, atom.pp.y));
      });
    }

    // 收集反应箭头位置
    if (selectedObjects.rxnArrows) {
      selectedObjects.rxnArrows.forEach((arrow) => {
        keyPoints.push(new Vec2(arrow.pp[0].x, arrow.pp[0].y));
        keyPoints.push(new Vec2(arrow.pp[1].x, arrow.pp[1].y));
      });
    }

    // 收集反应加号位置
    if (selectedObjects.rxnPluses) {
      selectedObjects.rxnPluses.forEach((plus) => {
        keyPoints.push(new Vec2(plus.pp.x, plus.pp.y));
      });
    }

    // 收集文本位置
    if (selectedObjects.texts) {
      selectedObjects.texts.forEach((text) => {
        // 使用与calculateBoundingBox相同的方式获取文本位置
        const box = text.getVBox();
        // 使用文本框的中心点
        keyPoints.push(
          new Vec2((box.minX + box.maxX) / 2, (box.minY + box.maxY) / 2),
        );
      });
    }

    if (keyPoints.length === 0) return null;

    // 根据对齐类型计算当前参考点
    switch (this.alignType) {
      case 'left':
        currentReferencePoint = keyPoints.reduce((min, pos) =>
          pos.x < min.x ? pos : min,
        );
        break;
      case 'right':
        currentReferencePoint = keyPoints.reduce((max, pos) =>
          pos.x > max.x ? pos : max,
        );
        break;
      case 'top':
        currentReferencePoint = keyPoints.reduce((min, pos) =>
          pos.y < min.y ? pos : min,
        );
        break;
      case 'bottom':
        currentReferencePoint = keyPoints.reduce((max, pos) =>
          pos.y > max.y ? pos : max,
        );
        break;
      case 'center-x':
        // 计算所有点的平均Y坐标，保持对齐时的垂直位置
        const avgY =
          keyPoints.reduce((sum, p) => sum + p.y, 0) / keyPoints.length;
        const minX = Math.min(...keyPoints.map((p) => p.x));
        const maxX = Math.max(...keyPoints.map((p) => p.x));
        currentReferencePoint = new Vec2((minX + maxX) / 2, avgY);
        break;
      case 'center-y':
        // 计算所有点的平均X坐标，保持对齐时的水平位置
        const avgX =
          keyPoints.reduce((sum, p) => sum + p.x, 0) / keyPoints.length;
        const minY = Math.min(...keyPoints.map((p) => p.y));
        const maxY = Math.max(...keyPoints.map((p) => p.y));
        currentReferencePoint = new Vec2(avgX, (minY + maxY) / 2);
        break;
    }

    if (!currentReferencePoint) return null;

    // 计算从当前参考点到目标对齐点的偏移量
    return new Vec2(
      alignmentPoint.x - currentReferencePoint.x,
      alignmentPoint.y - currentReferencePoint.y,
    );
  }
}
