type OutsideClickTarget = string | HTMLElement;
type OutsideClickOptions = { timeout?: number; signal?: AbortSignal };

function outsideClick(
	target: OutsideClickTarget,
	onOutsideClick: () => void,
	options: OutsideClickOptions = {}
): () => void {
	if (typeof document === "undefined") return () => {};

	const { timeout = 0, signal } = options;
	let removed = false;

	const resolve = (): HTMLElement | null => (typeof target === "string" ? document.getElementById(target) : target);

	const handler = (event: Event) => {
		const el = resolve();
		if (!el || el.contains(event.target as Node)) return;
		cleanup();
		onOutsideClick();
	};

	const cleanup = () => {
		if (removed) return;
		removed = true;
		document.removeEventListener("pointerdown", handler);
	};

	const timerId = setTimeout(() => {
		if (removed) return;
		document.addEventListener("pointerdown", handler);
		signal?.addEventListener("abort", cleanup, { once: true });
	}, timeout);

	return () => {
		clearTimeout(timerId);
		cleanup();
	};
}

export { outsideClick };
export type { OutsideClickTarget, OutsideClickOptions };
