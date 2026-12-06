"use strict";

browser.action.onClicked.addListener(async (tab) => {
	const notify = async (message) => {
		await browser.notifications.create({
			type: "basic",
			iconUrl: "/icon.svg",
			title: "Copy Page Source",
			message
		});
	};

	if (!tab || typeof tab.id !== "number") {
		await notify("Failed: no active tab.");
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
		await notify(`Failed to copy page source: ${message}`);
	}
});
