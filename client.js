window.__ModuleLoader__.load({ id: "dsh-workspace-enlarge", factory: (require) => {
	var module = { exports: {} };
	var exports = module.exports;
	"use strict";

	var name = "dsh-workspace-enlarge";
	var inject = ["slots", "locale"];

	var STORAGE_KEY = "dsh-workspace-enlarge:on";
	var STYLE_ID = "dsh-workspace-enlarge-style";
	var ROOT_ATTR = "dcu-workspace-enlarge";
	/* 一次性迁移：清掉此前被自动展开、记住的工作区对话展开状态，默认只显示文件夹行。 */
	var COLLAPSE_MIGRATION_KEY = "dsh-workspace-enlarge:collapse-folders-migrated-v1";
	var WORKSPACE_VIEW_KEY = "dsh.workspace.view.v5";

	/*
	 * 放大态下可隐藏的侧栏区块。默认全部隐藏（true）；用户可在插件设置页里逐项关掉。
	 * 每项对应一个 data 属性 data-dcu-hide-<key>="true"，CSS 依此隐藏；设置变更即时生效。
	 */
	var HIDE_ITEMS = [
		{ key: "nav", label: "顶部导航（插件 / 市场 / 技能 / 定时任务 / 专家 / 终端 …）" },
		{ key: "newSession", label: "新会话按钮（Ctrl+Alt+N）" },
		{ key: "logo", label: "顶部 DeepSeek 标志行" },
		{ key: "foot", label: "底部栏（回到当前对话 / 更多）" },
		{ key: "composerTools", label: "输入框工具行（权限 / 专家 / PUA）" },
		{ key: "composerTrailing", label: "输入框模型 / 发送行" },
		{ key: "composerDock", label: "输入框底部状态行" }
	];
	var HIDE_STORAGE_KEY = "dsh-workspace-enlarge:hide";
	var HIDE_ATTR_PREFIX = "data-dcu-hide-";

	var ENLARGE_SVG =
		'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" ' +
		'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
		'<path d="M12 12V4"/><path d="M8 8l4-4 4 4"/><path d="M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"/></svg>';

	/* 读取隐藏项配置：缺省全部隐藏。 */
	function readHideConfig() {
		var cfg = {};
		for (var i = 0; i < HIDE_ITEMS.length; i++) cfg[HIDE_ITEMS[i].key] = true;
		try {
			var raw = localStorage.getItem(HIDE_STORAGE_KEY);
			if (raw !== null) {
				var parsed = JSON.parse(raw);
				if (parsed && typeof parsed === "object") {
					for (var k in cfg) {
						if (Object.prototype.hasOwnProperty.call(parsed, k)) cfg[k] = parsed[k] !== false;
					}
				}
			}
		} catch (_) {}
		return cfg;
	}
	function writeHideConfig(cfg) {
		try { localStorage.setItem(HIDE_STORAGE_KEY, JSON.stringify(cfg)); } catch (_) {}
	}

	/* 依配置把 data-dcu-hide-* 属性写到 <html> 上；CSS 用这些属性决定隐藏哪块。 */
	function applyHideConfig(cfg) {
		var root = document.documentElement;
		for (var i = 0; i < HIDE_ITEMS.length; i++) {
			var key = HIDE_ITEMS[i].key;
			root.setAttribute(HIDE_ATTR_PREFIX + key, cfg[key] ? "true" : "false");
		}
	}

	var CSS_TEXT = [
		/* 放大态：按配置逐项隐藏侧栏区块（默认全隐）。 */
		'html[dcu-workspace-enlarge="true"][data-dcu-hide-nav="true"] .dcu-sidebar-nav-root{display:none !important}',
		'html[dcu-workspace-enlarge="true"][data-dcu-hide-newSession="true"] [class*="newSessionRow"]{display:none !important}',
		'html[dcu-workspace-enlarge="true"][data-dcu-hide-logo="true"] [class*="logoRow"]{display:none !important}',
		'html[dcu-workspace-enlarge="true"][data-dcu-hide-foot="true"] [class*="_footArea"]{display:none !important}',
		/* 输入框压成单行：按配置隐藏工具行 / 模型发送行 / 底部状态行。 */
		'html[dcu-workspace-enlarge="true"][data-dcu-hide-composerTools="true"] [data-composer-card] [class*="_tools"]{display:none !important}',
		'html[dcu-workspace-enlarge="true"][data-dcu-hide-composerTrailing="true"] [data-composer-card] [class*="_trailing"]{display:none !important}',
		'html[dcu-workspace-enlarge="true"][data-dcu-hide-composerDock="true"] [data-dsh-glass-inputbar] > [class*="_dock"]{display:none !important}',
		'html[dcu-workspace-enlarge="true"] [data-composer-card]{padding-bottom:0 !important}',
		/* 工作区头部原本 max-width:60px 只容得下两个图标；放开上限，容纳我们的第 3 个按钮。 */
		'.dsh-wse-actions{max-width:none !important;width:auto !important;overflow:visible !important}',
		/* 按钮按下态。 */
		'[data-dcu-wse-action="toggle"][aria-pressed="true"]{background:rgba(128,128,128,0.18) !important}',
		'[data-dcu-wse-action="toggle"][aria-pressed="true"] svg{color:#0d99ff !important}',
		'/* 分组(工作区) vs 对话(会话)：对话更小更淡，分组更大更亮 */',
		'[class*="_sessionRow"]{font-size:12px !important}',
		'[class*="_sessionRow"] [class*="_slot"]{font-size:12px !important;color:var(--dsw-alias-label-secondary,rgba(255,255,255,0.6)) !important}',
		'[class*="_projectRow"] [class*="_slot"]{font-size:13px !important;font-weight:600 !important;color:var(--dsw-alias-label-primary,#ffffff) !important}',
		'/* 工作区区域不被长会话列表挤走，会话列表自身滚动，放大按钮始终可见 */',
		'[class*="hHd-Xa_scrollArea"] > [class*="regionArea"]{flex-shrink:0 !important;max-height:100% !important}',
		'[class*="hHd-Xa_scrollArea"] > [class*="panelList"]{flex:1 1 auto !important;min-height:0 !important;overflow-y:auto !important}',
		'[class*="sectionHeader"]{position:sticky !important;top:0 !important;z-index:6 !important;background:var(--dsw-alias-bg-layer-1,#1b1d23) !important}',
		'[class*="bhn1Oq_root"],[class*="bhn1Oq_treeBody"],[class*="bhn1Oq_listArea"]{width:100% !important;max-width:100% !important;box-sizing:border-box !important;min-width:0 !important}',
		'[class*="bhn1Oq_sectionHeader"]{width:100% !important;max-width:100% !important;box-sizing:border-box !important}',
		'[class*="bhn1Oq_headerActions"]{flex:0 0 auto !important;margin-left:auto !important;max-width:none !important;overflow:visible !important}',
		/* 分组标签做成圆角带边框的区块，和工作区文件夹区分 */
		'.dcu-ws-section:not(.dcu-ws-section-editing){border:1px solid rgba(127,127,127,0.32) !important;border-radius:8px !important;background:rgba(127,127,127,0.06) !important;padding:0 8px !important;margin:8px 0 2px !important;box-sizing:border-box !important}',
		/* 设置页样式 */
		'.dcu-wse-settings{display:flex;flex-direction:column;gap:12px;padding:4px 0}',
		'.dcu-wse-settings-title{font-size:14px;font-weight:600;margin:0}',
		'.dcu-wse-settings-desc{font-size:12px;opacity:.7;margin:0 0 4px}',
		'.dcu-wse-settings-row{display:flex;align-items:center;gap:10px;font-size:13px;cursor:pointer;padding:6px 0}',
		'.dcu-wse-settings-row input{width:16px;height:16px;cursor:pointer}'
	].join("\n");

	function readState() {
		try { return localStorage.getItem(STORAGE_KEY) === "1"; } catch (_) { return false; }
	}
	function writeState(on) {
		try { localStorage.setItem(STORAGE_KEY, on ? "1" : "0"); } catch (_) {}
	}
	function applyState(on) {
		document.documentElement.setAttribute(ROOT_ATTR, on ? "true" : "false");
		document.querySelectorAll('[data-dcu-wse-action="toggle"]').forEach(function (b) {
			b.setAttribute("aria-pressed", on ? "true" : "false");
		});
	}
	function toggle() {
		var next = !readState();
		writeState(next);
		applyState(next);
	}

	function injectStyle() {
		if (document.getElementById(STYLE_ID)) return;
		var style = document.createElement("style");
		style.id = STYLE_ID;
		style.textContent = CSS_TEXT;
		(document.head || document.documentElement).appendChild(style);
	}

	/**
	* 宿主「添加工作区」(Ctrl+Alt+O) 按钮带有稳定的 aria-keyshortcuts，用它定位而不是
	* 依赖会随构建变化的哈希类名。克隆该按钮以获得完全一致的外观，插到它右边。
	*/
	function ensureButton() {
		var hostAdd = null;
		var candidates = document.querySelectorAll('button[aria-keyshortcuts="Control+Alt+O"]');
		for (var i = 0; i < candidates.length; i++) {
			if (!candidates[i].hasAttribute("data-dcu-wse-action")) { hostAdd = candidates[i]; break; }
		}
		if (hostAdd === null) return;
		var parent = hostAdd.parentElement;
		if (parent === null) return;
		parent.classList.add("dsh-wse-actions");

		if (parent.querySelector('[data-dcu-wse-action="toggle"]') !== null) {
			applyState(readState());
			return;
		}

		var button = hostAdd.cloneNode(true);
		button.removeAttribute("aria-keyshortcuts");
		button.removeAttribute("data-context-menu-trigger");
		button.removeAttribute("aria-haspopup");
		button.removeAttribute("aria-expanded");
		button.setAttribute("type", "button");
		button.setAttribute("data-dcu-wse-action", "toggle");
		button.setAttribute("aria-label", "放大工作区列表");
		button.setAttribute("title", "放大工作区列表");
		button.innerHTML = ENLARGE_SVG;
		button.addEventListener("click", function (event) {
			event.preventDefault();
			event.stopPropagation();
			toggle();
		});
		parent.insertBefore(button, hostAdd.nextSibling);
		applyState(readState());
	}

	/**
	* 清空侧栏工作区的对话展开记录，并刷新一次让视图存储重新加载；已完成过则返回 false。
	*/
	function migrateCollapsedFolders() {
		try {
			if (localStorage.getItem(COLLAPSE_MIGRATION_KEY) === "1") return false;
			var raw = localStorage.getItem(WORKSPACE_VIEW_KEY);
			if (raw !== null) {
				var view = JSON.parse(raw);
				if (view && typeof view === "object") {
					view.groupExpansion = {};
					localStorage.setItem(WORKSPACE_VIEW_KEY, JSON.stringify(view));
				}
			}
			localStorage.setItem(COLLAPSE_MIGRATION_KEY, "1");
		} catch (_) {
			return false;
		}
		try { window.location.reload(); } catch (_) {}
		return true;
	}
	/** 是否属于应隐藏在侧栏工作区里的定时任务会话。 */
	function shouldHideWorkspaceSession(row) {
		var key = row.getAttribute("data-row-key") || "";
		if (key.indexOf("session:dsh-automation-session-") === 0) return true;
		if (row.querySelector('[data-session-schedule-mark]') !== null) return true;
		var titleEl = row.querySelector('[class*="title"]');
		var title = titleEl !== null ? (titleEl.textContent || "") : "";
		return / · \d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(title);
	}

	/** 隐藏侧栏工作区树里的定时任务会话；定时页签不受影响。 */
	function hideWorkspaceAutomationSessions() {
		var root = document.querySelector(".dsh-st-official-tree");
		if (root === null) return;
		var rows = root.querySelectorAll('[data-row-key^="session:"]');
		for (var i = 0; i < rows.length; i += 1) {
			rows[i].style.display = shouldHideWorkspaceSession(rows[i]) ? "none" : "";
		}
	}
	/** 已处理过的分组：自动展开一次后，用户手动收起时不再强行展开。 */
	var revealedOverflowGroups = new Set();
	var expandedAutomationGroups = new Set();

	/**
	* 官方树把「展开其余 N 个会话」按全部会话计数，包含被本插件隐藏的定时任务会话，
	* 数字会虚高。逐次点击直到该按钮变为「收起」，让所有普通对话都可见、计数归零。
	*/
	function revealAllNormalSessions() {
		var root = document.querySelector(".dsh-st-official-tree");
		if (root === null) return;
		var buttons = root.querySelectorAll('[data-row-key^="overflow:"]');
		for (var i = 0; i < buttons.length; i += 1) {
			var key = buttons[i].getAttribute("data-row-key") || "";
			var expanded = buttons[i].getAttribute("aria-expanded") === "true";
			if (expanded) {
				revealedOverflowGroups.add(key);
				continue;
			}
			if (revealedOverflowGroups.has(key)) continue;
			try { buttons[i].click(); } catch (error) { /* ignore */ }
		}
	}

	/** 定时 → 记录：默认展开每个任务分组，显示全部运行记录。 */
	function expandAllAutomationTaskGroups() {
		var rows = document.querySelectorAll('[data-row-key^="workspace:dsh-automation-task:"]');
		for (var i = 0; i < rows.length; i += 1) {
			var key = rows[i].getAttribute("data-row-key") || "";
			var expanded = rows[i].getAttribute("aria-expanded") === "true";
			if (expanded) {
				expandedAutomationGroups.add(key);
				continue;
			}
			if (expandedAutomationGroups.has(key)) continue;
			try { rows[i].click(); } catch (error) { /* ignore */ }
		}
	}

	function setup() {
		if (migrateCollapsedFolders()) return;
		injectStyle();
		applyState(readState());
		applyHideConfig(readHideConfig());

		var scheduled = false;
		function ensure() {
			scheduled = false;
			try { ensureButton(); } catch (error) { console.error("[dsh-workspace-enlarge] ensure failed:", error); }
			try { hideWorkspaceAutomationSessions(); } catch (error) { /* ignore */ }
			try { revealAllNormalSessions(); } catch (error) { /* ignore */ }
			try { expandAllAutomationTaskGroups(); } catch (error) { /* ignore */ }
		}
		ensure();
		/* 每次打开页面都把仍展开的工作区文件夹收起，默认只显示文件夹行；用户本次点过则跳过。 */
		var lastUserToggleAt = 0;
		document.addEventListener("pointerdown", function (event) {
			var target = event.target;
			if (target && target.closest && target.closest('[data-row-key^="workspace:"]')) lastUserToggleAt = Date.now();
		}, true);
		function collapseExpandedWorkspaces() {
			if (Date.now() - lastUserToggleAt < 1500) return;
			var rows = document.querySelectorAll('[data-row-key^="workspace:"]');
			for (var i = 0; i < rows.length; i += 1) {
				var key = rows[i].getAttribute("data-row-key") || "";
				/* 定时记录的任务分组保持展开，全部运行记录可见。 */
				if (key.indexOf("workspace:dsh-automation-task:") === 0) continue;
				if (rows[i].getAttribute("aria-expanded") === "true") {
					try { rows[i].click(); } catch (error) { /* ignore */ }
				}
			}
		}
		window.setTimeout(collapseExpandedWorkspaces, 700);
		window.setTimeout(collapseExpandedWorkspaces, 1800);

		var observer = new MutationObserver(function () {
			if (scheduled) return;
			scheduled = true;
			window.requestAnimationFrame(ensure);
		});
		observer.observe(document.body, { childList: true, subtree: true });

		return function dispose() {
			observer.disconnect();
		};
	}

	/* ---- 设置页：放大态下隐藏哪些区块 ---- */
	var NS = "dsh-workspace-enlarge";
	var UI_zh = {
		nav: "放大工作区",
		title: "放大工作区列表时隐藏的区块",
		desc: "勾选后，点击「放大工作区列表」时这些区块会被隐藏，把空间让给工作区树。取消勾选则保持显示。改动即时生效。"
	};
	var UI_en = {
		nav: "Enlarge workspace",
		title: "Blocks hidden when the workspace list is enlarged",
		desc: "Checked blocks are hidden while the workspace list is enlarged. Uncheck to keep them visible. Changes apply immediately."
	};

	function registerSettings(ctx) {
		if (typeof ctx.slots === "undefined" || typeof ctx.slots.inject !== "function") return;
		var React = null;
		try { React = require("react"); } catch (_) { React = null; }
		if (!React || !React.createElement) return;
		var t = function (key) { return (UI_zh[key] || key); };
		if (ctx.locale && typeof ctx.locale.register === "function") {
			try {
				ctx.effect(function () { return ctx.locale.register(NS, { zh: UI_zh, en: UI_en }); }, "dsh-workspace-enlarge: settings dictionaries");
				t = ctx.locale.bind(NS);
			} catch (_) {}
		}
		function SettingsView() {
			var state = React.useState(readHideConfig());
			var cfg = state[0], setCfg = state[1];
			function onToggle(key, checked) {
				var next = {};
				for (var k in cfg) next[k] = cfg[k];
				next[key] = checked;
				writeHideConfig(next);
				applyHideConfig(next);
				setCfg(next);
			}
			var children = [];
			children.push(React.createElement("h3", { key: "t", className: "dcu-wse-settings-title" }, t("title")));
			children.push(React.createElement("p", { key: "d", className: "dcu-wse-settings-desc" }, t("desc")));
			for (var i = 0; i < HIDE_ITEMS.length; i++) {
				var item = HIDE_ITEMS[i];
				(function (it) {
					children.push(React.createElement("label", { key: it.key, className: "dcu-wse-settings-row" },
						React.createElement("input", {
							type: "checkbox",
							checked: cfg[it.key] !== false,
							onChange: function (e) { onToggle(it.key, e.target.checked); }
						}),
						React.createElement("span", null, it.label)
					));
				})(item);
			}
			return React.createElement("div", { className: "dcu-wse-settings" }, children);
		}
		ctx.slots.inject("settings.section", function () {
			return ctx.slots.register({
				name: "settings.section",
				id: "dsh-workspace-enlarge",
				order: 46,
				label: function () { return t("nav"); },
				locale: NS,
				inject: function () { return { t: t }; }
			}, function () {
				return React.createElement(SettingsView, null);
			});
		});
	}

	function apply(ctx) {
		try {
			if (ctx) { try { registerSettings(ctx); } catch (e) { console.error("[dsh-workspace-enlarge] settings failed:", e); } }
			return setup();
		} catch (error) { console.error("[dsh-workspace-enlarge] setup failed:", error); }
	}

	module.exports = { name: name, inject: inject, apply: apply };
	return module.exports;
}
});
