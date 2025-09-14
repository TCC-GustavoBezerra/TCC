import { Extension } from '@tiptap/core';

const Indentation = Extension.create({
    name: 'indentation',

    addOptions() {
        return {
            types: ['paragraph', 'heading', 'blockquote'],
            minIndent: 0,
            maxIndent: 120,
        };
    },

    addGlobalAttributes() {
        return [
            {
                types: this.options.types,
                attributes: {
                    indent: {
                        default: 0,
                        parseHTML: element => {
                            const indent = parseInt(element.style.textIndent || '0', 10);
                            return indent > 0 ? indent : 0;
                        },
                        renderHTML: attributes => {
                            if (!attributes.indent) return {};
                            return { style: `text-indent: ${attributes.indent}px` };
                        },
                    },
                },
            },
        ];
    },

    addCommands() {
        return {
            increaseIndent:
                () =>
                    ({ commands, state }) => {
                        const { selection } = state;
                        const { $from } = selection;
                        const currentIndent = $from.node().attrs.indent || 0;
                        const newIndent = Math.min(currentIndent + 30, this.options.maxIndent); // Increase by 30px
                        return commands.updateAttributes($from.node().type.name, { indent: newIndent });
                    },
            decreaseIndent:
                () =>
                    ({ commands, state }) => {
                        const { selection } = state;
                        const { $from } = selection;
                        const currentIndent = $from.node().attrs.indent || 0;
                        const newIndent = Math.max(currentIndent - 30, this.options.minIndent); // Decrease by 30px
                        return commands.updateAttributes($from.node().type.name, { indent: newIndent });
                    },
        };
    },

    addKeyboardShortcuts() {
        return {
            'Tab': () => this.editor.commands.increaseIndent(),
            'Shift-Tab': () => this.editor.commands.decreaseIndent(),
        };
    },
});

export default Indentation;