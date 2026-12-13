import problems from "./giveProblem.js";
import { commonPrefixLength, typingHint } from "../../../shared/typing-hint.js";

const codeFont = "bold 18px 'Courier New', monospace";

export default class Problem {
    constructor(typing) {
        this.typing = typing;
        this.index = 0;
        this.errorSound = new Audio("./mp/l.mp3");
        this.startRound();

        this.typing.onInput = (value) => this.checkInput(value);
        this.typing.onPreview = (value) => this.showHint(value);
        this.typing.onSubmit = () => this.submitLine();
        this.typing.onModifierChange = () => this.showHint();
    }

    get target() {
        return this.lines[this.lineIndex] ?? "";
    }

    startRound() {
        if (this.winLose) this.index = (this.index + 1) % problems.length;
        this.lines = problems[this.index];
        this.count = this.lines.reduce((total, line) => total + line.length, 0);
        this.lineIndex = 0;
        this.getScore = 0;
        this.tpsResult = 0;
        this.winLose = false;
        this.resetLine();
    }

    resetLine() {
        this.value = "";
        this.furthestIndex = 0;
        this.typing.setValue("");
        this.showHint();
    }

    checkInput(value) {
        this.showHint(value);
        if (!this.target.startsWith(value)) {
            this.typing.setValue(this.value);
            this.errorSound.currentTime = 0;
            this.errorSound.play().catch(() => {});
            return;
        }

        this.value = value;
        this.getScore += Math.max(0, value.length - this.furthestIndex);
        this.furthestIndex = Math.max(this.furthestIndex, value.length);
    }

    showHint(value = this.value) {
        const index = commonPrefixLength(this.target, value);
        this.inputMismatch = Boolean(value[index]);
        this.typing.showHint(typingHint(this.target[index], value[index], this.typing.capsLock));
    }

    submitLine() {
        if (this.value !== this.target) {
            this.typing.showHint({ text: "현재 줄을 끝까지 입력한 뒤 Enter를 누르세요", tone: "error" });
            return;
        }

        this.lineIndex++;
        if (this.lineIndex === this.lines.length) {
            this.winLose = true;
            this.chapterEnd?.();
        } else {
            this.resetLine();
        }
    }

    tps(minute, second) {
        const elapsed = minute * 60 + second;
        this.tpsResult = elapsed ? Math.round(100 * this.getScore / elapsed) / 100 : 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.font = "30px '굴림체', serif";
        ctx.fillStyle = "#000";
        ctx.fillText("점수 " + this.getScore + "점", 10, 90);
        ctx.fillText("초당 " + this.tpsResult + "타", 10, 130);

        ctx.font = codeFont;
        const x = 260;
        for (let offset = 0; offset <= 2; offset++) {
            ctx.fillText(this.lines[this.lineIndex + offset] ?? "", x, 90 + offset * 90);
        }

        const next = this.target[this.value.length] ?? " ";
        const nextX = x + ctx.measureText(this.value).width + ctx.measureText(next).width / 2;
        ctx.beginPath();
        ctx.moveTo(nextX, 110);
        ctx.lineTo(nextX - 15, 135);
        ctx.lineTo(nextX + 15, 135);
        ctx.closePath();
        ctx.fillStyle = this.inputMismatch ? "#b91c1c" : "green";
        ctx.fill();
        ctx.restore();
    }
}
