# IPE Arcade / IPE 游戏厅

Click the gamepad icon in the IPE toolbox. The built-in games run offline, do not persist scores, and never call the wiki API.

- **Big Fish, Little Fish:** Steer with the arrow keys, or tap and drag across the water. Eat smaller fish to grow and avoid bigger fish.
- **Button Whack:** Hit Edit, Preview, or Diff and avoid Submit. A round lasts 30 seconds. Click, tap, or press 1–9 while focused on the board.
- **Wiki Match:** Swap adjacent tiles to match at least three. Click or tap, or use arrows and Enter.
- **Marble Trail (Zuma):** Aim at the moving chain and clear groups of at least three matching marbles before it reaches the end.

从 IPE 工具盒点击手柄图标进入游戏厅。内置「大鱼吃小鱼」「按钮打地鼠」「维基消消乐」和「弹珠轨道（祖马）」。不写 Wiki、不联网、不保存分数。

## Register a game / 接入其他游戏

The arcade exposes `ctx.ipeArcade.register({ id, title, mount })`. Give each game a unique lowercase, hyphen-separated ID; duplicate IDs are rejected. `title` is a text label or a function returning one. `mount(panel, signal)` is called for each play session and may return a cleanup function. It receives a private panel and an abort signal that fires on return to the menu, modal close, or removal of the game/provider. Stop timers/animation and remove listeners at that point. Wrap registration in the provider's `ctx.effect` so unloading it deregisters the game and closes any active session.

例如在个人 JS 中登记一个简单游戏（需启用 IPE 游戏厅）：

```js
window.__IPE_MODULES__ = window.__IPE_MODULES__ || [];
window.__IPE_MODULES__.push({
  name: 'example-arcade-game',
  inject: ['ipeArcade'],
  apply: function (ctx) {
    ctx.effect(function () {
      return ctx.ipeArcade.register({
        id: 'example-counter',
        title: '点一下',
        mount: function (panel) {
          var count = 0;
          var button = document.createElement('button');
          button.type = 'button';
          button.textContent = '0';
          function increment() {
            button.textContent = String(++count);
          }
          button.addEventListener('click', increment);
          panel.appendChild(button);
          return function () {
            button.removeEventListener('click', increment);
          };
        }
      });
    });
  }
});
```
