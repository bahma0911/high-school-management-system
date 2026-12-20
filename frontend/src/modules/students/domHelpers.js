export function el(tag, options = {}, children = []) {
    const node = document.createElement(tag);

    if (options.className) {
        node.className = options.className;
    }

    if (options.text !== undefined) {
        node.textContent = options.text;
    }

    if (options.attrs) {
        for (const [key, value] of Object.entries(options.attrs)) {
            if (value !== undefined && value !== null) {
                node.setAttribute(key, String(value));
            }
        }
    }

    for (const child of children) {
        if (child !== undefined && child !== null) {
            node.append(child);
        }
    }

    return node;
}

export function labelledField(labelText, control) {
    const id = control.id;
    const label = el("label", {
        text: labelText,
        attrs: id ? { for: id } : {},
    });
    return el("div", { className: "field" }, [label, control]);
}
