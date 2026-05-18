import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { outsideClick } from "./src/index";

function dispatchPointerDown(target: EventTarget): void {
	const event =
		typeof PointerEvent !== "undefined"
			? new PointerEvent("pointerdown", { bubbles: true })
			: new MouseEvent("pointerdown", { bubbles: true });
	target.dispatchEvent(event);
}

describe("outsideClick", () => {
	beforeEach(() => {
		document.body.innerHTML = '<div id="target"><span id="inner"></span></div>';
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("fires callback on outside pointerdown and removes listener", () => {
		const cb = vi.fn();
		outsideClick("target", cb);
		vi.runAllTimers();

		dispatchPointerDown(document.body);
		expect(cb).toHaveBeenCalledTimes(1);

		dispatchPointerDown(document.body);
		expect(cb).toHaveBeenCalledTimes(1);
	});

	it("does NOT fire when clicking inside the element", () => {
		const cb = vi.fn();
		outsideClick("target", cb);
		vi.runAllTimers();

		dispatchPointerDown(document.getElementById("inner")!);
		expect(cb).not.toHaveBeenCalled();
	});

	it("accepts an HTMLElement directly", () => {
		const cb = vi.fn();
		const el = document.getElementById("target")!;
		outsideClick(el, cb);
		vi.runAllTimers();

		dispatchPointerDown(document.body);
		expect(cb).toHaveBeenCalledTimes(1);
	});

	it("returned cleanup function cancels listener before timeout fires", () => {
		const cb = vi.fn();
		const cancel = outsideClick("target", cb, { timeout: 200 });
		cancel();
		vi.advanceTimersByTime(200);

		dispatchPointerDown(document.body);
		expect(cb).not.toHaveBeenCalled();
	});

	it("AbortSignal cancels the listener", () => {
		const cb = vi.fn();
		const controller = new AbortController();
		outsideClick("target", cb, { signal: controller.signal });
		vi.runAllTimers();

		controller.abort();
		dispatchPointerDown(document.body);
		expect(cb).not.toHaveBeenCalled();
	});

	it("returns no-op when document is undefined (SSR simulation)", () => {
		const original = global.document;
		// @ts-expect-error SSR simulation
		delete global.document;
		const cancel = outsideClick("target", vi.fn());
		expect(cancel).toBeTypeOf("function");
		expect(() => cancel()).not.toThrow();
		global.document = original;
	});
});
