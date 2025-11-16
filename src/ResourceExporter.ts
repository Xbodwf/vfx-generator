import { Level } from 'adofai';
import { Structure } from 'adofai';

type AdofaiEvent = Structure.AdofaiEvent;

export class ResourceExporter {
    private level: Level;
    private resourcePaths: Set<string> = new Set();

    constructor(level: Level) {
        this.level = level;
    }

    /**
     * 收集关卡中的所有资源文件路径
     */
    collectResources(): string[] {
        // 清空现有资源列表
        this.resourcePaths.clear();

        // 收集基础资源
        const settings = this.level.settings;
        if (settings) {
            // 预览图片
            if (settings.previewImage) {
                this.resourcePaths.add(this.normalizePath(settings.previewImage));
            }
            // 预览图标
            if (settings.previewIcon) {
                this.resourcePaths.add(this.normalizePath(settings.previewIcon));
            }
            // 音乐文件
            if (settings.songFilename) {
                this.resourcePaths.add(this.normalizePath(settings.songFilename));
            }
            // 背景图片
            if (settings.bgImage) {
                this.resourcePaths.add(this.normalizePath(settings.bgImage));
            }
            // 背景视频
            if (settings.bgVideo) {
                this.resourcePaths.add(this.normalizePath(settings.bgVideo));
            }
        }

        // 收集轨道纹理
        const colorTrackEvents = this.level.filterActionsByEventType('ColorTrack');
        colorTrackEvents.forEach(({ action }) => {
            if (action.trackTexture) {
                this.resourcePaths.add(this.normalizePath(action.trackTexture));
            }
        });

        // 收集装饰资源
        this.level.__decorations.forEach(deco => {
            if (deco.eventType === 'AddDecoration' && deco.decorationImage) {
                this.resourcePaths.add(this.normalizePath(deco.decorationImage));
            }
            if (deco.eventType === 'AddParticle' && deco.decorationImage) {
                this.resourcePaths.add(this.normalizePath(deco.decorationImage));
            }
        });

        return Array.from(this.resourcePaths);
    }

    /**
     * 规范化资源路径
     * @param filePath 原始文件路径
     * @returns 规范化后的路径
     */
    private normalizePath(filePath: string): string {
        // 移除开头的./或../
        let normalized = filePath.replace(/^\.\.?\//, '');
        // 确保使用正斜杠
        normalized = normalized.replace(/\\/g, '/');
        return normalized;
    }

    /**
     * 创建资源文件的下载链接
     * @param resources 资源文件路径列表
     * @returns 包含资源文件路径的文本内容
     */
    static createResourceList(resources: string[]): string {
        return resources.join('\n');
    }

    /**
     * 下载资源列表文件
     * @param resources 资源文件路径列表
     */
    static downloadResourceList(resources: string[]): void {
        const content = ResourceExporter.createResourceList(resources);
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'resources.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}