"use strict";

browser.action.onClicked.addListener(async (tab) => {
	const notify = async (message, bSuccess = true) => {
		await browser.notifications.create({
			type: "basic",
			iconUrl: "/icon.svg",
			title: `${bSuccess ? "✅" : "❌"} Copy Page Source`,
			message
		});
	};

	if (!tab || typeof tab.id !== "number") {
		await notify("Failed: no active tab.", false);
		return;
	}

	try {
		const [injectionResult] = await browser.scripting.executeScript({
			target: { tabId: tab.id },
			func: () => document.documentElement?.outerHTML ?? ""
		});

		const pageSource = injectionResult?.result;

		if (typeof pageSource !== "string" || pageSource.length === 0) {
			throw new Error("Page source is empty.");
		}

		await navigator.clipboard.writeText(pageSource);
		await notify("Page source copied to clipboard.");
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		await notify(`Failed to copy page source: ${message}`, false);
	}
});
