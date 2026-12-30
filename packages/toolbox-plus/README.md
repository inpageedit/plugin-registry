# Toolbox Plus

Drag the toolbox's **+** button anywhere on the screen, for example out of the way of a site's own corner widgets: it follows the pointer and stays where you let go. The buttons open towards the middle of the screen and move over when that direction changes. The place is kept as a distance from the nearest two edges, so it stays on screen when the window is resized.

Hold any other button for half a second to pick it up by the top of its head, like a soft dumpling: drag it to another place, in the same group or the other one. The others make way, and a dashed outline shows where it will land. The order is saved when you let go.

In Preferences → General → Toolbox layout:

- **Spread out when there is room** (off by default): along an edge with room on both sides, the two groups open to either side of the toggler instead of forming an L.
- **Always show**, a checkbox beside each group (both off by default): keeps that group out even while the toolbox is closed, for people who mostly use half of the buttons and do not want the other half on screen. A group that does not fit on screen closes with the rest.
- Drag ⠿ to reorder the buttons or move them to the other group, pick a colour for each (the icon turns black or white to stay readable) or restore its own. Buttons of plugins that are not loaded keep their place and can be forgotten. "Reset layout" puts back the position, order and colours and unticks "Always show".

Author: [dragon-fish](https://github.com/dragon-fish). Contributor: [Hoshi4mi](https://github.com/lovelyCARDINAL).

Requires `@inpageedit/core` with `toolbox.buttons()` and `toolbox.arrange()`. Respects `prefers-reduced-motion`.

把工具盒的 **+** 按钮拖到屏幕任意位置（比如避开网站自己放在角落的东西）：拖动时跟手，松手就停在那里。按钮总是朝屏幕中间展开，方向变化时平滑移过去。位置按离最近两条边的距离记住，缩放窗口也不会跑出屏幕。

长按其他按钮半秒，它就像汤圆一样被揪着头顶提起来，可以拖到同一组或另一组的任意位置。其他按钮会让开，虚线框标出它将要落下的位置，松手就保存。

在 首选项 → 通用 → 工具盒布局 中：

- **空间足够时摊开**（默认关闭）：贴着一条边、两侧都放得下时，两组按钮分到开关两侧，不再排成 L 形。
- **始终显示**（每组标题旁的复选框，默认都不勾）：工具盒没有激活时也显示这一组，适合平时只用一半功能、不想让另一半占屏幕的人。放不下的一组会一起收起。
- 按住 ⠿ 拖动调整按钮顺序或移到另一组，给每个按钮挑颜色（图标会自动变黑或白，保证看得清）或恢复原色。没加载的插件按钮保留位置，可以「忘记」。「恢复默认布局」会重置位置、顺序和颜色，并取消「始终显示」。

可通过个人 JS 设置默认值（也可在首选项中调整）：

```js
ctx.preferences.setDefaults('toolboxPlus', { alwaysShowVertical: true, alwaysShowHorizontal: false })
```
