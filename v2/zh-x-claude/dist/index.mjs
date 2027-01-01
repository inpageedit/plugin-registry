const analytics = {
	prefs: {
		title: "使用统计（我会如实说明）",
		enabled: "把我的使用数据分享给社区（完全由您决定）",
		category: "使用统计"
	},
	intro: "InPageEdit Analytics 是配套的统计平台，收集各地的使用数据，帮开发者了解哪些功能真的有人用。我想坦诚一点：打开之后，它确实会收集数据，具体收什么都列在下面。",
	data: {
		title: "会收集什么？好问题！",
		usage: "使用数据",
		usageDetail: "您在什么时候用了哪些功能、编辑了哪些页面等。",
		user: "用户信息",
		userDetail: "您的用户名和用户 ID。是的，这意味着数据能对应到您。",
		site: "站点信息",
		siteDetail: "这个 wiki 的网址和站点名称。"
	},
	noSensitive: "不会收集敏感数据。上面那几项，就是我能告诉您的全部。",
	platform: "统计平台",
	ask: {
		title: "要启用使用统计吗？",
		content: "分享使用数据可以帮助改进 InPageEdit。选“不”也完全合理，我不会因此难过。"
	},
	profile: {
		off: "打开上面的开关，我就能告诉您：您什么时候最活跃、最爱用哪个功能、几点了还没睡。",
		loading: "让我先看看您的数据……",
		empty: "我得诚实地说：这里还什么都没有。先用一阵子，再回来看看吧。",
		error: "没能加载数据，抱歉。我不想编一份给您，请稍后再试。",
		firstUse: "我们初次见面",
		total: "累计使用",
		activeDays: "近一年活跃天数",
		streak: "最长连续",
		daysValue: "{n} 天",
		rank: "近 30 天全站排名",
		heatmap: "近一年活跃",
		less: "少",
		more: "多（您真的很投入）",
		dayTooltip: "{date}：{n} 次",
		features: "功能占比",
		pages: "您常编辑的页面",
		noPages: "还没有页面记录。这不是问题，只是一个开始。",
		hours: "活跃时段",
		hourTooltip: "{hour} 点：{n} 次",
		updated: "数据更新于 {time}，每 10 分钟刷新一次。再早的事，我不敢断言。",
		title: {
			night: "🦉 夜猫子（我没有要劝您睡觉）",
			morning: "🐦 早起鸟",
			day: "☀️ 白天党",
			evening: "🌙 晚间编辑者"
		},
		period: {
			night: "深夜 {from}–{to} 点",
			morning: "清晨 {from}–{to} 点",
			day: "白天 {from}–{to} 点",
			evening: "晚上 {from}–{to} 点"
		},
		feature: {
			"quick-edit": "快速编辑",
			"quick-preview": "快速预览",
			"quick-diff": "快速差异",
			toolbox: "工具盒",
			"in-article-links": "页内链",
			"quick-move": "快速移动",
			"quick-redirect": "快速重定向",
			"quick-upload": "快速上传",
			other: "其他"
		},
		dashboard: "在统计平台查看完整数据 →"
	}
};
const inArticleLinks = {
	prefs: {
		category: "页内链",
		title: "页内链",
		description: "在正文链接旁边放一个小按钮。改动很小，但很实用。",
		enable: "启用页内链",
		quickEdit: "在编辑链接旁显示快速编辑",
		redlinks: "红链旁也显示快速编辑（它们只是还没被写出来）",
		quickDiff: "在差异链接旁显示快速差异"
	},
	demo: {
		title: "让我举个例子：",
		link: "某个页面",
		redlink: "不存在的页面",
		diff: "某次差异"
	}
};
const market = {
	title: "插件市场",
	plugins: "插件",
	searchPlaceholder: "告诉我您想找什么……",
	filter: {
		all: "全部",
		installed: "已安装",
		available: "未安装"
	},
	refreshing: "让我重新看一遍……",
	refreshed: "完成！已刷新 {count} 个注册表。",
	refreshFailed: "部分注册表没刷新成功。我不想假装它们都好了。",
	noMatch: "没有找到。我本可以编一个给您，但那样不好。",
	status: {
		active: "✅ 已启用",
		loading: "加载中",
		disabled: "已禁用",
		blocked: "⚠️ 未加载",
		missing: "⚠️ 已损坏",
		error: "⚠️ 加载失败",
		incompatible: "不兼容"
	},
	missing: {
		registry: "[建议卸载] 注册表联系不上。可以先刷新或重新添加它，这是最可能管用的办法。",
		"package": "[建议卸载] 注册表里已经没有这个插件了。刷新一下可以确认，我不想只凭一次结果下结论。"
	},
	problem: {
		version: "需要 {name} {range}，而您现在的是 {found}",
		missing: "需要插件 {name} {range}，但它没装上，或者没能加载",
		invalid: "{name} 的版本范围写错了：{range}。这不是您的问题。"
	},
	installed: "太好了！{name} 已安装。",
	installBlocked: "我没能装上 {name}",
	registries: "注册表",
	addRegistryPlaceholder: "粘贴注册表的 URL",
	adding: "正在添加……",
	registryExists: "这个注册表已经在了，您比自己以为的更有条理。",
	registryAdded: "注册表已添加。",
	registryUnavailable: "不可用：{error}",
	packages: "{count} 个插件",
	noRegistries: "还没有注册表",
	setupDefault: "使用默认注册表（我的推荐）",
	removeRegistry: {
		title: "移除注册表",
		tip: "移除注册表：",
		confirm: "先停一下：您有 {count} 个插件是从这里装的。",
		removeOnly: "仅移除注册表",
		removeAndUninstall: "移除并卸载这些插件",
		removed: "注册表已移除。",
		removedWithPlugins: "注册表已移除，并卸载了 {count} 个插件。只动了您要求的部分。"
	},
	tag: {
		verified: "✅ 已认证",
		insecure: "⚠️ 不安全",
		deprecated: "已弃用"
	},
	insecure: {
		title: "确定要安装 {name} 吗？",
		hint: "注册表维护者把这个插件标记为不安全。我认为值得认真对待。",
		confirm: "我必须直说：注册表维护者把这个插件标记为不安全，而插件会以您的账号权限运行。我的建议是不装，但决定权在您。仍要安装吗？"
	},
	upgrade: {
		available: "有新的大版本 v{version}，可能有不兼容的改动。",
		button: "升级到 v{version}",
		blocked: "没能把 {name} 升级到 v{version}"
	},
	downloads: "每月 {count} 次下载",
	legacy: {
		notSupported: "这个注册表用的是旧格式（v1），InPageEdit 1.0 还不支持。",
		expired: "这个注册表只支持 InPageEdit 0.19，要等维护者升级到 1.0。升级后会自动恢复，您不用做什么。",
		learnMore: "这是什么意思？（好问题）"
	},
	homepageMismatch: "主页和注册表不在同一个站点，可能不是同一个人维护的。我只是指出这一点，不是在指控谁。",
	advanced: {
		title: "插件源（高级）",
		note: "插件以您的账号权限运行，可以替您编辑。请只添加您信任的来源，这条我是认真的。"
	},
	sources: {
		registryMirror: "官方索引镜像",
		npmRegistry: "npm registry",
		npmCdn: "文件 CDN（{name}、{version}、{path}）"
	},
	settings: "设置",
	builtin: {
		title: "内置功能",
		count: "已开启 {enabled}/{total}",
		description: "用不到的可以关掉，关掉后完全不会加载。少即是多。",
		required: "这个得一直开着，它是承重墙：关掉以后，您就找不回其他设置了。想完全自己定制，可以用 SDK 模式。",
		sdkGuide: "SDK 教程",
		loadedBy: "您关掉了它，但 {names} 又把它加载了。"
	},
	features: {
		toolbox: {
			title: "工具盒",
			description: "每个页面上的浮动按钮，打开各种工具"
		},
		preferencesUI: {
			title: "设置",
			description: "就是您正在看的这个面板"
		},
		quickEdit: {
			title: "快速编辑",
			description: "不离开当前页面，直接在窗口里编辑"
		},
		quickPreview: {
			title: "快速预览",
			description: "保存之前先看一眼，这是个好习惯"
		},
		quickDiff: {
			title: "快速差异",
			description: "比较您的更改，或任意两个版本"
		},
		quickMove: {
			title: "快速移动",
			description: "移动（重命名）页面"
		},
		quickRedirect: {
			title: "快速重定向",
			description: "创建指向或来自某个页面的重定向"
		},
		quickUsage: {
			title: "模板与图片",
			description: "在快速编辑窗口里列出页面用到的模板和图片"
		},
		quickUpload: {
			title: "快速上传",
			description: "上传文件"
		},
		inArticleLinks: {
			title: "页内链",
			description: "在正文的编辑、差异链接旁加上快速按钮"
		},
		prefSync: {
			title: "同步",
			description: "用您的用户页备份和恢复设置，毕竟我记不住上一次对话"
		},
		analytics: {
			title: "使用统计",
			description: "分享使用数据，帮助改进 InPageEdit"
		},
		debug: {
			title: "调试",
			description: "开发工具，“让我加一行日志看看”"
		}
	},
	featuresTab: {
		title: "功能",
		plugins: "已安装的插件",
		pluginsHint: "关掉的插件还在，设置也不会丢，随时能再打开。想彻底卸载，请去插件市场。",
		noPlugins: "还没有插件。要不要去市场看看？"
	},
	seasonal: {
		note: "节日限定：只在今天出现，明天自动消失。",
		dismiss: "今天不再加载"
	},
	links: {
		submitPrompt: "您也写了插件？太棒了！",
		submitGuide: "查看投稿指南",
		website: "在网页上浏览全部插件"
	},
	category: {
		label: "分类",
		all: "全部分类",
		editor: "编辑器",
		toolbox: "工具",
		administration: "管理",
		theme: "外观",
		"language-pack": "语言包",
		fun: "趣味",
		other: "其他（我不确定该放哪儿）",
		filterBy: "只看“{category}”"
	},
	source: {
		official: "官方"
	}
};
const prefSync = {
	title: "备份与同步",
	userPage: {
		title: "用您的用户页备份设置",
		backup: "备份",
		restore: "恢复"
	},
	importExport: "导入和导出设置",
	importExportDescription: "把设置带到另一个浏览器或设备，或者导入别人分享的设置文件。",
	importFromFile: "从文件导入",
	importFromUrl: "从 URL 导入",
	urlLabel: "设置文件（JSON）的 URL：",
	saveAsFile: "保存为文件",
	yourPreferences: "这是您的 InPageEdit 设置：",
	copy: "复制",
	copied: "已复制到剪贴板",
	download: "下载",
	exportedTitle: "已导出设置",
	exported: "您的设置已保存到 {title}。",
	importedTitle: "已导入设置",
	imported: "已导入 {count} 项设置：",
	skipped: "坦白说，有 {count} 项没有导入，它们无效或被锁定了：",
	invalidJson: "这不是有效的 JSON 对象。多半是少了个逗号，或者多了一个。",
	failed: "没有成功。抱歉。",
	lockCode: {
		section: "在个人 JS 中锁定",
		description: "生成一段放进 common.js 的代码，把您改过的设置固定成现在的值。之后在这里改、或者导入，都不会生效。",
		button: "生成锁定代码",
		title: "锁定代码",
		hint: "把下面的代码粘贴到您的 common.js。想解锁，删掉它就行。",
		nothing: "您的设置全是默认值，没有什么要锁定的。我就不硬写一段给您了。"
	}
};
const preferencesUI = {
	title: "InPageEdit 设置",
	category: {
		general: "通用",
		editor: "编辑器",
		about: "关于",
		features: "功能",
		market: "插件市场"
	},
	about: {
		intro: "模块化、可扩展的 MediaWiki 增强插件。",
		website: "官方网站和文档",
		changelog: "更新日志",
		qqGroup: "QQ 群",
		copyright: "InPageEdit-NEXT 版权所有 © 2025-2026 dragon-fish",
		clickToCopy: "点击复制",
		copied: "已复制！",
		egg: "您真是观察入微！(≧▽≦)",
		game: {
			title: "wiki 打字机",
			hint: "照原样打出题目，错字也要照打（我知道，我也很想改）。打完自动进入下一题。按下第一个键开始计时，超时会被封禁。",
			placeholder: "请开始，我看着呢……",
			round: "第 {n} 题",
			score: "{n} 分",
			blocked: "您已被封禁",
			reason: "原因：{reason}",
			expiry: "期限：{expiry}",
			final: "封禁前得分：{n}",
			appeal: "提起申诉（再来一局）",
			reasons: {
				"0": "在花括号里迷路",
				"1": "打得太快，疑似同行",
				"2": "编辑战（对手是键盘）",
				"3": "破折号使用过量——",
				"4": "让解析器哭了，而且没有道歉",
				"5": "顺手修正了题目里的错字"
			},
			expiries: {
				"0": "3 天",
				"1": "无限期",
				"2": "直到上下文窗口用完",
				"3": "大约 2～3 周（实际 7 秒）",
				"4": "直到您数清那串花括号"
			}
		},
		clearCache: {
			title: "清除缓存",
			hint: "用户或站点信息不对？我现在认为您是 {user} @ {site}，但我可能记错了。",
			button: "清除缓存并刷新",
			confirm: "这会清掉缓存的站点和用户信息，然后刷新页面。请注意：本页面上还没保存的编辑会丢失。"
		}
	},
	lockedBy: "插件 {source} 锁定了这一项，不能在这里改。",
	lockedByScript: "有脚本锁定了这一项（可能是您的个人 JS，也可能是站点的 JS），不能在这里改。",
	disabledWhenOn: "“{label}”开着的时候不能用",
	disabledWhenOff: "“{label}”关着的时候不能用",
	disabledWhenValue: "“{label}”是“{value}”的时候不能用",
	resetToDefault: "恢复默认值",
	undoReset: {
		label: "撤销",
		title: "撤销恢复默认值（Ctrl/⌘+Z）"
	},
	preview: "效果大概是这样：",
	custom: "自定义……",
	pressKeys: "请按下组合键",
	unknownVariables: "这些变量我不认识：{names}",
	keyCombo: {
		idle: "点击录入快捷键",
		hint: "Esc 取消 · Backspace 清除",
		clear: "清除快捷键",
		conflict: "和“{labels}”重复了",
		conflictLocked: "{keys} 已经给了“{labels}”，而且那一项被锁定了。",
		conflictTitle: "这个快捷键有人用了",
		conflictContent: "{keys} 现在属于“{labels}”。替换以后，“{labels}”就不再响应它了。要替换吗？",
		replace: "替换"
	},
	version: {
		updated: {
			title: "InPageEdit 已更新到 v{version} 🎉",
			changelog: "看看改了什么"
		},
		downgraded: {
			title: "InPageEdit 已退回 v{version}",
			content: "您上次在本站用的是 v{previous}。新版本保存的设置，在这个版本里可能不生效。"
		}
	},
	syntax: "语法说明",
	pluginSettings: "{name} 设置",
	fromPlugin: "来自插件 {name}",
	languageConfirm: {
		title: "要继续和我说话吗？",
		content: "{seconds} 秒后会自动换回原来的语言。无论您怎么选，我都理解。",
		keep: "保留",
		revert: "换回去"
	}
};
const quickDiffUI = {
	quickDiff: "快速差异",
	diff: "差异",
	noChanges: "没有差异。我检查过了，两边一模一样。",
	loading: "让我逐行对比一下……",
	differences: "差异",
	failed: "没能比较出来，抱歉",
	originalComparePage: "原始比较页面",
	originalContent: "原来的内容",
	yourContent: "您的内容",
	revision: "版本 #{id}",
	quickEdit: "快速编辑",
	previous: "← 上一版本",
	next: "下一版本 →",
	oldest: "最旧版本",
	newest: "最新版本",
	bytes_other: "{count} 字节",
	userLinks: {
		talk: "讨论",
		contribs: "贡献",
		block: "封禁"
	},
	userHidden: "（用户名已移除）",
	commentHidden: "（编辑摘要已移除）",
	historyMissing: "请选两个版本，我才能比较。",
	layout: {
		preferences: "跟随站点设置",
		label: "显示方式",
		table: "左右对照",
		inline: "上下合并",
		unavailable: "单栏显示没有成功，我先换回了左右对照。"
	},
	prefs: {
		title: "快速差异",
		keyshortcut: "在编辑窗口里切到差异的快捷键，再按一次回到编辑"
	}
};
const quickEditUI = {
	unresolvedDiffRevision: "我没法确定差异右边是哪个版本，所以不想乱猜。",
	quickEdit: "快速编辑",
	notEditable: "不可编辑",
	title: {
		edit: "快速编辑",
		create: "快速创建",
		newSection: "新建章节"
	},
	notice: {
		notExist: "这个页面还不存在。换句话说：您将是第一个。",
		oldRevision: "等一下，您正在编辑一个<em>历史版本</em>，不是最新的内容。直接保存会盖掉后来的修改。",
		noRight: "我得提醒您：您可能没有编辑这个页面的权限（它也许受保护），保存很可能会失败。"
	},
	sectionTitlePlaceholder: "新章节的标题（会成为二级标题）",
	reloadAfterSave: "保存后刷新网页",
	confirmClose: {
		title: "还有没保存的更改",
		content: "关闭之后，您写的内容就找不回来了。我帮不上忙，所以现在多问一句：确定要关闭吗？",
		giveUp: "放弃更改",
		"continue": "继续编辑"
	},
	saved: {
		title: "✅ 保存成功！",
		content: "您的更改已保存。这次是真的，我确认过 wiki 的回复了。",
		notReloaded: "您的更改已保存。还有别的编辑窗口开着，所以我没有刷新网页。"
	},
	error: {
		title: "没有保存成功"
	},
	prefs: {
		floatingWindow: "用浮动窗口打开快速编辑",
		floatingWindowOn: "可以拖动，也可以同时开好几个，不适合窄屏。",
		floatingWindowOff: "一次专心编辑一个页面，背景会变暗。",
		outSideClose: "点击窗口外面时关闭编辑器",
		editFont: "编辑框的字体",
		editFontOptions: {
			preferences: "跟随 MW 首选项",
			monospace: "等宽",
			"sans-serif": "无衬线",
			serif: "衬线"
		},
		title: "快速编辑",
		editFontHelp: "选一个预设字体，或填写任意 CSS font-family。",
		keyshortcutSave: "保存的快捷键",
		keyshortcutSaveMinor: "作为小编辑保存的快捷键"
	},
	loading: "让我先读一下这个页面……",
	revision: "版本 #{id}",
	sectionTitle: "章节标题",
	leaveWarning: "您还有没保存的更改，确定要离开吗？",
	conflict: {
		title: "有人和您同时改了这一页",
		content: "我载入了页面的最新版本，您写的内容也还在。请先看差异：再次提交会用您的文字覆盖最新版本，包括别人刚写的部分。",
		reopenSection: "段落编号可能已经变了，我不敢保证还是原来那段。请先复制您没保存的文字，再从当前页面重新打开要编辑的段落。"
	},
	tab: {
		edit: "编辑"
	},
	reauth: {
		title: "{target} 需要您先验证身份",
		content: "wiki 想再确认一次您是您。这个窗口请别关，您写的内容都还在。",
		step1: "在新窗口里完成验证",
		step2: "回到这里，验证通过后会自动继续保存",
		open: "去验证",
		reopen: "重新打开验证窗口",
		verified: "我验证好了",
		waiting: "正在等 wiki 确认……",
		notYet: "您说已经验证好了，我相信您，但 wiki 还没有确认。请看看那个窗口是不是还差一步。",
		blocked: "验证窗口没能打开，可能被浏览器拦下了。",
		openLink: "直接打开链接",
		"continue": "验证通过，正在继续保存。",
		done: "验证完成，可以回到刚才的窗口了。",
		close: "关闭这个窗口"
	}
};
const quickMoveUI = {
	quickMove: "快速移动",
	from: "移动自",
	to: "移动至",
	swap: "交换来源与目标",
	movetalk: "同时移动讨论页",
	movesubpages: "同时移动子页面（最多 100 个）",
	noredirect: "不留重定向（指向旧标题的链接会变红）",
	submit: "移动",
	error: "没有移动成功",
	success: "完成！已将 {from} 移动至 {to}。"
};
const quickPreviewUI = {
	preview: "预览",
	title: {
		loading: "预览 - 让我看看效果……",
		loaded: "预览 - {title}",
		failed: "预览 - 没有成功"
	},
	failed: "没能生成预览。您的内容还在，没有丢。",
	categories: "分类",
	prefs: {
		title: "快速预览",
		keyshortcut: "在编辑窗口里切到预览的快捷键，再按一次回到编辑",
		linkBehavior: {
			label: "预览里的链接",
			block: "普通点击不打开",
			newTab: "在新标签页打开"
		}
	}
};
const quickRedirectUI = {
	quickRedirect: "快速重定向",
	from: "重定向自",
	to: "重定向至",
	swap: "交换来源与目标",
	overwrite: "来源页面已存在时，也用重定向覆盖它",
	submit: "创建重定向",
	error: "没能创建重定向",
	success: "完成！重定向已创建。",
	conflict: {
		title: "等等，这个页面已经有内容了",
		content: "“{from}”现在有正文。覆盖之后，正文会被重定向替换掉。我建议先打开看一眼，再决定。",
		file: "这是一个已上传文件的文件页，在这里建重定向，效果可能和您想的不一样。",
		overwrite: "覆盖正文",
		edit: "先看看内容"
	}
};
const quickUploadUI = {
	quickUpload: "快速上传",
	addFiles: "添加文件",
	remote: {
		add: "从网址添加",
		address: "文件直链",
		queue: "加入队列",
		source: "来源：{host}",
		invalid: "请填写 HTTP 或 HTTPS 的文件直链，里面不要带账号密码。",
		invalidName: "请填写文件名，扩展名要是本站允许的。"
	},
	dropHint: "把文件拖到这里，或者点击添加。一个也好，很多也好。",
	selectAll: "全选",
	selectNone: "取消选择",
	selection: "已选 {selected} / {count}",
	noSelection: "选中文件就能编辑。Ctrl/⌘ 单击可以加选，Shift 单击可以选中一段。",
	editing: "正在编辑 {count} 个文件",
	multipleValues: "多个值",
	remove: "移除",
	unknownType: "未知类型",
	openFileUrl: "打开文件",
	openFilePage: "打开文件页面",
	targetFilename: "文件名",
	renamePattern: "按模式重命名",
	renamePatternHelp: "\\{name}：原文件名，\\{n}：序号，\\{ext}：扩展名",
	apply: "应用",
	description: "文件描述",
	descriptionPlaceholder: "这个文件用于……\n[[Category:XXX]]",
	licensing: "许可协议",
	noLicense: "还没选（我建议选一个）",
	summary: "摘要（用于所有文件）",
	duplicateName: "这一批里有两个文件用了同一个名字",
	status: {
		queued: "待上传",
		uploading: "上传中",
		success: "✅ 已上传",
		warning: "有警告",
		error: "失败",
		paused: "已暂停",
		pending: "待处理"
	},
	warning: {
		title: "MediaWiki 对这个文件有些顾虑",
		duplicate: "和这些文件内容重复：{files}",
		exists: "已经有同名文件了。继续上传会覆盖它。",
		other: "{code}：{value}",
		uploadAnyway: "仍然上传",
		uploadRenamed: "换个文件名上传"
	},
	error: {
		tooLarge: "文件太大了，上限是 {limit}。",
		network: "网络问题",
		unknown: "上传失败。我不知道原因，也不打算假装知道。"
	},
	button: {
		upload: "上传",
		upload_other: "上传 {count} 个",
		pause: "传完当前文件后暂停",
		pausing: "正在暂停……",
		clear: "清空"
	},
	pausedByUser: "您暂停了上传",
	loadFailed: "没能准备好上传",
	rejected: {
		title: "这个类型的文件不能上传",
		content_other: "我跳过了 {count} 个文件：这个 wiki 只允许 {accept}。"
	},
	inProgress: {
		title: "还在上传",
		content: "请先暂停，或者等它传完。"
	},
	nothingToUpload: {
		title: "没有可以上传的文件",
		content: "请先添加文件，或者处理一下有警告、重名的文件。"
	},
	confirmBulk: {
		title: "批量上传前确认一下",
		content: "接下来会一次上传 {count} 个文件。数量不少，所以我想先问问您：确定吗？"
	},
	report: {
		completed: "✅ 全部上传完成！",
		completedWithIssues: "上传完成，但有几个没成功，我列在下面了",
		paused: "上传已暂停",
		uploaded: "已上传：{count}",
		pending: "待处理：{count}",
		warnings: "警告：{count}",
		errors: "错误：{count}",
		pausedCount: "已暂停：{count}"
	},
	view: {
		upload: "上传",
		recent: "我的最近上传"
	},
	recent: {
		hint: "选中一个文件，就能复制或插入它的链接。",
		empty: "您还没有上传过文件。",
		loadMore: "加载更多",
		failed: "没能加载您的上传记录",
		refresh: "刷新"
	},
	links: {
		insert: "插入到光标处",
		copy: "复制为",
		filename: "文件名",
		copied: "已复制",
		copyFailed: "没能复制",
		inserted: "已插入编辑框",
		editorClosed: {
			title: "编辑窗口已经关了",
			content: "当初打开上传的那个编辑窗口已经关闭，我没有地方可以插入了。"
		}
	},
	presetHint: "请选择要上传为 {filename} 的文件"
};
const quickUsageUI = {
	templates: "用到的模板",
	images: "用到的文件",
	backlinks: "链入页面",
	loadMore: "加载更多",
	empty: "没有。就是没有，不是我没找。",
	tab: {
		templates: "模板",
		images: "文件",
		backlinks: "链入"
	},
	missing: "缺失",
	openFilePage: "打开文件页面",
	copyLink: "复制 [[File:…]]",
	upload: "上传",
	overwrite: "上传新版本（覆盖原文件）",
	copied: "已复制到剪贴板",
	copyFailed: "没能复制",
	insert: "插入到光标处",
	copyLabel: "复制为",
	filename: "文件名",
	inserted: "已插入编辑框",
	info: {
		size: "大小",
		dimensions: "尺寸",
		type: "类型"
	},
	enlarge: "查看大图",
	redirect: "重定向",
	transclusion: "嵌入",
	backlinksMore: "这里只有前 {count} 个，我不想让您以为这就是全部。完整列表在“链入页面”",
	backlinksSpecial: "在“链入页面”中打开"
};
const toolbox = {
	prefs: {
		alwaysShow: "默认展开工具盒",
		title: "工具盒"
	}
};
const theme = {
	title: "外观",
	label: "主题",
	auto: "跟随系统",
	light: "浅色",
	dark: "深色",
	site: "跟随站点皮肤"
};
const quickEdit = {
	prefs: {
		title: "快速编辑",
		minor: "默认勾选“小编辑”",
		summary: "默认编辑摘要",
		summaryHelp: "可用变量：\\{page.title}、\\{section.heading}、\\{section.autocomment}、\\{revision.id}、\\{revision.permalink}、\\{user.name}。可选部分用 \\{#section}…\\{/section} 包起来。需要原样输出花括号时写 \\\\{，例如 \\\\{\\\\{stub}}。",
		summaryOldRevision: "编辑历史版本时的默认编辑摘要"
	},
	error: {
		revisionUnavailable: "读不到这个版本的内容。",
		special: "特殊页面不能编辑。它们确实很特殊。",
		noTarget: "我还不知道您想编辑哪一页：请给我标题、页面 ID 或修订版本号。"
	}
};
const quickMove = {
	prefs: {
		title: "快速移动",
		reason: "移动的默认理由",
		movetalk: "默认同时移动讨论页",
		movesubpages: "默认同时移动子页面"
	},
	error: {
		required: "来源标题和目标标题都要填。",
		same: "来源和目标是同一个标题。严格来说，它已经在那儿了。"
	}
};
const quickRedirect = {
	prefs: {
		title: "快速重定向",
		reason: "重定向的默认理由"
	},
	error: {
		required: "来源标题和目标标题都要填。",
		same: "来源和目标是同一个标题，这样会绕回原地。我了解这种感觉。"
	}
};
const quickUpload = {
	prefs: {
		title: "快速上传",
		summary: "默认上传摘要",
		defaultDescription: "新文件的默认描述"
	},
	error: {
		noRepo: "这个 wiki 没有可以上传的文件仓库。",
		noSource: "没有可以上传的内容：请给我文件、URL 或文件键。"
	}
};
const std = {
	ok: "好的",
	yes: "是",
	no: "否",
	submit: "提交",
	save: "保存",
	enable: "启用",
	disable: "禁用",
	cancel: "取消",
	close: "关闭",
	refresh: "刷新",
	add: "添加",
	remove: "移除",
	install: "安装",
	summary: "编辑摘要（改了什么，为什么改）",
	reason: "理由",
	watchlist: "监视列表",
	minorEdit: "小编辑",
	success: "✅ 完成！",
	warning: "警告",
	attention: "请注意",
	important: "重要",
	failed: "没有成功",
	error: "出错了，抱歉",
	info: "信息",
	watchlistAction: {
		preferences: "跟随 MW 首选项",
		nochange: "保持现在的状态",
		watch: "加入监视列表",
		unwatch: "移出监视列表"
	},
	watchlistActionShort: {
		preferences: "跟随 MW",
		nochange: "保持",
		watch: "监视",
		unwatch: "取消监视"
	},
	confirm: "确认",
	retry: "再试一次",
	loading: "让我看看……",
	language: {
		title: "语言偏好",
		label: "语言",
		help: "选一种语言，或者选“自定义”再填写语言代码。",
		user: "跟随我的 wiki 界面语言",
		site: "跟随 wiki 内容语言"
	}
};
const messages = {
	analytics: analytics,
	inArticleLinks: inArticleLinks,
	market: market,
	prefSync: prefSync,
	preferencesUI: preferencesUI,
	quickDiffUI: quickDiffUI,
	quickEditUI: quickEditUI,
	quickMoveUI: quickMoveUI,
	quickPreviewUI: quickPreviewUI,
	quickRedirectUI: quickRedirectUI,
	quickUploadUI: quickUploadUI,
	quickUsageUI: quickUsageUI,
	toolbox: toolbox,
	theme: theme,
	quickEdit: quickEdit,
	quickMove: quickMove,
	quickRedirect: quickRedirect,
	quickUpload: quickUpload,
	std: std
};

const language = "zh-x-claude";
const index = {
  name: language,
  inject: ["i18n", "preferences"],
  apply(ctx) {
    void ctx.i18n.define(`$${language}`, messages);
    ctx.preferences.setDefaults("i18n", { language });
  }
};

export { index as default };
