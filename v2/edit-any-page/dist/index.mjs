const title$3 = "Edit any page";
const pageNameHint$3 = "Enter page name";
const en = {
	title: title$3,
	pageNameHint: pageNameHint$3
};

const title$2 = "任意のページを編集";
const pageNameHint$2 = "ページ名を入力してください";
const ja = {
	title: title$2,
	pageNameHint: pageNameHint$2
};

const title$1 = "编辑任意页面";
const pageNameHint$1 = "请输入页面名称";
const zhHans = {
	title: title$1,
	pageNameHint: pageNameHint$1
};

const title = "編輯任意頁面";
const pageNameHint = "請輸入頁面名稱";
const zhHant = {
	title: title,
	pageNameHint: pageNameHint
};

const index = {
  name: "edit-any-page",
  inject: ["toolbox", "quickEditUI"],
  apply(ctx) {
    void ctx.i18n.define("editAnyPage", { en, ja, "zh-hans": zhHans, "zh-hant": zhHant });
    const PencilBolt = () => {
      const i = document.createElement("i");
      i.classList.add("x-icon");
      i.innerHTML = `<svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-pencil-bolt"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4" /><path d="M13.5 6.5l4 4" /><path d="M19 16l-2 3h4l-2 3" /></svg>`;
      return i;
    };
    ctx.toolbox.addButton({
      id: "edit-any-page",
      icon: PencilBolt(),
      tooltip: () => ctx.$(".title"),
      onClick: () => {
        const form = document.createElement("form");
        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = ctx.$(".pageNameHint");
        input.value = ctx.currentPage.wikiTitle?.getPrefixedText() ?? "";
        input.style.width = "100%";
        form.appendChild(input);
        const submit = () => {
          const pageName = input.value.trim();
          if (!pageName) return false;
          void ctx.quickEditUI.open({ title: pageName });
          return true;
        };
        const modal = ctx.modal.confirm(
          {
            title: ctx.$(".title"),
            content: form,
            center: true,
            className: "in-page-edit"
          },
          (result) => {
            if (result) submit();
          }
        );
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          if (submit()) modal.close();
        });
        requestAnimationFrame(() => {
          input.focus();
          input.select();
        });
      }
    });
  }
};

export { index as default };
