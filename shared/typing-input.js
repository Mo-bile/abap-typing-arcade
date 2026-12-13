export default class TypingInput {
    constructor(canvas, mode) {
        this.panel = document.createElement("div");
        this.panel.className = `typing-panel typing-panel--${mode}`;
        this.panel.innerHTML = `
            <input type="text" aria-label="ABAP 코드 입력" autocomplete="off"
                autocapitalize="off" spellcheck="false" enterkeyhint="done">
            <p class="typing-hint" role="status" aria-atomic="true"></p>`;
        canvas.after(this.panel);
        this.input = this.panel.querySelector("input");
        this.status = this.panel.querySelector(".typing-hint");
        this.capsLock = false;
        this.composing = false;
        this.value = "";

        this.input.addEventListener("compositionstart", () => {
            this.composing = true;
        });
        this.input.addEventListener("compositionend", () => {
            this.composing = false;
            if (this.input.value === this.value) this.onPreview?.(this.value);
            else this.applyInput();
        });
        this.input.addEventListener("input", (event) => {
            if (this.composing || event.isComposing) {
                this.onPreview?.(this.input.value);
                return;
            }
            this.applyInput();
        });

        this.input.addEventListener("keydown", (event) => {
            this.onKey?.();
            this.updateCapsLock(event);
            if (event.key === "Enter" && !this.composing && !event.isComposing && event.keyCode !== 229) {
                event.preventDefault();
                if (!event.repeat) this.onSubmit?.();
            }
        });
        this.input.addEventListener("keyup", (event) => this.updateCapsLock(event));
        this.input.addEventListener("paste", (event) => event.preventDefault());
        this.input.addEventListener("drop", (event) => event.preventDefault());
        this.canvas = canvas;
        this.focusInput = () => this.focus();
        canvas.addEventListener("click", this.focusInput);
    }

    setActive(active) {
        this.panel.hidden = !active;
        this.input.disabled = !active;
        if (active) this.focus();
    }

    focus() {
        if (!this.input.disabled) this.input.focus({ preventScroll: true });
    }

    dispose() {
        this.canvas.removeEventListener("click", this.focusInput);
        this.panel.remove();
    }

    setValue(value) {
        this.value = value;
        this.input.value = value;
    }

    applyInput() {
        if (this.input.disabled || this.value === this.input.value) return;
        this.value = this.input.value;
        this.onInput?.(this.value);
    }

    updateCapsLock(event) {
        const capsLock = event.getModifierState("CapsLock");
        if (capsLock === this.capsLock) return;
        this.capsLock = capsLock;
        this.onModifierChange?.();
    }

    showHint({ text, tone = "ready" }) {
        if (this.status.textContent !== text) this.status.textContent = text;
        if (this.status.dataset.tone !== tone) this.status.dataset.tone = tone;
    }
}
