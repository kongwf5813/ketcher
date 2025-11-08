import { fromAlignSelectedObjects } from 'ketcher-core';
import { Tool } from './Tool';
import { Editor } from '../Editor';
import { AlignType } from 'ketcher-core';

class AlignTool implements Tool {
  private readonly editor: Editor;
  private readonly alignType: AlignType;
  isNotActiveTool: boolean = true; // 设置为true，表示工具不保持激活状态

  constructor(editor: Editor, alignType: AlignType) {
    this.editor = editor;
    this.alignType = alignType;
    // 在构造函数中直接执行对齐操作，符合其他工具的实现模式
    const selection = this.editor.selection();

    if (selection) {
      const action = fromAlignSelectedObjects(
        this.editor.render.ctab,
        selection,
        this.alignType,
      );
      this.editor.update(action);
    }
  }
}

export default AlignTool;
