# Operating System Fundamentals Summary: Term 2

## Table of contents

- [Operating System Fundamentals Summary: Term 2](#operating-system-fundamentals-summary-term-2)
  - [Table of contents](#table-of-contents)
  - [Commands](#commands)
    - [Input, arithmetic and exit](#input-arithmetic-and-exit)
    - [Conditions, loops and functions](#conditions-loops-and-functions)
  - [1. Key Definitions](#1-key-definitions)
  - [2. Script Basics](#2-script-basics)
    - [2.1 Writing and running](#21-writing-and-running)
    - [2.2 Subshell versus sourcing](#22-subshell-versus-sourcing)
  - [3. Variables, Input and Arithmetic](#3-variables-input-and-arithmetic)
    - [3.1 Quoting and word splitting](#31-quoting-and-word-splitting)
    - [3.2 Input and constants](#32-input-and-constants)
    - [3.3 Arithmetic](#33-arithmetic)
    - [3.4 Positional parameters](#34-positional-parameters)
    - [3.5 Default values and guards](#35-default-values-and-guards)
  - [4. Exit Codes](#4-exit-codes)
    - [4.1 Bash versus Java](#41-bash-versus-java)
    - [4.2 Exit codes and `$?`](#42-exit-codes-and-)
    - [4.3 Chaining with AND and OR](#43-chaining-with-and-and-or)
    - [4.4 Exit codes of your own scripts](#44-exit-codes-of-your-own-scripts)
  - [5. Writing Conditions](#5-writing-conditions)
    - [5.1 The `if` syntax and the four ways](#51-the-if-syntax-and-the-four-ways)
    - [5.2 Test operators](#52-test-operators)
  - [6. When the Exit Code Surprises You](#6-when-the-exit-code-surprises-you)
    - [6.1 `find` follows the error, not the result](#61-find-follows-the-error-not-the-result)
    - [6.2 Pipelines return the last exit code](#62-pipelines-return-the-last-exit-code)
  - [7. Decisions: if / elif / else and case](#7-decisions-if--elif--else-and-case)
    - [7.1 `elif`](#71-elif)
    - [7.2 The `case` statement](#72-the-case-statement)
  - [8. Loops](#8-loops)
    - [8.1 `for`](#81-for)
    - [8.2 `while`, `until` and `shift`](#82-while-until-and-shift)
    - [8.3 `break` and `continue`](#83-break-and-continue)
  - [9. Reading Files Line by Line](#9-reading-files-line-by-line)
    - [9.1 The `while read` pattern](#91-the-while-read-pattern)
    - [9.2 Pitfalls](#92-pitfalls)
  - [10. Functions](#10-functions)
    - [10.1 Defining and calling](#101-defining-and-calling)
    - [10.2 Exit codes, data and scope](#102-exit-codes-data-and-scope)
    - [10.3 Good habits](#103-good-habits)

---

## Commands

Quick reference to the new commands and keywords. Use **Go to section** to jump to the explanation.

### Input, arithmetic and exit

| Command / tool | Brief explanation                                       | Go to section                                       |
| -------------- | ------------------------------------------------------- | --------------------------------------------------- |
| `exit N`       | Ends the script immediately with exit code `N`.         | [Go to section](#44-exit-codes-of-your-own-scripts) |
| `read`         | Reads a line of input into variables.                   | [Go to section](#32-input-and-constants)            |
| `readonly`     | Makes a variable a constant.                            | [Go to section](#32-input-and-constants)            |
| `bc`           | Decimal math (`$(( ))` is integer only).                | [Go to section](#33-arithmetic)                     |
| `shift`        | Moves every positional parameter one place to the left. | [Go to section](#82-while-until-and-shift)          |

### Conditions, loops and functions

| Command / tool                | Brief explanation                                  | Go to section                                        |
| ----------------------------- | -------------------------------------------------- | ---------------------------------------------------- |
| `true` / `false`              | Do nothing; exit code 0 / 1.                       | [Go to section](#42-exit-codes-and-)                 |
| `grep -q`                     | Silent match: only the exit code tells the result. | [Go to section](#42-exit-codes-and-)                 |
| `if` / `elif` / `else` / `fi` | Run a command and branch on its exit code.         | [Go to section](#51-the-if-syntax-and-the-four-ways) |
| `test`, `[ ]`, `[[ ]]`        | Evaluate a condition; the result is an exit code.  | [Go to section](#51-the-if-syntax-and-the-four-ways) |
| `case` / `esac`               | Compares one value with a list of patterns.        | [Go to section](#72-the-case-statement)              |
| `for`                         | Repeats commands for every item in a list.         | [Go to section](#81-for)                             |
| `while` / `until`             | Repeat while a command succeeds / fails.           | [Go to section](#82-while-until-and-shift)           |
| `break` / `continue`          | Leave the loop / skip to the next round.           | [Go to section](#83-break-and-continue)              |
| `while read -r`               | Reads a file one line per round.                   | [Go to section](#91-the-while-read-pattern)          |
| `return` / `local`            | Exit code of a function / variable limited to it.  | [Go to section](#102-exit-codes-data-and-scope)      |
| `shellcheck`                  | Finds bugs in a script.                            | [Go to section](#103-good-habits)                    |

## 1. Key Definitions

| Term                    | Meaning                                                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Shell script**        | A text file of shell commands run top to bottom, used for repeatable, unattended work (backups, checks, `cron`). |
| **Shebang**             | First line `#!/bin/bash`: tells the kernel which interpreter runs the script.                                    |
| **Exit code**           | Integer 0-255 returned by every command. `0` = success, `1-255` = failure. Stored in `$?`.                       |
| **Condition (in Bash)** | A **command**, not a boolean. `if` runs it and looks only at its exit code.                                      |
| **Subshell**            | A child shell process; its variables vanish when it ends. Scripts and every part of a pipeline run in one.       |
| **Word splitting**      | The shell cuts the result of an **unquoted** expansion into words at spaces, tabs, and newlines.                 |

---

## 2. Script Basics

### 2.1 Writing and running

- Bash is a "hammer": crude (everything is a string, quirky syntax) but on every system, even where there is no Python. Defensive habits are the "nails": quote variables, check exit codes, guard parameters.
- Line 1, column 1: `#!/bin/bash`. Then `chmod +x script.sh` (Linux summary §12) and run it as `./script.sh` or with the full path.
- Separate streams: `./script.sh > out.log 2> err.log` (Linux summary §8).

### 2.2 Subshell versus sourcing

| Feature          | `./script.sh`              | `source script.sh`    |
| ---------------- | -------------------------- | --------------------- |
| Runs in          | A child process (subshell) | The **current** shell |
| Variable changes | Lost when the script ends  | Stay in your terminal |

---

## 3. Variables, Input and Arithmetic

### 3.1 Quoting and word splitting

Variable rules are in Linux summary §10 and §16. New: an unquoted expansion is **word-split**, so always write `"${var}"`. Use `$(cmd)`, not backticks (they break when nested).

```bash
file="My Important Notes.txt"
rm $file          # rm My Important Notes.txt -> 3 arguments, deletes 3 files!
rm "$file"        # one argument: safe
```

### 3.2 Input and constants

- `read -rp "Prompt: " var` asks and stores the answer. `-r` = raw (backslashes stay literal; always use it), `-s` = silent (passwords).
- `readonly NAME=value` makes a constant (like `final` in Java); reassigning gives an error.

```bash
read -rp "Enter username: " name
readonly MAX_RETRIES=5
```

### 3.3 Arithmetic

`$(( ))` does **integer** math with `+ - * / %`; `/` truncates. No `$` needed inside. For decimals use `bc`.

```bash
free_pct=$(( 100 - used_pct ))
echo "scale=2; 5/2" | bc          # 2.50
```

### 3.4 Positional parameters

| Variable   | Meaning                                                           |
| ---------- | ----------------------------------------------------------------- |
| `$0`       | Script name as invoked.                                           |
| `$1`..`$9` | Arguments (from the tenth on: `${10}`).                           |
| `$#`       | Number of arguments.                                              |
| `"$@"`     | All arguments, each a **separate** word. **Always use this one.** |
| `"$*"`     | All arguments joined into **one** string.                         |

Unquoted, `$@` and `$*` both split on spaces.

### 3.5 Default values and guards

| Syntax            | Result                                                               |
| ----------------- | -------------------------------------------------------------------- |
| `${var:-default}` | `default` if `var` is unset/empty; `var` stays unchanged.            |
| `${var:=default}` | Same, but also **assigns** `default` to `var`.                       |
| `${var:?message}` | If unset/empty: prints `message` to stderr and **exits the script**. |

```bash
dir="${1:?Error: target directory required}"    # one-line guard
```

---

## 4. Exit Codes

### 4.1 Bash versus Java

Java **calculates** a boolean value. Bash has no boolean type: after `if` comes a **command**, Bash runs it, and `if` only looks at its exit code.

| Aspect                 | Java                            | Bash                                                |
| ---------------------- | ------------------------------- | --------------------------------------------------- |
| After `if`             | An expression: `if (age >= 18)` | A command: `if grep -q root /etc/passwd`            |
| `then` / `else` branch | Value true / false              | Exit code **0** / **1-255**                         |
| NOT                    | `!(a)`                          | `! cmd`                                             |
| AND / OR               | `a && b`, `a \|\| b`            | `cmd1 && cmd2`, `cmd1 \|\| cmd2` (between commands) |

> **Watch out:** in C, `0` is false. In Bash, `0` is the good value: success.

### 4.2 Exit codes and `$?`

- `0` = success, `1-255` = failure (which one is in the man page, section EXIT STATUS). `127` = command not found.
- `grep`: `0` = a line matched, `1` = no match (**not** an error), `2` = error (for example no such file).
- `$?` holds the exit code of the **last** command and is overwritten by every command, even `echo`. Save it: `result=$?`.

```bash
ls /nope ; echo $?       # 2
echo $?                  # 0   <- exit code of the previous echo
```

### 4.3 Chaining with AND and OR

```bash
mkdir backup && echo "created"                    # echo only if mkdir succeeded
mkdir backup || echo "already exists"             # echo only if mkdir failed
cd /opt/app || exit 1                             # stop the script if cd fails
cp "$1" /tmp || { echo "error" >&2; exit 1; }     # several commands: group with { }
```

- `>&2` sends output to stderr (short for `1>&2`).
- In `{ ...; }` the space after `{` and the `;` before `}` are mandatory.
- `a && b || c` is **not** if / else: `c` also runs when `b` fails.

### 4.4 Exit codes of your own scripts

- Without `exit`, a script returns the exit code of its **last** command, which can lie: a failed `cp` followed by `echo "Done."` returns `0`.
- `exit N` ends the script at once. Choose codes on purpose and document them: `0` = OK, `1` = wrong usage, `2`, `3`, ... = other failures.
- Then `if ./check_users.sh carlos; then ...` works.

---

## 5. Writing Conditions

### 5.1 The `if` syntax and the four ways

```bash
if command
then
    commands for exit code 0
else
    commands for exit code 1-255
fi
```

`then` goes on its own line or after a `;`. `else` is optional; `fi` closes the `if`.

| Way          | Example                      | Use it when                                      |
| ------------ | ---------------------------- | ------------------------------------------------ |
| 1. A command | `if id "$user" &> /dev/null` | A command already answers the question.          |
| 2. `test`    | `if test -d "$dir"`          | Reading older scripts (same as `[ ]`).           |
| 3. `[ ]`     | `if [ -d "$dir" ]`           | The script must also run in `sh`, `dash`, `ash`. |
| 4. `[[ ]]`   | `if [[ $file == *.txt ]]`    | Bash scripts, patterns, combining tests.         |

- `test` prints nothing, only an exit code. `[` is a **command** that does the same but needs `]` as last argument, so spaces around `[`, `]`, and every operator are mandatory.
- `[[` is a Bash **keyword**: no word splitting, patterns with `==`, `&&` / `||` inside. Bash only.
- Quote variables inside `[ ]`:

```bash
[ "$a"="$b" ]      # exit 0: no spaces = ONE argument, and non-empty text is always "true"
[ -n $empty ]      # exit 0: the empty variable vanishes, [ -n ] has one argument
[ -n "$empty" ]    # exit 1: correct
```

### 5.2 Test operators

| Type    | Operators                                                                                                                                                            |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| File    | `-e` exists · `-f` regular file · `-d` directory · `-L` symlink · `-s` not empty · `-r` `-w` `-x` you can read / write / execute · `a -nt b` newer · `a -ot b` older |
| String  | `=` equal (case-sensitive) · `!=` not equal · `-z` empty · `-n` not empty                                                                                            |
| Integer | `-eq` `-ne` `-lt` `-le` `-gt` `-ge`                                                                                                                                  |
| Combine | `!` NOT · `&&` AND · `\|\|` OR between two tests, or `[[ -f $f && -r $f ]]`. Older: `-a` AND, `-o` OR (course text).                                                 |

- `-r`, `-w`, `-x` check the user running the script; for root they are almost always true.
- **Trap:** `>` is redirection. `[ 5 > 3 ]` runs `[ 5 ]` ("true") and creates a **file named `3`**. That is why integers use `-gt`, `-lt`, ...

```bash
if [ -f "$config" ] && [ -r "$config" ]; then echo "Reading ${config}"; else exit 2; fi
```

---

## 6. When the Exit Code Surprises You

### 6.1 `find` follows the error, not the result

Every command defines "success" itself. `find` returns `0` if the search ran **without errors**, and more than 0 if errors occurred. Nothing about matches.

- An unreadable directory gives exit code `1` even when the file **is** found; no match and no errors gives `0`.
- `2>/dev/null` hides the message, **not** the exit code.
- Test what you really want to know:

```bash
if find . -name b.txt 2>/dev/null | grep -q .      # did find print at least one line?
then echo "found"; fi
[ -f ./b.txt ]                                     # one known path: no find needed
```

### 6.2 Pipelines return the last exit code

An early failure is hidden. `PIPESTATUS` holds the code of every command in the last pipeline.

```bash
ls /nope | sort ; echo $?                    # 0   (sort succeeded)
ls /nope | sort ; echo "${PIPESTATUS[@]}"    # 2 0
```

Before writing `if <command>`, ask what you really want to know: file exists → `[ -f file ]`; grep matched → `grep -q`; find found something → check its output.

---

## 7. Decisions: if / elif / else and case

### 7.1 `elif`

```bash
if [ "$n" -gt 0 ]; then echo "positive"
elif [ "$n" -lt 0 ]; then echo "negative"
else echo "zero"
fi
```

Compared to Java: `elif` (not `else if`), no braces or parentheses around the condition.

### 7.2 The `case` statement

```bash
case "$file" in
    *.txt)       echo "text file" ;;
    *.jpg|*.png) echo "image" ;;
    *)           echo "unknown type" ;;
esac
```

- Patterns are **globs**; `|` means OR. The **first match wins**; its commands run up to `;;`, then Bash continues after `esac`.
- `*)` matches everything: the default, put it **last**.
- Like `switch` in Java but with patterns and **no fall-through**; `;;` plays the role of `break`.
- Inside a loop, `break` in a `case` leaves the whole loop.

---

## 8. Loops

### 8.1 `for`

```bash
for name in alice bob carol; do echo "Hello, ${name}"; done
for f in *.txt; do echo "[$f]"; done          # glob: "my notes.txt" stays ONE item
for user in "$@"; do echo "$user"; done       # one round per argument
```

- Write `for name` (no `$`); use `$name` inside.
- Loop over files with a **glob**, not `$(ls)`: `$(ls)` is word-split, so `my notes.txt` becomes two items.
- No match: the loop runs once with the literal text `*.pdf`. Guard: `[ -e "$f" ] || continue`.

### 8.2 `while`, `until` and `shift`

`while` repeats as long as its command returns `0`; `until` as long as it fails. The condition is checked before every round.

```bash
count=3
while [ "$count" -gt 0 ]; do echo "$count"; count=$((count - 1)); done
until [ -f /tmp/ready ]; do sleep 1; done     # wait until a file appears
```

`shift` removes `$1`, moves the others up one place, and lowers `$#` by 1 (`$0` is unchanged; `shift 2` removes two).

```bash
while [ "$#" -gt 0 ]; do echo "argument: $1"; shift; done
```

### 8.3 `break` and `continue`

`continue` skips the rest of this round; `break` leaves the loop at once. Same as in Java.

---

## 9. Reading Files Line by Line

### 9.1 The `while read` pattern

```bash
while read -r line
do
    echo "Line: ${line}"
done < names.txt
```

- `read` returns `0` when it read a line and `1` at end of file, so `while` stops at the end.
- The `<` belongs to the whole loop: the file is opened **once**.
- `read -r user role` splits on spaces; the **last** variable gets the rest of the line. One variable = the whole line.

### 9.2 Pitfalls

- `for line in $(cat file)` splits on **words** (and expands globs), not lines.
- `while read -r line < file` reopens the file every round: **endless loop**. Put `<` after `done`.
- Without `-r`, backslashes are removed (`C:\temp\new` becomes `C:tempnew`). Always `read -r`.
- `cat file | while ...` runs the loop in a **subshell**, so variables set inside are lost. Use `done < file`.

```bash
count=0
cat users.txt | while read -r u; do count=$((count + 1)); done ; echo "$count"   # 0 (wrong)
while read -r u; do count=$((count + 1)); done < users.txt ; echo "$count"       # correct
```

---

## 10. Functions

### 10.1 Defining and calling

```bash
greet() {
    echo "Hello, $1! ($# arguments)"
}
greet "John Doe" extra
```

- **Define before you call.** Call it like a command: no `( )`.
- Inside, `$1`, `$2`, `$#` are the **function's** arguments. There is no parameter list.
- `function greet { ... }` also works, but only in Bash.

### 10.2 Exit codes, data and scope

- `return N` gives the function an exit code. Without it, it is the exit code of the last command. So a function works as a condition.
- `return` cannot give back text: print it and capture it with `$( )`.
- Variables are **global** unless declared `local`; make helper variables `local`.

```bash
user_exists() { id "$1" &> /dev/null; }
if user_exists "carlos"; then echo "carlos exists"; fi

get_home() { local u="$1"; grep "^${u}:" /etc/passwd | cut -d: -f6; }
home=$(get_home root)       # /root
```

### 10.3 Good habits

```bash
fatal_error() { echo "Error: $1" >&2; exit 1; }
[ -r "$file" ] || fatal_error "cannot read ${file}"
[ "$(id -u)" -eq 0 ] || fatal_error "run $0 as root"      # root has UID 0 ($EUID in Bash)
```

Run **ShellCheck** on every script before handing it in: `sudo dnf install epel-release`, `sudo dnf install ShellCheck`, then `shellcheck script.sh`.
