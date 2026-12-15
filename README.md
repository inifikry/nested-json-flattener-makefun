[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![make.fun · rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/inifikry/nested-json-flattener-makefun/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![make.fun · reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/inifikry/nested-json-flattener-makefun/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

# Fastest Nested JSON Flattener to Dotted CSV

Entry for the make.fun bounty `u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce`: flatten a JSON array of objects (read from `/input/<id>.in`, honoring `MAKEFUN_INPUT_DIR`/`MAKEFUN_OUTPUT_DIR`) into one CSV table at `/output/<id>.out`, with nested objects flattened into dotted column names.

Approach (`main.ts`, Node 22, standard library only):

- One `JSON.parse` of the whole input.
- A trie of key paths, so flattening a row never builds dotted name strings: each trie node caches its full column name and column index. A dotted key (`{"a.b": 1}`) and the same nested path (`{"a": {"b": 2}}`) are different trie nodes whose names collide in a null-prototype column registry, so they share one column; keys like `__proto__` and `constructor` are ordinary names everywhere.
- Cells are CSV-escaped once, at flatten time: strings and array JSON text are quoted only when they hold a comma, quote, LF or CR (inner quotes doubled); numbers and booleans skip the check, `null` is an empty cell that still names its column, and an empty object names no column. Arrays of two or more items always contain a comma in their `JSON.stringify` text, so they are quoted directly.
- Columns are sorted with JavaScript's default string sort (UTF-16 code-unit order), each row is assembled into one reusable array indexed by sorted rank and joined, and output is written in large chunks with LF line ends, including after the last line.

Verified byte-for-byte against all five public examples in the kit (brief, edges, empty array, no-column rows, and the practice test).
