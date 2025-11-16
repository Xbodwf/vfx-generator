import { Level } from 'adofai';
import { Structure } from 'adofai';

type AdofaiEvent = Structure.AdofaiEvent;

export type VFXProcessMode = 'vfxpro' | 'vfx' | 'video';

export class VFXProcessor {
    private level: Level;
    private mode: VFXProcessMode;

    constructor(level: Level, mode: VFXProcessMode = 'vfxpro') {
        this.level = level;
        this.mode = mode;
    }

    /**
     * 处理关卡文件
     * @returns {Promise<void>}
     */
    async process(): Promise<void> {
        // 等待关卡加载完成
        await this.level.load();

        // 删除特定事件
        this.removeEvents([
            'ColorTrack',
            'RecolorTrack',
            'AnimateTrack',
            'SetFilter',
            'SetFilterAdvanced',
            'Bloom',
            'ScreenTile',
            'ScreenScroll',
            'Flash'
        ]);

        // 添加基础事件
        this.addBaseEvents(this.level.tiles.length);

        // 修改MoveTrack事件的透明度
        this.modifyMoveTrackOpacity();

        // 根据模式处理装饰和其他事件
        switch (this.mode) {
            case 'vfxpro':
                this.processVFXProMode();
                break;
            case 'vfx':
                this.processVFXMode();
                break;
            case 'video':
                this.processVideoMode();
                break;
        }
    }

    /**
     * 删除指定类型的事件
     * @param eventTypes 要删除的事件类型数组
     */
    private removeEvents(eventTypes: string[]): void {
        eventTypes.forEach(eventType => {
            this.level.clearEvent({
                type: 'exclude',
                events: [eventType]
            });
        });
    }

    /**
     * 添加基础事件
     */
    private addBaseEvents(count: number): void {
        const baseEvents: AdofaiEvent[] = [
            {
                eventType: 'MoveTrack',
                startTile: [0, 'Start'],
                endTile: [count, 'Start'],
                gapLength: 0,
                duration: 0,
                positionOffset: [null, null],
                opacity: 0,
                angleOffset: 0,
                ease: 'Linear',
                eventTag: ''
            },
            {
                eventType: 'ScalePlanets',
                duration: 0,
                targetPlanet: 'All',
                scale: 0,
                angleOffset: 0,
                ease: 'Linear',
                eventTag: ''
            },
            {
                eventType: 'Hide',
                hideJudgment: true,
                hideTileIcon: true
            }
        ];

        // 将事件添加到第0个tile
        if (this.level.tiles[0]) {
            this.level.tiles[0].actions.push(...baseEvents);
        }
    }

    /**
     * 修改所有MoveTrack事件的透明度为0
     */
    private modifyMoveTrackOpacity(): void {
        const moveTrackEvents = this.level.filterActionsByEventType('MoveTrack');
        moveTrackEvents.forEach(({ action }) => {
            if (action.opacity !== undefined) {
                action.opacity = 0;
            }
        });
    }

    /**
     * VFXPro模式的处理逻辑
     */
    private processVFXProMode(): void {
        // 删除depth >= 0的AddDecoration事件
        const decorations = this.level.__decorations;
        this.level.__decorations = decorations.filter(deco =>
            deco.eventType !== 'AddDecoration' ||
            (deco.eventType === 'AddDecoration' && deco.depth !== undefined && deco.depth < 0)
        );

        // 删除背景闪光事件
        this.removeEvents(['Flash']);

        // 删除自定义背景事件
        this.removeEvents(['CustomBackground']);
    }

    /**
     * VFX模式的处理逻辑
     */
    private processVFXMode(): void {
        // 删除所有装饰事件
        this.level.__decorations = [];

        // 删除背景闪光事件
        this.removeEvents(['Flash']);

        // 删除自定义背景事件
        this.removeEvents(['CustomBackground']);
    }

    /**
     * 纯享版视频模式的处理逻辑
     */
    private processVideoMode(): void {
        // 删除特定事件
        this.removeEvents([
            'ColorTrack',
            'RecolorTrack',
            'AnimateTrack',
            'ScalePlanets',
            'SetObject'
        ]);

        // 修改所有MoveTrack事件的透明度为0
        this.modifyMoveTrackOpacity();

        // 删除所有装饰事件
        this.level.__decorations = this.level.__decorations.filter(deco =>
            !['AddText', 'AddObject', 'AddParticle'].includes(deco.eventType || '')
        );
    }

    /**
     * 导出处理后的关卡
     * @param indent 缩进空格数
     * @returns {string} 导出的关卡文件内容
     */
    export(indent: number = 4): string {
        return this.level.export('string', indent, true) as string;
    }
}