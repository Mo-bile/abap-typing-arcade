const latinLetter = /^[A-Za-z]$/;
const hangul = /^\p{Script=Hangul}$/u;
const characterLabels = { " ": "공백", "'": "작은따옴표 (')" };

export function commonPrefixLength(target, value) {
    let index = 0;
    while (index < value.length && target[index] === value[index]) index++;
    return index;
}

export function typingHint(expected, actual, capsLock) {
    if (!expected) {
        return actual
            ? { text: "남는 글자를 지우고 Enter를 누르세요", tone: "error" }
            : { text: "입력 완료 · Enter를 누르세요" };
    }

    const label = characterLabels[expected] ?? `‘${expected}’`;
    const latin = latinLetter.test(expected);
    const korean = hangul.test(expected);
    const uppercase = latin && expected === expected.toUpperCase();
    const shift = uppercase ? "Shift와 함께" : "Shift 없이";
    const caseLabel = uppercase ? "대문자" : "소문자";
    const capsNote = capsLock ? "Caps Lock을 끄고 " : "";

    if (latin && hangul.test(actual)) {
        return { text: `한/영 키로 영문 전환 · ${label} ${caseLabel}`, tone: "language" };
    }
    if (korean && latinLetter.test(actual)) {
        return { text: `한/영 키로 한글 전환 · ${label} 입력`, tone: "language" };
    }
    if (latin && actual && expected.toLowerCase() === actual.toLowerCase() && expected !== actual) {
        return { text: `대소문자 확인 · ${capsNote}${label}을 ${shift} 입력`, tone: "case" };
    }

    const prefix = actual ? "다시 입력" : "다음";
    const tone = actual ? "error" : "ready";
    if (latin) return { text: `${prefix} ${label} · ${capsNote}영문 ${caseLabel} · ${shift} 입력`, tone };
    if (korean) return { text: `${prefix} ${label} · 한글 입력 (한/영 키)`, tone };
    return { text: `${prefix} ${label} 입력`, tone };
}
