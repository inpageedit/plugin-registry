const analytics = {
	prefs: {
		title: "InPageEdit 数据洞察",
		enabled: "向 Analytics 分享使用记录及账号、站点信息",
		category: "数据洞察"
	},
	intro: "通过 InPageEdit Analytics 汇总各站点的使用数据，盘点高频场景，让后续资源投入有数据支撑。",
	data: {
		title: "具体上报哪些指标？",
		usage: "使用行为",
		usageDetail: "操作时间、所用功能及涉及的页面等。",
		user: "账号维度",
		userDetail: "你的用户名和用户 ID。",
		site: "站点维度",
		siteDetail: "当前 Wiki 的网址和站点名称。"
	},
	noSensitive: "统计事件通常不含编辑正文和密码。页面名、文件名及账号信息仍可能暴露你的活动。",
	platform: "Analytics 数据平台",
	ask: {
		title: "是否开启 Analytics 数据上报？",
		content: "开启后会向分析平台发送使用记录和账号、站点信息，供项目分析与改进。你可以拒绝，或稍后在设置中停用。"
	},
	profile: {
		off: "开启上报后，可复盘自己的活跃热力图、核心使用场景和高峰时段。",
		loading: "正在汇总你的阶段性产出…",
		empty: "样本量暂不足以支撑复盘。用一阵再来看吧。",
		error: "指标暂未回流，请稍后重试。",
		firstUse: "首次入场",
		total: "累计调用",
		activeDays: "近一年活跃天数",
		streak: "最长连续在岗",
		daysValue: "{n} 天",
		rank: "近 30 天全站排位",
		heatmap: "近一年投入热力图",
		less: "低频",
		more: "高频",
		dayTooltip: "{date}：调用 {n} 次",
		features: "功能使用结构",
		pages: "重点投入页面",
		noPages: "暂无页面维度的记录。",
		hours: "产能高峰",
		hourTooltip: "{hour} 点：调用 {n} 次",
		updated: "数据截至 {time}，每 10 分钟对齐一次。",
		title: {
			night: "🦉 深夜还在拉通",
			morning: "🐦 早会前已交付",
			day: "☀️ 核心时段主力",
			evening: "🌙 晚高峰接盘人"
		},
		period: {
			night: "深夜专场 {from}–{to} 点",
			morning: "晨间专场 {from}–{to} 点",
			day: "日间专场 {from}–{to} 点",
			evening: "晚间专场 {from}–{to} 点"
		},
		feature: {
			"quick-edit": "敏捷迭代",
			"quick-preview": "效果走查",
			"quick-diff": "增量复盘",
			toolbox: "效率工具箱",
			"in-article-links": "正文触点",
			"quick-move": "架构调整",
			"quick-redirect": "流量承接",
			"quick-upload": "素材入库",
			other: "其他场景"
		},
		dashboard: "去 Analytics 看全量数据大盘 →"
	}
};
const inArticleLinks = {
	prefs: {
		category: "场景化入口",
		title: "正文内的触点布局",
		description: "在正文的编辑和差异链接旁就地部署快捷入口，缩短从发现问题到接锅的路径。",
		enable: "开启正文触点",
		quickEdit: "就地发起迭代",
		redlinks: "把红链转化为内容增长机会",
		quickDiff: "就地复盘差异"
	},
	demo: {
		title: "触点效果示例",
		link: "存量业务",
		redlink: "待孵化赛道",
		diff: "某次增量复盘"
	}
};
const market = {
	title: "插件市场 · 能力采购中心",
	plugins: "能力清单",
	searchPlaceholder: "搜一下有没有现成的轮子…",
	filter: {
		all: "全量",
		installed: "已接入",
		available: "待引入"
	},
	refreshing: "正在拉取供给清单…",
	refreshed: "已刷新 {count} 个注册表。",
	refreshFailed: "部分注册表未能同步",
	noMatch: "没有现成方案，看看是不是筛选口径太窄了？",
	status: {
		active: "✓ 已启用",
		loading: "接入中",
		disabled: "已停用",
		blocked: "⚠️ 未加载",
		missing: "⚠️ 条目缺失",
		error: "⚠️ 启动失败",
		incompatible: "版本不适配"
	},
	missing: {
		registry: "注册表暂不可用。请刷新或重新添加来源，仍不可用时建议卸载相关插件。",
		"package": "当前注册表已无此插件。请刷新确认，必要时卸载。"
	},
	problem: {
		version: "依赖 {name} {range}，当前交付版本为 {found}。",
		missing: "缺少前置能力 {name} {range}。",
		invalid: "无法识别 {name} 的版本约束 {range}。"
	},
	installed: "已安装 {name}，运行情况请看能力清单。",
	installBlocked: "{name} 未通过安装前置检查",
	registries: "供给侧注册表",
	addRegistryPlaceholder: "输入注册表网址，引入新供给",
	adding: "正在接入…",
	registryExists: "该注册表已接入，请勿重复建设。",
	registryAdded: "注册表接入完成。",
	registryUnavailable: "供给异常：{error}",
	packages: "共 {count} 个插件",
	noRegistries: "暂无供给来源",
	setupDefault: "接入默认注册表",
	removeRegistry: {
		title: "移除注册表",
		tip: "拟退出的供给来源：",
		confirm: "已有 {count} 个插件从这里安装。存量业务怎么处理？",
		removeOnly: "仅移除来源",
		removeAndUninstall: "移除来源并卸载插件",
		removed: "注册表已移除，存量插件保留。",
		removedWithPlugins: "来源已移除，同步卸载了 {count} 个插件。"
	},
	tag: {
		verified: "✓ 已认证",
		insecure: "⚠️ 不安全",
		deprecated: "已停止维护"
	},
	insecure: {
		title: "仍要安装 {name} 吗？",
		hint: "注册表维护者已将该插件标记为不安全。",
		confirm: "维护者已明确标注风险。该插件将以你的账号权限运行，能够代你编辑。仍要安装吗？"
	},
	upgrade: {
		available: "大版本 v{version} 已开放接入，可能存在不兼容变更。",
		button: "升级至 v{version}",
		blocked: "{name} 暂时无法升级至 v{version}"
	},
	downloads: "月下载量 {count} 次",
	legacy: {
		notSupported: "当前为旧版注册表（v1），尚未适配 InPageEdit 1.0。",
		expired: "此来源仅支持 InPageEdit 0.19。请维护者完成 1.0 适配，升级后将自动恢复。",
		learnMore: "了解迁移背景"
	},
	homepageMismatch: "主页和注册表分属不同站点，请独立核实运营主体。",
	advanced: {
		title: "供给源管理（高级）",
		note: "插件可使用你的账号权限代你编辑。请只接入可信来源。"
	},
	sources: {
		registryMirror: "官方索引镜像站",
		npmRegistry: "npm 供给源",
		npmCdn: "文件分发 CDN（{name}、{version}、{path}）"
	},
	settings: "策略配置",
	builtin: {
		title: "自研能力矩阵",
		count: "已启用 {enabled}/{total}",
		description: "低频能力可按需关停，减少启动时的资源投入。",
		required: "常驻基础设施。关闭后将失去调整其他功能的入口。深度定制请走 SDK 接入。",
		sdkGuide: "SDK 接入手册",
		loadedBy: "已关停，但仍由 {names} 拉起。"
	},
	features: {
		toolbox: {
			title: "效率工具箱",
			description: "把各条业务线收口到页面角落的一个加号里。"
		},
		preferencesUI: {
			title: "业务中台",
			description: "统筹各项能力的开关，包括你现在看的这个面板。"
		},
		quickEdit: {
			title: "敏捷迭代",
			description: "留在当前页面，直接发起内容共创。"
		},
		quickPreview: {
			title: "效果走查",
			description: "上线前从用户视角过一遍交付物。"
		},
		quickDiff: {
			title: "增量复盘",
			description: "两版拉出来比一比，增量一目了然。"
		},
		quickMove: {
			title: "组织架构调整",
			description: "迁移页面，更换内容资产的归属标题。"
		},
		quickRedirect: {
			title: "流量承接",
			description: "通过重定向把旧入口的流量交给新页面。"
		},
		quickUsage: {
			title: "上下游盘点",
			description: "盘活模板、素材及页面间的引用关系。"
		},
		quickUpload: {
			title: "素材入库",
			description: "集中承接文件上传，避免素材散落在各位同学的桌面上。"
		},
		inArticleLinks: {
			title: "正文触点",
			description: "把编辑和复盘入口前置到用户产生需求的地方。"
		},
		prefSync: {
			title: "打法复用",
			description: "把偏好备份到用户页，换个工位也能快速起量。"
		},
		analytics: {
			title: "数据洞察",
			description: "向 Analytics 分享使用记录及账号、站点信息，辅助功能决策。"
		},
		debug: {
			title: "研发自测",
			description: "仅供开发阶段定位卡点。"
		}
	},
	featuresTab: {
		title: "能力矩阵",
		plugins: "已接入插件",
		pluginsHint: "暂停加载会保留插件及设置。如需彻底卸载，请前往插件市场。",
		noPlugins: "暂未引入外部插件，可以去市场盘一盘。"
	},
	seasonal: {
		note: "节日快闪能力，仅限今天，明天自动下线。",
		dismiss: "今日不再加载"
	},
	links: {
		submitPrompt: "手里有可复用的能力？",
		submitGuide: "查看上架流程",
		website: "在网页端盘点全部插件"
	},
	category: {
		label: "赛道",
		all: "全部赛道",
		editor: "内容生产",
		toolbox: "效率工具",
		administration: "治理",
		theme: "视觉体验",
		"language-pack": "语言包",
		fun: "文化建设",
		other: "其他",
		filterBy: "聚焦「{category}」赛道"
	},
	source: {
		official: "官方供给"
	}
};
const prefSync = {
	title: "打法复用",
	userPage: {
		title: "把偏好备份到用户页，沉淀个人方法论",
		backup: "备份到用户页",
		restore: "从备份恢复"
	},
	importExport: "偏好迁移与交接",
	importExportDescription: "跨设备复用成熟打法，也可导入其他同学分享的设置。",
	importFromFile: "导入本地文件",
	importFromUrl: "从网址导入",
	urlLabel: "请提供偏好 JSON 文件的直链：",
	saveAsFile: "导出为文件",
	yourPreferences: "当前配置清单（分享前请检查是否含密钥）：",
	copy: "复制配置",
	copied: "配置已复制到剪贴板",
	download: "下载到本地",
	exportedTitle: "配置已沉淀",
	exported: "备份已保存至 {title}。",
	importedTitle: "配置迁移完成",
	imported: "本轮已接入 {count} 项设置：",
	skipped: "下列 {count} 项无效或已锁定，暂不纳入：",
	invalidJson: "配置交接请使用有效的 JSON 对象。",
	failed: "本次同步未跑通",
	lockCode: {
		section: "用个人 JS 固化标准流程",
		description: "为手动调整过的设置生成锁定代码。放进 common.js 后，面板和导入都不能再改这些值。",
		button: "生成锁定脚本",
		title: "配置锁定代码",
		hint: "请先核对代码和密钥，再贴入个人 common.js。移除这段代码并重载即可解除相应锁定。",
		nothing: "全员沿用默认方案，暂无个性化配置需要固化。"
	}
};
const preferencesUI = {
	title: "InPageEdit 业务中台",
	category: {
		general: "基础设施",
		editor: "生产工具",
		about: "项目背书",
		features: "能力矩阵",
		market: "插件市场"
	},
	about: {
		intro: "立足 MediaWiki 编辑场景，以插件化架构打通从内容生产到协同交付的全链路。",
		website: "官网与赋能手册",
		changelog: "迭代战报",
		qqGroup: "拉群对齐（QQ）",
		copyright: "InPageEdit-NEXT 版权所有 © 2025-2026 dragon-fish",
		clickToCopy: "点击复制口径",
		copied: "已复制，可横向同步",
		egg: "恭喜挖掘到计划外的增长点！",
		game: {
			title: "Wiki 人效摸底",
			hint: "请逐字复刻需求原文，连错字也要对齐。首个按键启动计时，完成后自动接下一单。超时触发游戏内封禁。",
			placeholder: "在这里承接需求…",
			round: "第 {n} 单",
			score: "绩效 {n} 分",
			blocked: "本轮已触发游戏封禁",
			reason: "复盘结论：{reason}",
			expiry: "观察周期：{expiry}",
			final: "封禁前累计产出：{n}",
			appeal: "发起绩效申诉（再来一局）",
			reasons: {
				"0": "未能闭环最后一层花括号",
				"1": "人效明显超出人类合理区间",
				"2": "与键盘在执行层面存在长期分歧",
				"3": "未经评估将 subst 全量铺开",
				"4": "解析器已明确表示接不住",
				"5": "手速与入职时的自我介绍严重不符"
			},
			expiries: {
				"0": "3 个自然日",
				"1": "暂不设恢复节点",
				"2": "等 MediaWiki 2.0 正式落地",
				"3": "114514 秒",
				"4": "数清那串花括号后另议"
			}
		},
		clearCache: {
			title: "清理缓存",
			hint: "账号或站点口径没对上？当前识别为 {user} @ {site}。",
			button: "清缓存并刷新",
			confirm: "将清除站点与账号缓存并刷新本页。未保存的编辑会丢失，请先保存。"
		}
	},
	lockedBy: "配置权已收口至插件 {source}，此处不可调整。",
	lockedByScript: "脚本侧已锁定，请排查个人或站点 JS。",
	disabledWhenOn: "与已启用的「{label}」互斥",
	disabledWhenOff: "请先启用「{label}」",
	disabledWhenValue: "「{label}」取值为「{value}」时无法启用",
	resetToDefault: "回归默认基线",
	undoReset: {
		label: "撤回调整",
		title: "撤销恢复默认值（Ctrl/⌘+Z）"
	},
	preview: "效果走查：",
	custom: "自定义口径…",
	pressKeys: "按下目标组合键",
	unknownVariables: "未识别的字段：{names}",
	keyCombo: {
		idle: "点击绑定快捷键",
		hint: "Esc 退出录入 · Backspace 清空",
		clear: "释放快捷键",
		conflict: "与「{labels}」撞车",
		conflictLocked: "{keys} 已分配给「{labels}」，且归属已锁定。",
		conflictTitle: "快捷键资源冲突",
		conflictContent: "{keys} 正由「{labels}」占用。确认划转后，「{labels}」将不再响应这组按键。",
		replace: "确认划转"
	},
	version: {
		updated: {
			title: "InPageEdit v{version} 已上线",
			changelog: "查看本轮交付"
		},
		downgraded: {
			title: "InPageEdit 已回退至 v{version}",
			content: "上次使用的是 v{previous}。高版本沉淀的配置在本版可能无法复用。"
		}
	},
	syntax: "字段使用说明",
	pluginSettings: "{name} 策略配置",
	fromPlugin: "能力提供方：{name}",
	languageConfirm: {
		title: "新口径就这么定了？",
		content: "请在 {seconds} 秒内拍板，否则自动切回原语言。",
		keep: "就按这版",
		revert: "用回上版"
	}
};
const quickDiffUI = {
	quickDiff: "增量复盘",
	diff: "对增量",
	noChanges: "对照基线逐字复盘后，暂未识别到业务增量。辛苦再提炼一下，这一版的核心价值具体体现在哪里？",
	loading: "正在拆解增量贡献…",
	differences: "版本复盘 · 增量归因",
	failed: "增量归因暂时没跑通",
	originalComparePage: "回站点看原始对比",
	originalContent: "存量基线",
	yourContent: "本轮交付物",
	revision: "基线版本 #{id}",
	quickEdit: "接手迭代",
	previous: "← 回溯上一版",
	next: "跟进下一版 →",
	oldest: "追溯冷启动",
	newest: "回到最新版",
	bytes_other: "{count} 字节",
	userLinks: {
		talk: "找本人对齐",
		contribs: "历史产出",
		block: "封禁入口"
	},
	userHidden: "（负责人信息已隐藏）",
	commentHidden: "（交付摘要不可见）",
	historyMissing: "至少得有两版，才能聊增量。请选定两个版本。",
	layout: {
		preferences: "沿用站点偏好",
		label: "复盘视角",
		table: "横向对标",
		inline: "纵向拆解",
		unavailable: "单栏方案没跑通，已切回双栏对标。"
	},
	prefs: {
		title: "增量复盘机制",
		keyshortcut: "在共创与复盘之间一键切换，再按一次回到编辑"
	}
};
const quickEditUI = {
	unresolvedDiffRevision: "右侧版本的上下文没拉齐，暂时接不住这次迭代。",
	quickEdit: "敏捷迭代",
	notEditable: "当前暂无内容交付权限",
	title: {
		edit: "内容中台 · 敏捷迭代工作台",
		create: "从 0 到 1 孵化内容资产",
		newSection: "新增业务板块，打开第二增长曲线"
	},
	notice: {
		notExist: "该赛道暂无存量内容。你将作为首任 Owner 跑通从 0 到 1 的冷启动。",
		oldRevision: "当前对标的是<em>历史版本</em>。请先消化后续增量，再推进全量交付，避免把其他同学的产出优化掉。",
		noRight: "当前账号的权限可能还没打通。建议先找站点侧同学对齐资源，再承诺交付。"
	},
	sectionTitlePlaceholder: "一句话讲清楚，这个板块到底在解决什么问题",
	reloadAfterSave: "落地后刷新一版，拉齐线上口径（多窗口并行时暂缓）",
	confirmClose: {
		title: "这个方向还要继续投入吗？",
		content: "咱们前面已经投入了不少带宽，但到目前为止，线上可见的增量还是零。现在叫停，未提交的草稿会被清空。你看是及时止损，还是再往前拱一拱？",
		giveUp: "及时止损，丢弃草稿",
		"continue": "再打磨一版"
	},
	saved: {
		title: "交付闭环，这波辛苦了！",
		content: "本次迭代已落地。回头把这套打法沉淀一下，看看能不能横向复制到其他词条。",
		notReloaded: "本次交付已落地。考虑到其他窗口还有并行专项，先不做全局刷新。"
	},
	error: {
		title: "交付结果暂未回流。先去页面历史盘一下，避免重复建设。"
	},
	prefs: {
		floatingWindow: "开启多窗口并行作业",
		floatingWindowOn: "支持拖动和多开。小屏同学请量力评估可用工位。",
		floatingWindowOff: "一次聚焦一个专项，遮罩隔离外围干扰。",
		outSideClose: "允许点击遮罩退出当前工作台",
		editFont: "共创区字体",
		editFontOptions: {
			preferences: "沿用本站偏好",
			monospace: "等宽排布",
			"sans-serif": "无衬线",
			serif: "衬线"
		},
		title: "敏捷迭代工作台",
		editFontHelp: "可选现成方案，也可自定义 CSS font-family 字体栈。",
		keyshortcutSave: "一键推动交付",
		keyshortcutSaveMinor: "一键提交颗粒度微调"
	},
	loading: "正在摸排存量、拉齐现状…",
	revision: "历史基线 {id}",
	sectionTitle: "本次专项议题",
	leaveWarning: "当前产出还没落地，现在离场可能导致前期投入全部沉没。",
	conflict: {
		title: "撞需求了，先拉个会对齐一下",
		content: "你在改的同时，别的同学已经上线了一版。最新基线已拉取，你的方案也还在。请先看差异，把双方的增量揉到一起再交付。直接全量覆盖，容易把协同做成内耗。",
		reopenSection: "组织架构有调整，章节编号可能已变。请先复制草稿，再从最新页面重新认领对应板块。"
	},
	tab: {
		edit: "共创"
	},
	reauth: {
		title: "交付 {target} 前，先拉通身份认证",
		content: "站点侧要求重新核验交付人。请保留当前窗口，你的阶段性产出还在这里。",
		step1: "去新窗口完成身份复核",
		step2: "回到本工作台，认证通过后自动续推交付",
		open: "打通认证链路",
		reopen: "重启认证流程",
		verified: "我这边已闭环，请验收",
		waiting: "等站点侧同步进展…",
		notYet: "你这边反馈已完成，站点侧还没给到正向回执。请完成认证后再碰一下。",
		blocked: "认证窗口没拉起来，可能被浏览器侧卡住了。",
		openLink: "走直连通道",
		"continue": "身份已拉齐，继续推进交付。",
		done: "认证环节已闭环，可以回主会场了。",
		close: "关闭分会场"
	}
};
const quickMoveUI = {
	quickMove: "组织架构调整 · 页面迁移",
	from: "原业务线（原标题）",
	to: "新归属（新标题）",
	swap: "对调业务归属",
	movetalk: "讨论页随组织关系一起划转",
	movesubpages: "下属页面整建制划转（最多 100 个）",
	noredirect: "原址不留重定向，存量链接自行消化",
	submit: "落实迁移",
	error: "迁移结果有待核实，先查移动日志",
	success: "主页面已由「{from}」划转至「{to}」。请跟进讨论页、子页面及原址的交接情况。"
};
const quickPreviewUI = {
	preview: "看效果",
	title: {
		loading: "正在还原线上消费场景…",
		loaded: "「{title}」交付前效果走查",
		failed: "效果走查卡在渲染环节"
	},
	failed: "站点侧暂未给到可供走查的页面。",
	categories: "预计覆盖的垂类赛道",
	prefs: {
		title: "上线前走查",
		keyshortcut: "一键走查交付效果，再按一次回到共创",
		linkBehavior: {
			label: "预览内的跳转策略",
			block: "普通点击不外跳",
			newTab: "另开标签页承接"
		}
	}
};
const quickRedirectUI = {
	quickRedirect: "流量承接 · 快速重定向",
	from: "流量入口（来源页）",
	to: "承接阵地（目标页）",
	swap: "反转导流链路",
	overwrite: "允许用重定向覆盖来源页已有正文",
	submit: "落地重定向",
	error: "导流链路未确认，请核对来源页",
	success: "重定向已落地，后续流量由目标页承接。",
	conflict: {
		title: "存量业务还在跑，要直接切流吗？",
		content: "「{from}」已有内容。全量切流会用重定向替换现有正文。建议先盘一下存量资产，再决定要不要一刀切。",
		file: "这里是文件描述页。调整描述页的流量入口，未必能让现有文件引用切到新资源。",
		overwrite: "覆盖正文，全量切流",
		edit: "先看存量，进编辑器"
	}
};
const quickUploadUI = {
	quickUpload: "素材资产入库",
	addFiles: "本地选材",
	remote: {
		add: "引入外部资源",
		address: "文件直链",
		queue: "纳入排期",
		source: "上游来源：{host}",
		invalid: "请给到 HTTP 或 HTTPS 文件直链，地址中不得携带登录凭据。",
		invalidName: "请补齐文件名，扩展名须在站点准入范围内。"
	},
	dropHint: "把素材拖进来，或点此提报",
	selectAll: "全量圈选",
	selectNone: "释放选区",
	selection: "已圈选 {selected} / {count} 项",
	noSelection: "先圈选，再统一口径。Ctrl/⌘ 加选，Shift 连选。",
	editing: "正在为 {count} 个文件拉齐口径",
	multipleValues: "口径不一",
	remove: "移出排期",
	unknownType: "类型待定",
	openFileUrl: "查看原件",
	openFilePage: "查看素材档案",
	targetFilename: "落库文件名",
	renamePattern: "批量拉齐命名规范",
	renamePatternHelp: "命名模板：\\{name} 原名、\\{n} 排序、\\{ext} 扩展名",
	apply: "应用规范",
	description: "素材说明",
	descriptionPlaceholder: "交代清楚来源、授权和业务场景，方便下游复用。",
	licensing: "授权协议",
	noLicense: "暂未选定",
	summary: "本批次统一交付摘要",
	duplicateName: "同批次有重名资产，请错开命名。",
	status: {
		queued: "待入库",
		uploading: "上传中",
		success: "已上传",
		warning: "风险待确认",
		error: "上传受阻",
		paused: "已暂缓",
		pending: "站点处理中"
	},
	warning: {
		title: "站点侧给出了上传风险提示",
		duplicate: "检测到重复建设，已有同款资产：{files}",
		exists: "已有同名资产。继续上传可能覆盖原文件版本。",
		other: "风险项 {code}：{value}",
		uploadAnyway: "忽略警告，仍要上传",
		uploadRenamed: "改名后重新上传"
	},
	error: {
		tooLarge: "单文件体量超出预算，上限 {limit}。",
		network: "传输链路异常，请先核对文件页。",
		unknown: "上传结果待核实，暂未定位卡点。"
	},
	button: {
		upload: "上传入库",
		upload_other: "上传 {count} 项",
		pause: "当前项完成后暂停",
		pausing: "暂停指令已下发…",
		clear: "清空队列及摘要"
	},
	pausedByUser: "已按你的要求暂停交付",
	loadFailed: "上传前置条件尚未就绪",
	rejected: {
		title: "文件类型未通过准入",
		content_other: "已跳过 {count} 项，本站仅接收 {accept}。"
	},
	inProgress: {
		title: "上传链路还在跑",
		content: "请先暂停，或等本轮交付完成。"
	},
	nothingToUpload: {
		title: "当前没有可交付的资产",
		content: "先补充素材，或消化重名及警告项。"
	},
	confirmBulk: {
		title: "批量交付前的最后一次对齐",
		content: "本轮计划上传 {count} 个文件，确认全量推进吗？"
	},
	report: {
		completed: "本轮入库收官",
		completedWithIssues: "本轮交付有遗留问题",
		paused: "上传已按下暂停键",
		uploaded: "成功入库 {count} 项",
		pending: "待站点处理 {count} 项",
		warnings: "待确认风险 {count} 项",
		errors: "失败 {count} 项",
		pausedCount: "暂停 {count} 项"
	},
	view: {
		upload: "入库排期",
		recent: "我的近期产出"
	},
	recent: {
		hint: "圈选一项历史产出，即可复制引用或接入草稿。",
		empty: "暂未查到你的上传记录，这块还有增长空间。",
		loadMore: "回溯更多产出",
		failed: "近期产出拉取失败",
		refresh: "刷新台账"
	},
	links: {
		insert: "在光标处复用",
		copy: "复制口径",
		filename: "仅文件名",
		copied: "已复制到剪贴板",
		copyFailed: "复制链路异常",
		inserted: "素材已接入编辑框",
		editorClosed: {
			title: "原工作台已关闭",
			content: "当初发起上传的编辑窗口已关闭。请复制引用，回到目标页重新接入。"
		}
	},
	presetHint: "请选择要以 {filename} 为名交付的文件"
};
const quickUsageUI = {
	templates: "当前线上版本复用的模板能力",
	images: "当前线上版本消耗的素材资产",
	backlinks: "通过链接或嵌入承接本页内容的下游页面",
	loadMore: "扩大摸排范围",
	empty: "暂未盘点出可复用资产",
	tab: {
		templates: "中台",
		images: "素材",
		backlinks: "上下游"
	},
	missing: "资产缺口",
	openFilePage: "查看素材详情页",
	copyLink: "复制文件引用",
	upload: "上传素材",
	overwrite: "上传新版本覆盖原文件",
	copied: "引用已复制",
	copyFailed: "引用复制受阻",
	insert: "在光标处复用",
	copyLabel: "输出格式",
	filename: "素材文件名",
	inserted: "已接入当前草稿",
	info: {
		size: "文件体量",
		dimensions: "画面规格",
		type: "资产类型"
	},
	enlarge: "放大走查",
	redirect: "流量转接",
	transclusion: "内容嵌入",
	backlinksMore: "首屏盘点 {count} 项，完整名单请移步「链入页面」",
	backlinksSpecial: "查看全部链入关系"
};
const toolbox = {
	prefs: {
		alwaysShow: "默认展开一站式作业入口",
		title: "效率工具箱"
	}
};
const theme = {
	title: "视觉体验",
	label: "主题策略",
	auto: "对齐系统",
	light: "日间浅色",
	dark: "夜间深色",
	site: "沿用站点皮肤"
};
const quickEdit = {
	prefs: {
		title: "敏捷迭代默认策略",
		minor: "默认按颗粒度微调交付",
		summary: "默认价值主张（编辑摘要）",
		summaryHelp: "可复用字段：\\{page.title}、\\{section.heading}、\\{section.autocomment}、\\{revision.id}、\\{revision.permalink}、\\{user.name}。可选模块收进 \\{#section}…\\{/section}。原样输出花括号请写 \\\\{，如 \\\\{\\\\{stub}}。",
		summaryOldRevision: "基于历史版本迭代时的预填摘要"
	},
	error: {
		revisionUnavailable: "指定历史版本未能拉取。",
		special: "特殊页面不走常规编辑流程。",
		noTarget: "请明确交付对象，页面标题、页面 ID 或修订号三选一。"
	}
};
const quickMove = {
	prefs: {
		title: "组织调整默认策略",
		reason: "预填迁移事由",
		movetalk: "默认同步划转讨论页",
		movesubpages: "默认携带下属页面"
	},
	error: {
		required: "请补齐迁出与迁入两端的标题。",
		same: "调整前后归属完全一致，本轮迁移缺乏实际位移。"
	}
};
const quickRedirect = {
	prefs: {
		title: "流量承接默认策略",
		reason: "预填导流事由"
	},
	error: {
		required: "请补齐流量入口与承接目标。",
		same: "自己给自己导流，只能形成死循环。请换个目标页。"
	}
};
const quickUpload = {
	prefs: {
		title: "素材入库默认策略",
		summary: "默认交付摘要",
		defaultDescription: "新增资产说明模板"
	},
	error: {
		noRepo: "站点侧暂无可承接上传的文件仓库。",
		noSource: "请给到文件、网址或文件键，空手没法入库。"
	}
};
const std = {
	ok: "敲定",
	yes: "是",
	no: "否",
	submit: "落地",
	save: "保存落地",
	enable: "启用",
	disable: "停用",
	cancel: "暂缓",
	close: "关闭",
	refresh: "刷新进展",
	add: "新增",
	remove: "移除",
	install: "安装接入",
	summary: "一句话讲清楚，这次迭代给用户带来了什么增量？",
	reason: "业务背景与决策依据",
	watchlist: "后续跟进",
	minorEdit: "颗粒度微调，不上升到战略层面（小编辑）",
	success: "已闭环",
	warning: "风险预警",
	attention: "请重点关注",
	important: "高优事项",
	failed: "未达成",
	error: "异常",
	info: "同步一下",
	watchlistAction: {
		preferences: "按账号既定偏好执行监视策略",
		nochange: "监视关系原封不动，谁在跟还由谁跟",
		watch: "将本页纳入个人监视列表，持续感知业务动态",
		unwatch: "从个人监视列表移出，本人不再参与日常跟进"
	},
	watchlistActionShort: {
		preferences: "按惯例",
		nochange: "维持现状",
		watch: "重点跟进",
		unwatch: "退出专项"
	},
	confirm: "确认推进",
	retry: "再跑一次",
	loading: "拉取中…",
	language: {
		title: "沟通口径",
		label: "界面语言",
		help: "选择现成口径，或点「自定义」填入语言代码，如 zh-x-alibaba。",
		user: "对齐我的 Wiki 界面语言",
		site: "对齐本站内容语言"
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

const language = "zh-x-alibaba";
const index = {
  name: language,
  inject: ["i18n", "preferences"],
  apply(ctx) {
    void ctx.i18n.define(`$${language}`, messages);
    ctx.preferences.setDefaults("i18n", { language });
  }
};

export { index as default };
