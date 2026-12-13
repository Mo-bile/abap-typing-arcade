import { commonPrefixLength, typingHint } from "../../shared/typing-hint.js";

export default class CheckText {
    constructor(typing, quizzes, arrangeScore) {
        this.typing = typing;
        this.quizzes = quizzes;
        this.arrangeScore = arrangeScore;
        this.preview = null;

        this.typing.onInput = () => {
            this.preview = null;
            this.updateHint();
        };
        this.typing.onPreview = (value) => {
            this.preview = value;
            this.updateHint();
        };
        this.typing.onSubmit = () => this.checkAnswer();
        this.typing.onModifierChange = () => this.updateHint();
        this.updateHint();
    }

    updateHint() {
        if (!this.typing.composing) this.preview = null;
        const value = this.preview ?? this.typing.value;
        if (!this.quizzes.length) {
            this.typing.showHint({ text: "문제가 내려오면 그대로 입력하고 Enter를 누르세요" });
            return;
        }

        const available = this.quizzes.map(({ text }) => text);
        const matching = available.filter((text) => text.startsWith(value));
        if (matching.includes(value)) {
            this.typing.showHint(typingHint());
            return;
        }
        if (value && new Set(matching.map((text) => text[value.length])).size > 1) {
            this.typing.showHint({ text: "입력이 일치하는 문제가 여러 개 있어요 · 원하는 문제를 계속 입력하세요" });
            return;
        }
        if (matching.length) {
            this.typing.showHint(typingHint(matching[0][value.length], undefined, this.typing.capsLock));
            return;
        }

        let index = -1;
        let hint;
        for (const text of available) {
            const prefixLength = commonPrefixLength(text, value);
            if (prefixLength < index) continue;
            const candidate = typingHint(text[prefixLength], value[prefixLength], this.typing.capsLock);
            if (prefixLength > index ||
                (candidate.tone === "case" && hint.tone !== "case") ||
                (candidate.tone === "language" && hint.tone === "error")) {
                index = prefixLength;
                hint = candidate;
            }
        }

        this.typing.showHint({ ...hint, text: "Backspace로 수정 · " + hint.text });
    }

    checkAnswer() {
        const quiz = this.quizzes.find(({ text }) => text === this.typing.value);
        if (quiz) {
            this.typing.setValue("");
            quiz.delete(quiz);
            this.arrangeScore(quiz.color);
        }
    }
}
