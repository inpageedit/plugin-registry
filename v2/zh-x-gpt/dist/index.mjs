const analytics = {
	prefs: {
		title: "使用统计",
		enabled: "向 Analytics 平台发送使用记录",
		category: "使用统计"
	},
	intro: "启用后，IPE 会向 Analytics 平台发送使用事件及对应的账号和站点信息。可在这里关闭后续上报。",
	data: {
		title: "发送哪些信息？",
		usage: "操作记录",
		usageDetail: "包括操作时间、所用功能，以及部分事件的页面名、文件名或插件来源。",
		user: "账号标识",
		userDetail: "包括当前 Wiki 的用户名和用户 ID。",
		site: "站点与版本",
		siteDetail: "包括 Wiki 的 API 地址、站点名及 IPE 版本。"
	},
	noSensitive: "IPE 内置统计事件通常不含编辑正文或密码。上传文件名、页面名和用户名仍可能暴露账号或活动。",
	platform: "打开统计平台",
	ask: {
		title: "启用后会向 Analytics 平台发送当前 Wiki 账号标识与操作记录",
		content: "可稍后在设置中关闭后续上报。"
	},
	profile: {
		off: "开启统计后可在此查看与当前 Wiki 账号关联的使用记录。",
		loading: "正在读取统计…",
		empty: "当前没有可显示的统计记录。",
		error: "暂时无法读取统计。",
		firstUse: "最早记录",
		total: "记录总次数",
		activeDays: "近一年有记录的天数",
		streak: "最长连续活跃",
		daysValue: "{n} 天",
		rank: "近 30 天站内排名",
		heatmap: "近一年活动记录",
		less: "较少",
		more: "较多",
		dayTooltip: "{date} · {n} 次",
		features: "各功能使用比例",
		pages: "常用页面",
		noPages: "当前没有页面记录。",
		hours: "活动时段",
		hourTooltip: "{hour} 时 · {n} 次",
		updated: "统计更新时间为 {time}，面板约每 10 分钟请求一次。",
		title: {
			night: "深夜活跃",
			morning: "清晨活跃",
			day: "白天活跃",
			evening: "晚间活跃"
		},
		period: {
			night: "深夜 {from}–{to} 时",
			morning: "清晨 {from}–{to} 时",
			day: "白天 {from}–{to} 时",
			evening: "晚间 {from}–{to} 时"
		},
		feature: {
			"quick-edit": "快速编辑",
			"quick-preview": "快速预览",
			"quick-diff": "版本比较",
			toolbox: "工具盒",
			"in-article-links": "页内快捷入口",
			"quick-move": "页面移动",
			"quick-redirect": "创建重定向",
			"quick-upload": "文件上传",
			other: "其他功能"
		},
		dashboard: "前往统计平台"
	}
};
const inArticleLinks = {
	prefs: {
		category: "页内快捷入口",
		title: "页内链接设置",
		description: "在可识别的编辑或差异链接旁显示对应的 IPE 按钮。",
		enable: "显示页内快捷入口",
		quickEdit: "添加快速编辑入口",
		redlinks: "在红链旁显示创建入口",
		quickDiff: "添加版本比较入口"
	},
	demo: {
		title: "页内入口示例",
		link: "示例页面",
		redlink: "未建立的页面",
		diff: "示例版本差异"
	}
};
const market = {
	title: "插件市场",
	plugins: "插件列表",
	searchPlaceholder: "输入关键词…",
	filter: {
		all: "所有插件",
		installed: "本地已装",
		available: "尚未安装"
	},
	refreshing: "正在读取注册表…",
	refreshed: "已更新 {count} 个注册表。",
	refreshFailed: "有注册表未能刷新",
	noMatch: "当前筛选下没有匹配项",
	status: {
		active: "插件已加载并运行",
		loading: "正在加载",
		disabled: "该插件的加载开关已关闭",
		blocked: "条件尚未满足，插件未运行",
		missing: "条目不可用",
		error: "启动未完成",
		incompatible: "版本不适用"
	},
	missing: {
		registry: "当前无法读取插件的注册表。插件可能无法启动，可刷新注册表确认。",
		"package": "当前注册表中没有这个条目，可先刷新确认。"
	},
	problem: {
		version: "依赖 {name} {range}，当前版本为 {found}。",
		missing: "需要 {name} {range}，目前未安装或未能加载。",
		invalid: "无法识别 {name} 的版本范围 {range}。"
	},
	installed: "已添加 {name}，运行状态见列表。",
	installBlocked: "未能安装 {name}",
	registries: "插件注册表",
	addRegistryPlaceholder: "输入注册表网址",
	adding: "正在添加来源…",
	registryExists: "这个注册表已添加。",
	registryAdded: "已保存注册表。",
	registryUnavailable: "无法读取注册表（{error}）",
	packages: "共 {count} 项",
	noRegistries: "当前无注册表",
	setupDefault: "添加默认插件来源",
	removeRegistry: {
		title: "移除后，市场将不再从此注册表读取插件",
		tip: "将移除这个注册表",
		confirm: "此来源下有 {count} 个已安装插件。可一并卸载，或暂时保留。",
		removeOnly: "移除注册表，保留现有插件安装记录",
		removeAndUninstall: "移除此注册表，并卸载从该来源安装的插件",
		removed: "已移除注册表。",
		removedWithPlugins: "已移除注册表及其中的 {count} 个插件。"
	},
	tag: {
		verified: "此条目由注册表标记为已核验",
		insecure: "来源标记有安全风险",
		deprecated: "已停止推荐"
	},
	insecure: {
		title: "{name} 被注册表标记为有安全风险",
		hint: "注册表维护者标记了安全风险。",
		confirm: "安装后，插件可能以你当前的账号权限读取页面或提交编辑。是否继续？"
	},
	upgrade: {
		available: "可升级至 v{version}，旧设置或用法可能不再适用。",
		button: "确认升级到 v{version}",
		blocked: "未能升级 {name} 至 v{version}"
	},
	downloads: "月下载量 {count}",
	legacy: {
		notSupported: "此来源使用 v1 格式，当前市场无法使用。",
		expired: "此来源面向 IPE 0.19。需由维护者更新注册表格式。",
		learnMore: "查看注册表兼容说明"
	},
	homepageMismatch: "主页与注册表使用不同站点，请核对链接归属。",
	advanced: {
		title: "管理插件来源",
		note: "插件脚本可使用当前登录会话读取页面或发起账号有权执行的操作。请核对来源与维护者。"
	},
	sources: {
		registryMirror: "官方索引的镜像",
		npmRegistry: "npm 软件包索引",
		npmCdn: "文件 CDN（{name} · {version} · {path}）"
	},
	settings: "插件设置",
	builtin: {
		title: "管理内置功能",
		count: "已启用 {enabled} 项，共 {total} 项",
		description: "可停用用不到的内置功能，仍可能被其他插件加载。",
		required: "此入口由默认界面保留。自定义组装可使用 SDK。",
		sdkGuide: "查看 SDK 指南",
		loadedBy: "开关已关，仍由 {names} 加载。"
	},
	features: {
		toolbox: {
			title: "工具盒",
			description: "浮动的 IPE 操作入口。"
		},
		preferencesUI: {
			title: "设置面板",
			description: "管理 IPE 偏好及插件。"
		},
		quickEdit: {
			title: "快速编辑",
			description: "在弹窗中编辑 Wiki 页面。"
		},
		quickPreview: {
			title: "快速预览",
			description: "提交前查看服务器解析结果。"
		},
		quickDiff: {
			title: "快速差异",
			description: "查看编辑前后的文本变化。"
		},
		quickMove: {
			title: "快速移动",
			description: "请求 Wiki 更改页面标题。"
		},
		quickRedirect: {
			title: "快速重定向",
			description: "在来源页保存指向目标页的重定向。"
		},
		quickUsage: {
			title: "页面引用",
			description: "在编辑窗查看所用模板、文件及链入页面。"
		},
		quickUpload: {
			title: "快速上传",
			description: "把文件提交到站点允许的仓库。"
		},
		inArticleLinks: {
			title: "页内快捷入口",
			description: "在可识别的页内链接旁添加 IPE 操作。"
		},
		prefSync: {
			title: "设置备份",
			description: "将设置导出，或从文件、URL 和用户页恢复。"
		},
		analytics: {
			title: "使用统计",
			description: "自行选择是否向 Analytics 平台发送账号标识及使用记录。"
		},
		debug: {
			title: "调试工具",
			description: "显示开发调试功能。"
		}
	},
	featuresTab: {
		title: "功能管理",
		plugins: "已装插件",
		pluginsHint: "停用后保留安装记录。需要卸载时请打开插件市场。",
		noPlugins: "此处会列出已安装的插件。"
	},
	seasonal: {
		note: "此插件仅在当前节日期间提供。",
		dismiss: "本日不再加载此插件"
	},
	links: {
		submitPrompt: "有插件要提交？",
		submitGuide: "查看插件提交规则",
		website: "在网站上浏览插件目录"
	},
	category: {
		label: "插件分类",
		all: "不限分类",
		editor: "编辑工具",
		toolbox: "工具盒扩展",
		administration: "管理工具",
		theme: "外观",
		fun: "趣味",
		other: "其余分类",
		filterBy: "筛选「{category}」类"
	},
	source: {
		official: "官方注册表"
	}
};
const prefSync = {
	title: "设置备份与恢复",
	userPage: {
		title: "备份会编辑你的用户子页并替换其正文，按 Wiki 权限可能公开。请先检查其中是否含敏感值。",
		backup: "用当前已保存的设置替换用户备份子页",
		restore: "从用户备份子页读取并应用可导入的设置"
	},
	importExport: "通过文件或网址交换设置",
	importExportDescription: "导入会应用文件里可导入的设置项，可能覆盖同名设置。未知插件来源会被跳过。导出的本地文件可能包含密钥。",
	importFromFile: "选择文件并导入设置",
	importFromUrl: "输入网址并导入设置",
	urlLabel: "输入可信的设置 JSON 地址",
	saveAsFile: "将当前设置导出到本地",
	yourPreferences: "当前导出内容可能包含密钥。复制或分享前请检查。",
	copy: "将导出内容复制到剪贴板",
	copied: "内容已复制",
	download: "将 JSON 保存到本地",
	exportedTitle: "备份页已写入",
	exported: "已将设置写入 {title}。其可见范围由本站决定。",
	importedTitle: "导入结果",
	imported: "已应用 {count} 项设置。",
	skipped: "以下 {count} 项被跳过，原因可能是设置无效、被锁定或引用了未知插件来源：",
	invalidJson: "需要一个有效的 JSON 对象。",
	failed: "未能完成此操作",
	lockCode: {
		section: "通过个人脚本固定设置",
		description: "可生成个人 JS 代码来固定部分设置。代码加载时，这些选项将无法在面板或导入中改动。",
		button: "生成锁定当前设置的脚本",
		title: "设置锁定脚本",
		hint: "复制前检查是否含密钥。代码放入个人 common.js 后会随脚本生效，删除并重载可解除该代码设置的锁定。",
		nothing: "没有可生成锁定代码的设置。"
	}
};
const preferencesUI = {
	title: "InPageEdit 设置",
	category: {
		general: "常规",
		editor: "编辑",
		about: "关于 IPE",
		features: "功能管理",
		market: "插件市场"
	},
	about: {
		intro: "MediaWiki 的模块化编辑工具。",
		website: "项目主页与文档",
		changelog: "版本变更",
		qqGroup: "QQ 交流群",
		copyright: "InPageEdit NEXT © 2025–2026 dragon-fish",
		clickToCopy: "复制此处文字",
		copied: "已复制",
		egg: "发现隐藏内容",
		game: {
			title: "Wiki 打字练习",
			hint: "按题目原样输入，首键开始计时。超时只结束本局，不影响 Wiki 账号。",
			placeholder: "从这里开始输入…",
			round: "当前第 {n} 题",
			score: "得分 {n}",
			blocked: "本局结束（模拟封禁）",
			reason: "模拟理由：{reason}",
			expiry: "模拟期限：{expiry}",
			final: "本局得分 {n}",
			appeal: "结束本局并重新开始",
			reasons: {
				"0": "花括号未能配对",
				"1": "系统怀疑键盘过于熟练",
				"2": "与键盘发生编辑战",
				"3": "替换引用使用过多",
				"4": "解析器暂时无法理解",
				"5": "输入速度超出裁判预期"
			},
			expiries: {
				"0": "三天",
				"1": "期限待定",
				"2": "等到 MediaWiki 2.0",
				"3": "114514 秒",
				"4": "数完括号为止"
			}
		},
		clearCache: {
			title: "重取站点与账号信息",
			hint: "IPE 当前识别的账号与站点为 {user} @ {site}。",
			button: "确认清除缓存并刷新",
			confirm: "将清除 IPE 的站点和账号缓存并刷新页面。请先保存此页上未提交的内容。"
		}
	},
	lockedBy: "由插件 {source} 固定，请在其配置中修改。",
	lockedByScript: "由脚本固定，请检查个人或站点脚本。",
	disabledWhenOn: "请先关闭「{label}」",
	disabledWhenOff: "需先开启「{label}」",
	disabledWhenValue: "「{label}」设为「{value}」时此项停用",
	resetToDefault: "将此项恢复为默认值",
	undoReset: {
		label: "撤销这次还原",
		title: "撤销上次还原（Ctrl/⌘+Z）"
	},
	preview: "示例效果",
	custom: "手动填写…",
	pressKeys: "录入组合键",
	unknownVariables: "无法识别的变量：{names}",
	keyCombo: {
		idle: "点按后输入快捷键",
		hint: "Esc 退出录入，Backspace 清除",
		clear: "清除当前快捷键",
		conflict: "「{labels}」已使用此按键",
		conflictLocked: "{keys} 已绑定到「{labels}」，其设置已锁定。",
		conflictTitle: "替换会解除其他操作的快捷键绑定",
		conflictContent: "{keys} 当前绑定到「{labels}」。确认后会将它改绑到当前操作。",
		replace: "替换快捷键"
	},
	version: {
		updated: {
			title: "当前运行 IPE v{version}",
			changelog: "查看此版本变更"
		},
		downgraded: {
			title: "当前运行较旧的 IPE v{version}",
			content: "本站上次使用 v{previous}。部分设置可能无法在当前版本读取。"
		}
	},
	syntax: "查看模板语法",
	pluginSettings: "设置 · {name}",
	fromPlugin: "由 {name} 提供",
	languageConfirm: {
		title: "新语言正在试用，确认后会保留",
		content: "如未确认，{seconds} 秒后将尝试恢复原语言。",
		keep: "保留新语言",
		revert: "恢复原语言"
	}
};
const quickDiffUI = {
	quickDiff: "比较版本",
	diff: "将草稿与对照修订比较，不保存编辑",
	noChanges: "草稿正文与当前对照文本相同，未请求 Wiki 比较",
	loading: "正在比较…",
	differences: "两份内容之间的文本差异",
	failed: "未能取得比较结果",
	originalComparePage: "在 Wiki 打开此差异",
	originalContent: "用于比较的原始正文",
	yourContent: "当前草稿正文",
	revision: "修订 {id}",
	quickEdit: "打开差异对应的编辑器",
	previous: "← 查看上一条修订",
	next: "查看下一条修订 →",
	oldest: "最早修订",
	newest: "最近修订",
	bytes_other: "{count} 字节",
	userLinks: {
		talk: "用户讨论",
		contribs: "编辑记录",
		block: "查看此用户的封禁操作入口"
	},
	userHidden: "（用户名不可见）",
	commentHidden: "（摘要不可见）",
	historyMissing: "请选定两条修订再比较。",
	layout: {
		preferences: "按 MediaWiki 设置",
		label: "比较视图",
		table: "左右并排",
		inline: "上下合列",
		unavailable: "Wiki 未提供可用的单栏差异，此处已切换到双栏"
	},
	prefs: {
		title: "版本比较设置",
		keyshortcut: "在编辑和差异页签间切换的快捷键"
	}
};
const quickEditUI = {
	unresolvedDiffRevision: "未能识别差异右侧的修订，暂不能从此处打开编辑。",
	quickEdit: "快速编辑",
	notEditable: "当前无法编辑",
	title: {
		edit: "页面编辑草稿，保存时才提交编辑",
		create: "新页面草稿，保存时向 Wiki 请求创建",
		newSection: "新章节草稿，保存时向 Wiki 请求追加"
	},
	notice: {
		notExist: "打开编辑器时未找到该页面。若依然不存在，提交时会请求创建。",
		oldRevision: "你从<em>历史修订</em>开始编辑。保存会尝试提交新的修订，请先核对并合并之后的修改。",
		noRight: "Wiki 返回的权限信息显示此页可能不可编辑。是否接受提交由 Wiki 判定。"
	},
	sectionTitlePlaceholder: "输入新章节的二级标题",
	reloadAfterSave: "保存成功后刷新当前网页（有其他编辑窗时不刷新）",
	confirmClose: {
		title: "关闭此编辑窗口会丢弃未保存的改动",
		content: "如需保留本次编辑，请返回编辑窗口并保存，或先复制草稿。",
		giveUp: "丢弃此窗口中的草稿并关闭",
		"continue": "返回此草稿，继续编辑"
	},
	saved: {
		title: "Wiki 已保存这次编辑",
		content: "Wiki 已接受保存请求。可到页面历史核对是否生成了新修订。",
		notReloaded: "编辑已保存。其他编辑窗仍打开，本页未重载。"
	},
	error: {
		title: "未收到保存成功的结果，请先核对页面历史再重试"
	},
	prefs: {
		floatingWindow: "使用可拖动窗口",
		floatingWindowOn: "可同时打开多个编辑窗，窄屏空间可能不足。",
		floatingWindowOff: "使用带遮罩的编辑窗。",
		outSideClose: "允许点击遮罩关闭窗口",
		editFont: "编辑区字体",
		editFontOptions: {
			preferences: "按 Wiki 偏好",
			monospace: "等宽字体",
			"sans-serif": "无衬线字体",
			serif: "衬线字体"
		},
		title: "编辑窗口设置",
		editFontHelp: "可选预设或输入 CSS font-family 值。",
		keyshortcutSave: "提交编辑的快捷键",
		keyshortcutSaveMinor: "按小编辑提交的快捷键"
	},
	loading: "正在读取页面…",
	revision: "修订 {id}",
	sectionTitle: "新章节标题",
	leaveWarning: "草稿还没保存，离开页面可能丢失本次改动。",
	conflict: {
		title: "Wiki 页面已发生变更，请核对差异再保存",
		content: "已重新载入 Wiki 上的最新内容，编辑框中的草稿未改动。若本次编辑会替换正文，再次保存成功后，草稿将覆盖本次编辑范围内的正文。请先查看差异并合并要保留的改动。",
		reopenSection: "章节编号可能已变化。请先复制草稿，再从最新页面打开对应章节。"
	},
	tab: {
		edit: "返回编辑草稿"
	},
	reauth: {
		title: "保存 {target} 前需重新认证",
		content: "Wiki 要求验证身份。请保留编辑窗口，已输入的内容仍在其中。",
		step1: "在本站认证窗口完成验证",
		step2: "返回编辑窗口。验证通过且编辑窗仍打开时，IPE 会再次尝试提交。",
		open: "前往 Wiki 完成认证",
		reopen: "再次打开认证窗口",
		verified: "已完成认证，请检查",
		waiting: "等待站点确认认证…",
		notYet: "尚未确认认证通过。完成 Wiki 认证后可再次检查。",
		blocked: "未能打开弹窗，可能被浏览器拦截。",
		openLink: "前往 Wiki 认证页面",
		"continue": "验证通过，正在尝试保存。",
		done: "本站认证已通过，可关闭此页并返回编辑窗口。",
		close: "关闭认证页并返回编辑"
	}
};
const quickMoveUI = {
	quickMove: "移动页面",
	from: "原页面标题",
	to: "新页面标题",
	swap: "交换原名和目标名",
	movetalk: "一并向 Wiki 请求移动关联讨论页",
	movesubpages: "一并向 Wiki 请求移动子页面（上限 100 个）",
	noredirect: "请求移动后不在原标题创建重定向（需有相应权限）",
	submit: "按填写的新标题和勾选项提交页面移动",
	error: "未能确认移动结果",
	success: "Wiki 已将主页面从「{from}」移动到「{to}」。讨论页、子页面及重定向的结果请在 Wiki 核对。"
};
const quickPreviewUI = {
	preview: "发送草稿给 Wiki 生成预览，不保存编辑",
	title: {
		loading: "正在请求 Wiki 渲染预览…",
		loaded: "「{title}」的 Wiki 解析预览，本次预览未提交编辑",
		failed: "未能从 Wiki 获取可显示的预览"
	},
	failed: "Wiki 未返回可显示的预览。",
	categories: "解析结果中的分类",
	prefs: {
		title: "预览设置",
		keyshortcut: "在编辑和预览页签间切换的快捷键",
		linkBehavior: {
			label: "如何打开预览中的链接",
			block: "忽略普通点击",
			newTab: "使用新标签页"
		}
	}
};
const quickRedirectUI = {
	quickRedirect: "创建重定向",
	from: "来源页标题",
	to: "目标页标题",
	swap: "交换来源页和目标页",
	overwrite: "允许把已存在的来源页正文替换为重定向",
	submit: "在来源页提交指向目标页的重定向",
	error: "未能确认重定向结果",
	success: "Wiki 已保存重定向。",
	conflict: {
		title: "来源页已有正文，覆盖会提交一个重定向修订",
		content: "可先打开「{from}」的编辑器检查现有内容，再决定是否覆盖。",
		file: "这是已上传文件的描述页。把描述页设为重定向不会替换已上传的文件内容。",
		overwrite: "把来源页正文替换为重定向",
		edit: "打开来源页的快速编辑，暂不覆盖"
	}
};
const quickUploadUI = {
	quickUpload: "上传文件",
	addFiles: "选择要加入队列的文件",
	remote: {
		add: "填入文件直链，准备加入队列",
		address: "HTTP(S) 文件地址",
		queue: "把此网址加入待上传队列",
		source: "待取文件的来源主机为 {host}",
		invalid: "请提供 HTTP 或 HTTPS 文件直链，网址中请勿包含登录凭据。",
		invalidName: "输入目标文件名，扩展名须在本站允许范围内。"
	},
	dropHint: "拖放文件，或点此选择",
	selectAll: "选中队列中的全部文件",
	selectNone: "取消选中所有文件",
	selection: "当前选中 {selected} 项，共 {count} 项",
	noSelection: "选中文件后可修改信息。Ctrl/⌘ 可多选，Shift 可选连续项目。",
	editing: "修改所选 {count} 个文件",
	multipleValues: "所选文件的值不同",
	remove: "从本窗口队列移除此项，不删除 Wiki 文件",
	unknownType: "未识别文件类型",
	openFileUrl: "查看文件内容",
	openFilePage: "查看 Wiki 文件页",
	targetFilename: "目标文件名",
	renamePattern: "按模板设置文件名",
	renamePatternHelp: "可用变量：\\{name} 原文件名，\\{n} 序号，\\{ext} 扩展名。",
	apply: "按此规则修改目标文件名",
	description: "Wiki 文件页描述",
	descriptionPlaceholder: "填写来源、用途及授权信息…\n[[Category:XXX]]",
	licensing: "文件许可",
	noLicense: "暂无许可选项",
	summary: "本批次共用的上传摘要",
	duplicateName: "队列中有另一项使用同一目标文件名。",
	status: {
		queued: "已排队",
		uploading: "正在提交",
		success: "Wiki 已接收",
		warning: "需处理警告",
		error: "未确认上传",
		paused: "队列已暂停",
		pending: "站点已受理，文件尚未发布"
	},
	warning: {
		title: "站点返回上传警告",
		duplicate: "Wiki 报告内容可能与这些文件重复：{files}",
		exists: "目标文件名已被使用。继续上传可能生成该文件的新版本。",
		other: "站点警告 {code}：{value}",
		uploadAnyway: "请求忽略上传警告，并再次向 Wiki 提交此文件",
		uploadRenamed: "按当前的新文件名重新提交，并由 Wiki 检查警告"
	},
	error: {
		tooLarge: "本站允许的大小上限为 {limit}。",
		network: "传输异常，重试前可先核对文件页。",
		unknown: "未能确认上传结果，请核对文件页。"
	},
	button: {
		upload: "核对文件名与授权后，向 Wiki 提交待上传文件",
		upload_other: "向 Wiki 提交这 {count} 个可上传的文件",
		pause: "等当前文件处理完再暂停",
		pausing: "等待当前项结束…",
		clear: "清空本窗口队列并重置上传摘要，不删除 Wiki 文件"
	},
	pausedByUser: "队列由用户暂停",
	loadFailed: "暂时无法准备上传",
	rejected: {
		title: "所选类型未通过检查",
		content_other: "已略过 {count} 项。本站允许 {accept}。"
	},
	inProgress: {
		title: "当前还有文件在提交，窗口暂不能关闭",
		content: "可等待上传结束，或请求在当前文件处理后暂停。"
	},
	nothingToUpload: {
		title: "当前没有可提交项",
		content: "请添加文件，或先处理警告与同名项目。"
	},
	confirmBulk: {
		title: "继续后将逐个向 Wiki 提交队列中可上传的文件",
		content: "本次有 {count} 个文件可提交。请核对目标文件名和授权。"
	},
	report: {
		completed: "队列处理完毕",
		completedWithIssues: "本轮提交结束，部分项目需核对",
		paused: "队列暂停",
		uploaded: "站点确认上传成功：{count} 个文件",
		pending: "已受理但尚未发布：{count} 个文件",
		warnings: "站点警告 {count} 项",
		errors: "错误 {count} 项",
		pausedCount: "暂停 {count} 项"
	},
	view: {
		upload: "上传队列",
		recent: "此账号的近期上传"
	},
	recent: {
		hint: "选中文件后可复制引用，或插入当前编辑框。",
		empty: "本站未返回当前账号的上传记录。",
		loadMore: "继续读取近期上传记录",
		failed: "暂时无法读取上传记录",
		refresh: "重新读取近期上传记录"
	},
	links: {
		insert: "将文件引用插入当前快编草稿，不提交编辑",
		copy: "选择要复制的引用格式",
		filename: "仅文件名",
		copied: "已复制到剪贴板",
		copyFailed: "未能复制",
		inserted: "已加入当前草稿",
		editorClosed: {
			title: "原编辑窗已关闭",
			content: "请复制文件引用，并在所需页面重新打开编辑。"
		}
	},
	presetHint: "选择要提交为 {filename} 的文件"
};
const quickUsageUI = {
	templates: "已保存页面所嵌入的模板",
	images: "已保存页面使用的文件",
	backlinks: "链接到或嵌入此页的页面",
	loadMore: "继续读取列表",
	empty: "当前无可显示项",
	tab: {
		templates: "查看已保存页面使用的模板",
		images: "查看已保存页面使用的文件",
		backlinks: "查看此页的链入与嵌入关系"
	},
	missing: "目标未找到",
	openFilePage: "在 Wiki 查看文件描述页",
	copyLink: "将文件引用复制到剪贴板",
	upload: "打开文件上传窗口",
	overwrite: "打开上传窗口，准备上传同名文件的新版本",
	copied: "已复制引用",
	copyFailed: "未能复制引用",
	insert: "将文件引用插入草稿",
	copyLabel: "复制格式",
	filename: "仅文件名",
	inserted: "已插入草稿",
	info: {
		size: "文件大小",
		dimensions: "图像尺寸",
		type: "媒体类型"
	},
	enlarge: "打开大图查看",
	redirect: "列表中这个页面重定向到当前页",
	transclusion: "列表中这个页面嵌入了当前页",
	backlinksMore: "链入和嵌入各请求至多 {count} 项，合并后显示。更多结果请打开 Wiki 的「链入页面」。",
	backlinksSpecial: "打开 Wiki 的「链入页面」"
};
const toolbox = {
	prefs: {
		alwaysShow: "默认保持工具盒展开",
		title: "工具盒设置"
	}
};
const theme = {
	title: "界面外观",
	label: "配色方案",
	auto: "按系统配色",
	light: "浅色模式",
	dark: "深色模式",
	site: "按站点皮肤"
};
const quickEdit = {
	prefs: {
		title: "编辑默认值",
		minor: "默认把编辑标为小编辑",
		summary: "为新编辑填入的摘要",
		summaryHelp: "摘要变量：\\{page.title}、\\{section.heading}、\\{section.autocomment}、\\{revision.id}、\\{revision.permalink}、\\{user.name}。用 \\{#section}…\\{/section} 表示可选片段。原样输出花括号用 \\\\{，如 \\\\{\\\\{stub}}。",
		summaryOldRevision: "以旧修订为起点时填入的摘要"
	},
	error: {
		revisionUnavailable: "未能读取所选修订的正文。",
		special: "特殊页面没有可在此编辑的正文。",
		noTarget: "请选择页面标题、页面 ID 或修订 ID。"
	}
};
const quickMove = {
	prefs: {
		title: "移动默认值",
		reason: "预填移动理由",
		movetalk: "默认请求同时移动讨论页",
		movesubpages: "默认请求同时移动子页面"
	},
	error: {
		required: "请填写原标题与新标题。",
		same: "请选择与原页面不同的目标标题。"
	}
};
const quickRedirect = {
	prefs: {
		title: "重定向默认值",
		reason: "预填重定向编辑理由"
	},
	error: {
		required: "请填写来源页和目标页。",
		same: "重定向目标须为其他页面。"
	}
};
const quickUpload = {
	prefs: {
		title: "上传默认值",
		summary: "预填上传摘要",
		defaultDescription: "新文件页的预填描述"
	},
	error: {
		noRepo: "未找到此 Wiki 可写入的文件仓库。",
		noSource: "请提供文件、文件网址或暂存键。"
	}
};
const std = {
	ok: "确认并继续",
	yes: "确认继续此操作",
	no: "选择不继续此操作",
	submit: "已检查编辑内容，提交给 Wiki 保存",
	save: "确认保存当前更改",
	enable: "同意开启此功能",
	disable: "选择停用此功能",
	cancel: "取消当前操作",
	close: "关闭此窗口",
	refresh: "重新读取此处显示的内容",
	add: "确认添加这一项",
	remove: "确认移除这一项",
	install: "从所示来源安装此插件",
	summary: "编辑摘要",
	reason: "操作理由",
	watchlist: "提交编辑时如何更新此页的监视状态",
	minorEdit: "提交时请求将此修订标记为小编辑",
	success: "已完成",
	warning: "警告",
	attention: "请留意",
	important: "重要提示",
	failed: "未完成",
	error: "出错",
	info: "提示",
	watchlistAction: {
		preferences: "由 Wiki 依据当前账号的监视列表偏好决定是否监视此页",
		nochange: "提交编辑时保留此页原有的监视状态",
		watch: "提交编辑时请求将此页加入当前账号的监视列表",
		unwatch: "提交编辑时请求将此页移出当前账号的监视列表"
	},
	watchlistActionShort: {
		preferences: "遵循 Wiki 的监视列表偏好",
		nochange: "保留此页原有的监视状态",
		watch: "将此页加入我的监视列表",
		unwatch: "将此页移出我的监视列表"
	},
	confirm: "确认执行此操作",
	retry: "重新尝试此操作",
	loading: "正在加载…",
	language: {
		title: "界面语言",
		label: "显示语言",
		help: "可选择列表内的语言，或在「自定义」中填入语言代码（如 zh-x-gpt）。",
		user: "使用我的 Wiki 界面语言",
		site: "使用此 Wiki 的内容语言"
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

const language = "zh-x-gpt";
const index = {
  name: "zh-x-gpt",
  inject: ["i18n", "preferences"],
  apply(ctx) {
    void ctx.i18n.define(`$${language}`, messages);
    ctx.preferences.setDefaults("i18n", { language });
  }
};

export { index as default };
