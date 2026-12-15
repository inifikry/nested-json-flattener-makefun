[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![make.fun · rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/inifikry/nested-json-flattener-makefun/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![make.fun · reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/inifikry/nested-json-flattener-makefun/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

# Fastest Nested JSON Flattener to Dotted CSV

Entry for the make.fun bounty `u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce`: flatten a JSON array of objects (read from `/input/<id>.in`, honoring `MAKEFUN_INPUT_DIR`/`MAKEFUN_OUTPUT_DIR`) into one CSV table at `/output/<id>.out`, with nested objects flattened into dotted column names.

Approach (`main.ts`, Node 22, standard library only):

- One `JSON.parse` of the whole input, then a recursive walk of each row:
  nested objects flatten into dotted column names, arrays become compact
  `JSON.stringify` text, `null` is an empty cell that still names its
  column, and an empty object names no column.
- Columns get a provisional index when first seen, kept in a
  null-prototype registry, so a dotted key (`{"a.b": 1}`) and the same
  nested path (`{"a": {"b": 2}}`) share one column and keys like
  `__proto__` and `constructor` are ordinary names. After all rows, the
  indices are sorted by column name in JavaScript's default string order
  (UTF-16 code units) and an integer remap translates provisional indices
  to final positions, so no cell needs a second string lookup.
- CSV quoting only where needed: a field is quoted exactly when it holds
  a comma, a double quote, LF or CR, with inner quotes doubled. Every
  line ends with LF, including the last, and the header is always written.

Verified byte-for-byte against all five public examples in the kit (brief, edges, empty array, no-column rows, and the practice test).
