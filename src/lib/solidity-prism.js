/* Solidity Syntax Highlighting for Prism */
Prism.languages.solidity = Prism.languages.extend('clike', {
	'keyword': /\b(?:anonymous|as|assembly|break|catch|constant|constructor|continue|contract|delete|do|else|enum|event|export|external|fallback|for|function|get|if|import|indexed|interface|internal|is|library|mapping|modifier|new|payable|pragma|private|public|pure|receive|return|returns|storage|struct|throw|try|type|using|view|while)\b/,
	'operator': /=>|->|:=|<<|>>|\*\*|[-+*/%&|^!=<>?~]/
});
