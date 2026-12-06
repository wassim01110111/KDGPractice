# Operating System Fundamentals Summary: Term 2

## Table of contents

- [Operating System Fundamentals Summary: Term 2](#operating-system-fundamentals-summary-term-2)
  - [Table of contents](#table-of-contents)
  - [Commands](#commands)
    - [Pattern matching and stream editing](#pattern-matching-and-stream-editing)
    - [Script building blocks](#script-building-blocks)
    - [Special variables and expansions](#special-variables-and-expansions)
    - [Processes](#processes)
    - [Scheduling and logging](#scheduling-and-logging)
    - [Software and services](#software-and-services)
  - [Key Definitions](#key-definitions)
  - [Week 6: Regular Expressions and Stream Editing](#week-6-regular-expressions-and-stream-editing)
    - [6.1 Glob versus regex](#61-glob-versus-regex)
    - [6.2 `grep` and the golden rule](#62-grep-and-the-golden-rule)
      - [6.2.1 Building blocks](#621-building-blocks)
      - [6.2.2 Extracting with `grep -oE`](#622-extracting-with-grep--oe)
    - [6.3 Worked examples](#63-worked-examples)
    - [6.4 Stream editing with `sed`](#64-stream-editing-with-sed)
      - [6.4.1 Substitution](#641-substitution)
      - [6.4.2 In-place editing and pitfalls](#642-in-place-editing-and-pitfalls)
      - [6.4.3 Line addresses](#643-line-addresses)
  - [Week 7: Shell Scripting, Part 1](#week-7-shell-scripting-part-1)
    - [7.1 Script Basics](#71-script-basics)
      - [7.1.1 Writing and running](#711-writing-and-running)
      - [7.1.2 Subshell versus sourcing](#712-subshell-versus-sourcing)
      - [7.1.3 Logging from scripts](#713-logging-from-scripts)
    - [7.2 Variables, Input and Arithmetic](#72-variables-input-and-arithmetic)
      - [7.2.1 Naming conventions and scope](#721-naming-conventions-and-scope)
      - [7.2.2 Quoting and word splitting](#722-quoting-and-word-splitting)
      - [7.2.3 Input and constants](#723-input-and-constants)
      - [7.2.4 Arithmetic](#724-arithmetic)
      - [7.2.5 Positional parameters](#725-positional-parameters)
      - [7.2.6 Default values and guards](#726-default-values-and-guards)
  - [Week 8: Shell Scripting, Part 2](#week-8-shell-scripting-part-2)
    - [8.1 Exit Codes](#81-exit-codes)
      - [8.1.1 Bash versus Java](#811-bash-versus-java)
      - [8.1.2 Exit codes and `$?`](#812-exit-codes-and-)
      - [8.1.3 Chaining with AND and OR](#813-chaining-with-and-and-or)
      - [8.1.4 Exit codes of your own scripts](#814-exit-codes-of-your-own-scripts)
    - [8.2 Writing Conditions](#82-writing-conditions)
      - [8.2.1 The `if` syntax and the four ways](#821-the-if-syntax-and-the-four-ways)
      - [8.2.2 Test operators](#822-test-operators)
    - [8.3 When the Exit Code Surprises You](#83-when-the-exit-code-surprises-you)
      - [8.3.1 `find` follows the error, not the result](#831-find-follows-the-error-not-the-result)
      - [8.3.2 Pipelines return the last exit code](#832-pipelines-return-the-last-exit-code)
    - [8.4 Decisions: if / elif / else and case](#84-decisions-if--elif--else-and-case)
      - [8.4.1 `elif`](#841-elif)
      - [8.4.2 The `case` statement](#842-the-case-statement)
    - [8.5 Loops](#85-loops)
      - [8.5.1 `for`](#851-for)
      - [8.5.2 `while`, `until` and `shift`](#852-while-until-and-shift)
      - [8.5.3 `break` and `continue`](#853-break-and-continue)
    - [8.6 Reading Files Line by Line](#86-reading-files-line-by-line)
      - [8.6.1 The `while read` pattern](#861-the-while-read-pattern)
      - [8.6.2 Pitfalls](#862-pitfalls)
    - [8.7 Functions](#87-functions)
      - [8.7.1 Defining and calling](#871-defining-and-calling)
      - [8.7.2 Exit codes, data and scope](#872-exit-codes-data-and-scope)
      - [8.7.3 Good habits](#873-good-habits)
    - [8.8 Helpers used in the exercises](#88-helpers-used-in-the-exercises)
  - [Week 9: Processes, Software and Services](#week-9-processes-software-and-services)
    - [9.1 Processes (chapter 12)](#91-processes-chapter-12)
      - [9.1.1 Process basics](#911-process-basics)
      - [9.1.2 Process names and finding processes](#912-process-names-and-finding-processes)
      - [9.1.3 Viewing processes](#913-viewing-processes)
      - [9.1.4 Load average](#914-load-average)
      - [9.1.5 Signals](#915-signals)
      - [9.1.6 Job control](#916-job-control)
      - [9.1.7 Priority](#917-priority)
      - [9.1.8 Script patterns for processes](#918-script-patterns-for-processes)
      - [9.1.9 Scheduling with `at` and `cron`](#919-scheduling-with-at-and-cron)
    - [9.2 Software Management (chapter 13)](#92-software-management-chapter-13)
      - [9.2.1 Packages and repositories](#921-packages-and-repositories)
      - [9.2.2 Names and architecture](#922-names-and-architecture)
      - [9.2.3 Dependencies](#923-dependencies)
      - [9.2.4 `dnf`](#924-dnf)
      - [9.2.5 `rpm`](#925-rpm)
      - [9.2.6 RedHat versus Debian](#926-redhat-versus-debian)
    - [9.3 Services and Daemons (chapter 14)](#93-services-and-daemons-chapter-14)
      - [9.3.1 Services and systemd](#931-services-and-systemd)
      - [9.3.2 Inspecting services](#932-inspecting-services)
      - [9.3.3 Controlling services](#933-controlling-services)

---

## Commands

### Pattern matching and stream editing

| Command / tool | Brief explanation                                                                        | Go to section                                       |
| -------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `grep`         | Prints the lines that match a pattern. Always `grep -E`; flags `-i -v -o -l -c -q`.      | [Go to section](#62-grep-and-the-golden-rule)       |
| `sed`          | Stream editor: substitute (`s`), delete (`d`), print (`p`), insert / append (`i` / `a`). | [Go to section](#64-stream-editing-with-sed)        |
| `sed -i`       | Edits the file itself (in place).                                                        | [Go to section](#642-in-place-editing-and-pitfalls) |

### Script building blocks

| Command / tool                | Brief explanation                                           | Go to section                                         |
| ----------------------------- | ----------------------------------------------------------- | ----------------------------------------------------- |
| `read`                        | Reads a line of input into variables.                       | [Go to section](#723-input-and-constants)             |
| `readonly`                    | Makes a variable a constant.                                | [Go to section](#723-input-and-constants)             |
| `bc`                          | Decimal math (`$(( ))` is integer only).                    | [Go to section](#724-arithmetic)                      |
| `printf`                      | Formats output, e.g. rounds a `bc` result.                  | [Go to section](#724-arithmetic)                      |
| `exit N`                      | Ends the script immediately with exit code `N`.             | [Go to section](#814-exit-codes-of-your-own-scripts)  |
| `true` / `false`              | Do nothing; exit code 0 / 1.                                | [Go to section](#812-exit-codes-and-)                 |
| `if` / `elif` / `else` / `fi` | Run a command and branch on its exit code.                  | [Go to section](#821-the-if-syntax-and-the-four-ways) |
| `test`, `[ ]`, `[[ ]]`        | Evaluate a condition; the result is an exit code.           | [Go to section](#821-the-if-syntax-and-the-four-ways) |
| `case` / `esac`               | Compares one value with a list of patterns.                 | [Go to section](#842-the-case-statement)              |
| `for`                         | Repeats commands for every item in a list.                  | [Go to section](#851-for)                             |
| `while` / `until`             | Repeat while a command succeeds / fails.                    | [Go to section](#852-while-until-and-shift)           |
| `shift`                       | Moves every positional parameter one place to the left.     | [Go to section](#852-while-until-and-shift)           |
| `break` / `continue`          | Leave the loop / skip to the next round.                    | [Go to section](#853-break-and-continue)              |
| `while read -r`               | Reads a file one line per round.                            | [Go to section](#861-the-while-read-pattern)          |
| `return` / `local`            | Exit code of a function / variable limited to it.           | [Go to section](#872-exit-codes-data-and-scope)       |
| `<<EOF`                       | Here document: a block of text with variables filled in.    | [Go to section](#88-helpers-used-in-the-exercises)    |
| `date +%s`, `date -Iseconds`  | Seconds since 1970 (for timing) / ISO timestamp (for logs). | [Go to section](#713-logging-from-scripts)            |
| `shellcheck`                  | Finds bugs in a script.                                     | [Go to section](#873-good-habits)                     |

### Special variables and expansions

| Syntax                          | Brief explanation                                                 | Go to section                                             |
| ------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------- |
| `$?`                            | Exit code of the last command.                                    | [Go to section](#812-exit-codes-and-)                     |
| `$0` `$1`..`${10}` `$#`         | Script name, arguments, number of arguments.                      | [Go to section](#725-positional-parameters)               |
| `"$@"` / `"$*"`                 | All arguments as separate words / as one string.                  | [Go to section](#725-positional-parameters)               |
| `${v:-x}` `${v:=x}` `${v:?msg}` | Default value / default and assign / guard that stops the script. | [Go to section](#726-default-values-and-guards)           |
| `$(( ))`                        | Integer arithmetic.                                               | [Go to section](#724-arithmetic)                          |
| `${PIPESTATUS[@]}`              | Exit code of every command in the last pipeline.                  | [Go to section](#832-pipelines-return-the-last-exit-code) |
| `$$` / `$!`                     | PID of the script itself / of the last background process.        | [Go to section](#911-process-basics)                      |

### Processes

| Command / tool                             | Brief explanation                                                        | Go to section                                             |
| ------------------------------------------ | ------------------------------------------------------------------------ | --------------------------------------------------------- |
| `pgrep`                                    | Finds PIDs by name (`-x` exact, `-f` full command line).                 | [Go to section](#912-process-names-and-finding-processes) |
| `ps -ef` / `--forest` / `-C` / `-o` / `-p` | More `ps` views: with PPID, as a tree, by name, chosen columns, one PID. | [Go to section](#913-viewing-processes)                   |
| `pstree -p`                                | Shows the parent-child tree with PIDs.                                   | [Go to section](#911-process-basics)                      |
| `top`                                      | Live view of processes and load.                                         | [Go to section](#913-viewing-processes)                   |
| `nproc`, `lscpu`                           | Number of CPUs / CPU details.                                            | [Go to section](#914-load-average)                        |
| `kill`, `pkill`, `killall`                 | Send a signal (default SIGTERM) by PID / by pattern / by name.           | [Go to section](#915-signals)                             |
| `&`, `jobs`, `fg`, `bg`, `Ctrl+Z`          | Job control in one shell.                                                | [Go to section](#916-job-control)                         |
| `nice` / `renice`                          | Start / change the priority of a process.                                | [Go to section](#917-priority)                            |

### Scheduling and logging

| Command / tool         | Brief explanation                              | Go to section                                     |
| ---------------------- | ---------------------------------------------- | ------------------------------------------------- |
| `at`, `atq`, `atrm`    | Run a command once; list / remove queued jobs. | [Go to section](#919-scheduling-with-at-and-cron) |
| `crontab -e` / `-l`    | Edit / list your recurring jobs.               | [Go to section](#919-scheduling-with-at-and-cron) |
| `logger`, `journalctl` | Write to / read the system log.                | [Go to section](#919-scheduling-with-at-and-cron) |

### Software and services

| Command / tool         | Brief explanation                                                              | Go to section                                |
| ---------------------- | ------------------------------------------------------------------------------ | -------------------------------------------- |
| `dnf`                  | Installs, updates, removes and searches packages from repositories.            | [Go to section](#924-dnf)                    |
| `rpm`                  | Low-level install, remove and query of `.rpm` files.                           | [Go to section](#925-rpm)                    |
| `uname -m`, `curl -LO` | CPU architecture / download a file and keep its name.                          | [Go to section](#922-names-and-architecture) |
| `systemctl`            | Inspect and control services (`status`, `start`, `enable --now`, `mask`, ...). | [Go to section](#933-controlling-services)   |
| `firewall-cmd`         | Opens a service in the firewall.                                               | [Go to section](#933-controlling-services)   |

---

## Key Definitions

| Term                    | Meaning                                                                                                                                                              |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Regular expression**  | A pattern language to search, extract, validate or replace text. Course rule: Extended syntax (`grep -E`, `sed -E`).                                                 |
| **Anchor**              | Matches a **position** (`^`, `$`, `\b`), not a character.                                                                                                            |
| **Shell script**        | A text file of shell commands run top to bottom, used for repeatable, unattended work (backups, checks, `cron`).                                                     |
| **Shebang**             | First line `#!/bin/bash`: tells the kernel which interpreter runs the script.                                                                                        |
| **Subshell**            | A child shell process; its variables vanish when it ends. Scripts and every part of a pipeline run in one.                                                           |
| **Word splitting**      | The shell cuts the result of an **unquoted** expansion into words at spaces, tabs, and newlines.                                                                     |
| **Exit code**           | Integer 0-255 returned by every command. `0` = success, `1-255` = failure. Stored in `$?`.                                                                           |
| **Condition (in Bash)** | A **command**, not a boolean. `if` runs it and looks only at its exit code.                                                                                          |
| **Here document**       | `<<EOF ... EOF`: a block of text fed to a command (often `cat > file`), with `$variables` and `$(commands)` filled in.                                               |
| **Process**             | A running program with a PID, a parent (PPID), an owner and a state.                                                                                                 |
| **Signal**              | A message to a process (`kill -s NAME pid`). Most make it stop; some it can handle itself.                                                                           |
| **Job**                 | A process started from your shell, with a job number (`%1`).                                                                                                         |
| **Load average**        | Average number of processes that want to run (or wait for disk I/O) over the last 1, 5 and 15 minutes.                                                               |
| **Package**             | Compressed file with binaries, config, scripts, man pages, checksum/signature and dependency list. Specific to a distribution, its version and the CPU architecture. |
| **Repository**          | Server that hosts packages plus metadata and a GPG key, so the package manager can check authenticity and integrity.                                                 |
| **Dependency**          | Another package that must be installed first. `dnf` installs them for you; plain `rpm -i` does not.                                                                  |
| **Daemon / service**    | Background process waiting for events (name ends in `d`: `sshd`, `crond`, `httpd`). A service = one or more daemons.                                                 |
| **systemd**             | PID 1: first process after boot, starts services in parallel, tracks dependencies, restarts crashed daemons.                                                         |
| **Unit**                | Object `systemd` manages: `.service` (daemons), `.socket` (start on demand), `.path` (start when a file changes).                                                    |

---

## Week 6: Regular Expressions and Stream Editing

### 6.1 Glob versus regex

Globs (`*.txt`, Linux summary §3) and regular expressions use the same symbols with **different meanings**.

|              | Glob (Bash)                        | Regex (`grep`, `sed`)              |
| ------------ | ---------------------------------- | ---------------------------------- |
| Evaluated by | The shell, before the command runs | The tool, on the text it reads     |
| Matches      | File **names** on disk             | Characters **inside** lines        |
| `*`          | Any number of any characters       | 0 or more of the **previous** item |
| `?`          | Exactly one character              | 0 or 1 of the **previous** item    |
| `.`          | A literal dot                      | Any one character                  |
| Example      | `ls *.txt`                         | `ls \| grep -E '\.txt$'`           |

### 6.2 `grep` and the golden rule

**Always use `grep -E` and `sed -E`** (Extended Regular Expressions: no backslashes needed for `+ ? { } ( ) |`). Always put the pattern in **single quotes** so the shell leaves `$ * ?` alone (Linux summary §10.1).

| Flag | Meaning                                               |
| ---- | ----------------------------------------------------- |
| `-i` | Case-insensitive.                                     |
| `-v` | Invert: lines that do **not** match.                  |
| `-o` | Print **only the matching part**, one match per line. |
| `-l` | Print only the names of files that contain a match.   |
| `-c` | Count the matching lines.                             |
| `-q` | Silent: only the exit code (see week 8).              |

#### 6.2.1 Building blocks

| Element                 | Meaning                                                        | Example                           |
| ----------------------- | -------------------------------------------------------------- | --------------------------------- |
| `^` / `$`               | Start / end of the line.                                       | `'^root'`, `'bash$'`              |
| `\b`                    | Word boundary (whole word).                                    | `'\b(the\|a)\b'`                  |
| `[abc]` `[a-z]` `[0-9]` | **One** character from the set.                                | `[aeiou]`                         |
| `[^...]`                | One character **not** in the set.                              | `[^0-9]`                          |
| `[[:digit:]]`           | POSIX class (Linux summary §3.3): **only valid inside `[ ]`**. | `[[:digit:]]+` (not `[:digit:]+`) |
| `+` `?` `*`             | 1 or more / 0 or 1 / 0 or more of the previous item.           | `[a-z]+`                          |
| `{n}` `{n,}` `{n,m}`    | Exactly n / at least n / n to m times.                         | `[0-9]{1,3}`                      |
| `(a\|b)`                | Group and alternation (OR).                                    | `th(is\|at)`                      |
| `\`                     | Makes a metacharacter literal.                                 | `'\$20\.00'`                      |

#### 6.2.2 Extracting with `grep -oE`

```bash
echo 'Order 123: 4 items for 56 EUR' | grep -oE '[0-9]+'                # 123, 4, 56 (one per line)
grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' /var/log/auth.log                # all IPv4 addresses
```

### 6.3 Worked examples

```bash
grep -E 'Invalid user' /var/log/auth.log                                          # failed logins
grep -E 'Invalid user' auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' | sort -u  # unique attacker IPs
grep -cE 'authentication failure' auth.log                                        # how many
grep -E 'session opened' auth.log | grep -vE 'CRON'                               # leave out the noise
```

| Format                | Example       | Regex                          |
| --------------------- | ------------- | ------------------------------ |
| Belgian license plate | `1-HDY-463`   | `^[1-9]-[A-Z]{3}-[0-9]{3}$`    |
| Container code        | `MAEU1234567` | `^[A-Z]{3}[UJZ][0-9]{6}[0-9]$` |

> **Java:** `String.matches()` tests the **whole** string (like `^...$`), while `grep` finds a match anywhere unless anchored. In a Java string every backslash is doubled: `\d+` becomes `"\\d+"`.

### 6.4 Stream editing with `sed`

`sed` reads line by line from a file or stdin, applies commands and writes to stdout. It needs no interaction, so it fits scripts and pipelines. The original file is **not** changed unless you use `-i`.

#### 6.4.1 Substitution

`sed -E 's/pattern/replacement/g' file`

- Without `g` only the **first** match per line is replaced; `g` replaces all of them.
- `&` in the replacement stands for the text that matched: `echo '123 abc 456' | sed -E 's/[0-9]+/& &/g'` gives `123 123 abc 456 456`.
- Slashes in the pattern? Use another delimiter: `sed -E 's|/home|/Users|g' /etc/passwd`.

#### 6.4.2 In-place editing and pitfalls

- `sed -i -E 's/old/new/' file` edits the file; `-i.bak` first saves `file.bak` (safety net).
- **`sed ... file > file`**: the shell empties `file` **before** `sed` reads it (Linux summary §8.2). Result: an empty file.
- **`sed -iE`** is wrong: GNU `sed` reads `E` as the backup extension. Write `-i -E`.
- **`cat file | sed -i ...`** fails: there is no file to write back to.

#### 6.4.3 Line addresses

| Command                        | Effect                                                  |
| ------------------------------ | ------------------------------------------------------- |
| `sed '1d'` / `'2,4d'` / `'$d'` | Delete line 1 / lines 2 to 4 / the last line (`$`).     |
| `sed -n '2,4p'`                | Print **only** lines 2 to 4 (`-n` = no default output). |
| `sed '4i text'` / `'4a text'`  | Insert before / append after line 4.                    |

---

## Week 7: Shell Scripting, Part 1

### 7.1 Script Basics

#### 7.1.1 Writing and running

- Bash is a "hammer": crude (everything is a string, quirky syntax) but on every system, even where there is no Python. Defensive habits are the "nails": quote variables, check exit codes, guard parameters.
- Line 1, column 1: `#!/bin/bash` (or `#!/usr/bin/env bash`, which searches `PATH`; other interpreters: `#!/usr/bin/python3`). Linux ignores file extensions; the shebang decides. Then `chmod +x script.sh` (Linux summary §12) and run it as `./script.sh` or with the full path. A personal `~/bin` in your `PATH`: Linux summary §16.
- Where to put scripts: `~/bin` (personal), `/usr/local/bin` (everyone), `/usr/local/sbin` (admin). Not in `/bin` or `/usr/bin`: those belong to the distribution.
- A script can write another script: `echo '#!/bin/bash' > executable.sh`, `echo date >> executable.sh`, `chmod +x executable.sh`, `./executable.sh`.

#### 7.1.2 Subshell versus sourcing

| Feature          | `./script.sh`              | `source script.sh`    |
| ---------------- | -------------------------- | --------------------- |
| Runs in          | A child process (subshell) | The **current** shell |
| Variable changes | Lost when the script ends  | Stay in your terminal |

`source` is also how a script loads a config file of `name=value` lines (for example the tokens of the Pushover script): `source ~/.pushover.conf`.

#### 7.1.3 Logging from scripts

Streams and redirection are in Linux summary §8. The script idioms:

```bash
today=$(date +%Y%m%d)
echo "${today}: backup successful" >> "$logfile"       # append to a log
tar -zcf "$archive" "$dir" 2>> "$logfile"              # errors into the log
mkdir -p /tmp/pushover-logs                            # create the log directory only if missing
echo "$(whoami)@$(hostname) [$(date -Iseconds)]: \"${message}\""   # user@host [2026-12-06T13:55:20+01:00]: "text"
```

---

### 7.2 Variables, Input and Arithmetic

#### 7.2.1 Naming conventions and scope

Assignment, `${var}`, `export` and `env` are in Linux summary §10.3 and §16. Naming conventions for scripts:

- Start with a letter or `_`, no hyphens, descriptive (`backup_dir`, not `dir`).
- **lowercase** for local variables, **UPPERCASE** for constants and environment variables, no CamelCase.
- An already exported variable such as `PATH` stays exported when you change it.

#### 7.2.2 Quoting and word splitting

An unquoted expansion is **word-split**, so always write `"${var}"`. Use `$(cmd)`, not backticks (they break when nested).

```bash
file="My Important Notes.txt"
rm $file          # rm My Important Notes.txt -> 3 arguments, deletes 3 files!
rm "$file"        # one argument: safe
var="*.txt"; echo $var ; echo "$var"    # unquoted: expanded to file names; quoted: stays *.txt
```

#### 7.2.3 Input and constants

- `read -rp "Prompt: " var` asks and stores the answer. `-r` = raw (backslashes stay literal; always use it), `-s` = silent (passwords).
- `readonly NAME=value` makes a constant (like `final` in Java); reassigning gives an error.

```bash
read -rp "Enter username: " name
readonly MAX_RETRIES=5
```

#### 7.2.4 Arithmetic

Everything is a string. `$(( ))` does **integer** math with `+ - * / %`; `/` truncates. No `$` needed inside. For decimals use `bc -l`, and `printf` to round.

```bash
free_pct=$(( 100 - used_pct ))
echo "scale=2; 5/2" | bc                  # 2.50
product=$(echo "$1 * $2" | bc -l)         # works for 3.14 too; $(( )) would fail
printf "%.1f\n" "$product"                # one decimal
```

#### 7.2.5 Positional parameters

| Variable   | Meaning                                                           |
| ---------- | ----------------------------------------------------------------- |
| `$0`       | Script name as invoked.                                           |
| `$1`..`$9` | Arguments (from the tenth on: `${10}`).                           |
| `$#`       | Number of arguments.                                              |
| `"$@"`     | All arguments, each a **separate** word. **Always use this one.** |
| `"$*"`     | All arguments joined into **one** string.                         |

Unquoted, `$@` and `$*` both split on spaces and expand wildcards. `./params.sh 'My Documents' 'My Files'` gives two items with `"$@"`, four with `$@`, one with `"$*"`.

#### 7.2.6 Default values and guards

| Syntax            | Result                                                               |
| ----------------- | -------------------------------------------------------------------- |
| `${var:-default}` | `default` if `var` is unset/empty; `var` stays unchanged.            |
| `${var:=default}` | Same, but also **assigns** `default` to `var`.                       |
| `${var:?message}` | If unset/empty: prints `message` to stderr and **exits the script**. |

```bash
dir="${1:?Error: target directory required}"    # one-line guard
echo "Backing up to ${backup_file:=backup.tgz}" # default name when the user just pressed Enter
grep "${word:-empty}" /usr/share/dict/words     # empty word becomes "empty"
```

---

## Week 8: Shell Scripting, Part 2

### 8.1 Exit Codes

#### 8.1.1 Bash versus Java

Java **calculates** a boolean value. Bash has no boolean type: after `if` comes a **command**, Bash runs it, and `if` only looks at its exit code.

| Aspect                 | Java                            | Bash                                                |
| ---------------------- | ------------------------------- | --------------------------------------------------- |
| After `if`             | An expression: `if (age >= 18)` | A command: `if grep -q root /etc/passwd`            |
| `then` / `else` branch | Value true / false              | Exit code **0** / **1-255**                         |
| NOT                    | `!(a)`                          | `! cmd`                                             |
| AND / OR               | `a && b`, `a \|\| b`            | `cmd1 && cmd2`, `cmd1 \|\| cmd2` (between commands) |

> **Watch out:** in C, `0` is false. In Bash, `0` is the good value: success.

#### 8.1.2 Exit codes and `$?`

- `0` = success, `1-255` = failure (which one is in the man page, section EXIT STATUS). `127` = command not found.
- `grep`: `0` = a line matched, `1` = no match (**not** an error), `2` = error (for example no such file).
- `$?` holds the exit code of the **last** command and is overwritten by every command, even `echo`. Save it: `result=$?`.

```bash
ls /nope ; echo $?       # 2
echo $?                  # 0   <- exit code of the previous echo
```

#### 8.1.3 Chaining with AND and OR

```bash
mkdir backup && echo "created"                    # echo only if mkdir succeeded
mkdir backup || echo "already exists"             # echo only if mkdir failed
cd /opt/app || exit 1                             # stop the script if cd fails
cp "$1" /tmp || { echo "error" >&2; exit 1; }     # several commands: group with { }
```

- `>&2` sends output to stderr (short for `1>&2`).
- In `{ ...; }` the space after `{` and the `;` before `}` are mandatory.
- `a && b || c` is **not** if / else: `c` also runs when `b` fails.

#### 8.1.4 Exit codes of your own scripts

- Without `exit`, a script returns the exit code of its **last** command, which can lie: a failed `cp` followed by `echo "Done."` returns `0`.
- `exit N` ends the script at once. Choose codes on purpose and document them: `0` = OK, `1` = wrong usage, `2`, `3`, ... = other failures.
- Then `if ./check_users.sh carlos; then ...` works.

---

### 8.2 Writing Conditions

#### 8.2.1 The `if` syntax and the four ways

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

#### 8.2.2 Test operators

| Type    | Operators                                                                                                                                                                                |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| File    | `-e` exists · `-f` regular file · `-d` directory · `-L` symlink · `-s` not empty · `-r` `-w` `-x` you can read / write / execute · `a -nt b` newer · `a -ot b` older                     |
| String  | `=` equal (case-sensitive) · `!=` not equal · `-z` empty · `-n` not empty                                                                                                                |
| Integer | `-eq` `-ne` `-lt` `-le` `-gt` `-ge`                                                                                                                                                      |
| Combine | `!` NOT · `&&` AND · `\|\|` OR between two tests, or `[[ -f $f && -r $f ]]`. Older: `-a` AND, `-o` OR, `\( \)` for grouping (course text, e.g. `[ \( $# -ne 1 \) -o \( ! -d "$1" \) ]`). |

- `-r`, `-w`, `-x` check the user running the script; for root they are almost always true.
- **Trap:** `>` is redirection. `[ 5 > 3 ]` runs `[ 5 ]` ("true") and creates a **file named `3`**. That is why integers use `-gt`, `-lt`, ...

```bash
if [ -f "$config" ] && [ -r "$config" ]; then echo "Reading ${config}"; else exit 2; fi
```

---

### 8.3 When the Exit Code Surprises You

#### 8.3.1 `find` follows the error, not the result

Every command defines "success" itself. `find` returns `0` if the search ran **without errors**, and more than 0 if errors occurred. Nothing about matches.

- An unreadable directory gives exit code `1` even when the file **is** found; no match and no errors gives `0`.
- `2>/dev/null` hides the message, **not** the exit code.
- Test what you really want to know:

```bash
if find . -name b.txt 2>/dev/null | grep -q .      # did find print at least one line?
then echo "found"; fi
[ -f ./b.txt ]                                     # one known path: no find needed
```

#### 8.3.2 Pipelines return the last exit code

An early failure is hidden. `PIPESTATUS` holds the code of every command in the last pipeline.

```bash
ls /nope | sort ; echo $?                    # 0   (sort succeeded)
ls /nope | sort ; echo "${PIPESTATUS[@]}"    # 2 0
```

Before writing `if <command>`, ask what you really want to know: file exists → `[ -f file ]`; grep matched → `grep -q`; find found something → check its output.

---

### 8.4 Decisions: if / elif / else and case

#### 8.4.1 `elif`

```bash
if [ "$n" -gt 0 ]; then echo "positive"
elif [ "$n" -lt 0 ]; then echo "negative"
else echo "zero"
fi
```

Compared to Java: `elif` (not `else if`), no braces or parentheses around the condition.

#### 8.4.2 The `case` statement

```bash
case "$file" in
    *.txt)       echo "text file" ;;
    *.jpg|*.png) echo "image" ;;
    *)           echo "unknown type" ;;
esac
```

- Patterns are **globs** (Linux summary §3.1); `|` means OR. The **first match wins**; its commands run up to `;;`, then Bash continues after `esac`.
- `*)` matches everything: the default, put it **last**.
- Like `switch` in Java but with patterns and **no fall-through**; `;;` plays the role of `break`.
- Inside a loop, `break` in a `case` leaves the whole loop.
- Numbers work as patterns too (days in a month): `1|3|5|7|8|10|12) days=31 ;;` and `4|6|9|11) days=30 ;;`. Leap year: `[ $((year % 400)) -eq 0 ] || { [ $((year % 4)) -eq 0 ] && [ $((year % 100)) -ne 0 ]; }`.
- File or directory? `stat -c %F "$f"` prints `regular file` or `directory` (more `stat -c` formats: Linux summary §5.1): feed it to a `case`.

---

### 8.5 Loops

#### 8.5.1 `for`

```bash
for name in alice bob carol; do echo "Hello, ${name}"; done
for f in *.txt; do echo "[$f]"; done          # glob: "my notes.txt" stays ONE item
for user in "$@"; do echo "$user"; done       # one round per argument
for i in {1..6}; do sleep 10; uptime; done    # literal range
```

- Write `for name` (no `$`); use `$name` inside.
- Loop over files with a **glob**, not `$(ls)`: `$(ls)` is word-split, so `my notes.txt` becomes two items.
- No match: the loop runs once with the literal text `*.pdf`. Guard: `[ -e "$f" ] || continue`.
- **`{1..$count}` does not work:** brace expansion (Linux summary §3.2) happens _before_ variables are replaced. Use a `while` loop with a counter (see week 9).

#### 8.5.2 `while`, `until` and `shift`

`while` repeats as long as its command returns `0`; `until` as long as it fails. The condition is checked before every round.

```bash
count=3
while [ "$count" -gt 0 ]; do echo "$count"; count=$((count - 1)); done
until [ -f /tmp/ready ]; do sleep 1; done     # wait until a file appears
while true; do date >> ~/worker.log; sleep 2; done      # endless loop (worker, watchdog, monitor)
```

`shift` removes `$1`, moves the others up one place, and lowers `$#` by 1 (`$0` is unchanged; `shift 2` removes two).

```bash
while [ "$#" -gt 0 ]; do echo "argument: $1"; shift; done
```

#### 8.5.3 `break` and `continue`

`continue` skips the rest of this round; `break` leaves the loop at once. Same as in Java.

---

### 8.6 Reading Files Line by Line

#### 8.6.1 The `while read` pattern

```bash
while read -r line
do
    echo "Line: ${line}"
done < names.txt
```

- `read` returns `0` when it read a line and `1` at end of file, so `while` stops at the end.
- The `<` belongs to the whole loop: the file is opened **once**.
- `read -r user role` splits on spaces; the **last** variable gets the rest of the line. One variable = the whole line.

#### 8.6.2 Pitfalls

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

### 8.7 Functions

#### 8.7.1 Defining and calling

```bash
greet() {
    echo "Hello, $1! ($# arguments)"
}
greet "John Doe" extra
```

- **Define before you call.** Call it like a command: no `( )`. A typo gives `command not found`.
- Inside, `$1`, `$2`, `$#` are the **function's** arguments. There is no parameter list.
- `function greet { ... }` also works, but only in Bash. Function names: lowercase with underscores.

#### 8.7.2 Exit codes, data and scope

- `return N` gives the function an exit code. Without it, it is the exit code of the last command. So a function works as a condition.
- `return` cannot give back text: print it and capture it with `$( )`.
- Variables are **global** unless declared `local`; make helper variables `local`.

```bash
user_exists() { id "$1" &> /dev/null; }
if user_exists "carlos"; then echo "carlos exists"; fi

get_home() { local u="$1"; grep "^${u}:" /etc/passwd | cut -d: -f6; }
home=$(get_home root)       # /root
```

#### 8.7.3 Good habits

```bash
fatal_error() { echo "Error: $1" >&2; exit 1; }
[ -r "$file" ] || fatal_error "cannot read ${file}"
[ "$(id -u)" -eq 0 ] || fatal_error "run $0 as root"      # root has UID 0 ($EUID in Bash)
```

Checking `id -u` (or `$EUID`) is the right root check; `whoami` or creating a file in `/root` is a "dirty trick".

Run **ShellCheck** on every script before handing it in: `sudo dnf install epel-release`, `sudo dnf install ShellCheck`, then `shellcheck script.sh`.

The course's backup script puts it all together:

```bash
#!/bin/bash
today=$(date +%Y%m%d)
backup_dir=/tmp
backup_file=backup${today}.tgz
source_dir="/root"
logfile=/var/log/backup.log
fatal_error() {
    echo "$1" 1>&2
    [ -w "${logfile}" ] && echo "${today}: $1" >> "${logfile}"
    exit 1
}
[ $(id -u) -eq 0 ] || fatal_error "Execute as root!"
echo "Backing up to ${backup_file}..."
tar -zcf "${backup_dir}/${backup_file}" "${source_dir}" "${@}" 2>/dev/null ||
    fatal_error "Cannot create archive"
sync
echo "${today}: backup successful" >> "$logfile"
```

---

### 8.8 Helpers used in the exercises

```bash
# Time a script (exercise 9.5)
start=$(date +%s)
...
echo "took $(( $(date +%s) - start )) seconds"

# Here document: write a web page with variables filled in (exercise 9.16)
cat > /var/www/html/index.html <<EOF
<html><body>
  <p>Last update: $(date)</p>
  <p><img src="img/figure.png"/></p>
</body></html>
EOF

# Animation on one spot: \b = backspace (needs echo -e, Linux summary §7.2) (exercise 9.10)
for c in / - '\' '|'; do echo -ne "\b${c}"; sleep 1; done

ping -c 1 www.kdg.be &> /dev/null && echo OK || echo NOK                      # one ping, use the exit code
curl -s https://www.kdg.be | grep -q "Karel de Grote Hogeschool" || date >> "$logfile"   # page check
```

`$(( ))` handles `%` for the multiples and leap-year exercises; `sleep N` pauses N seconds; `systemctl is-active --quiet httpd` as a condition is in week 9.

---

## Week 9: Processes, Software and Services

### 9.1 Processes (chapter 12)

#### 9.1.1 Process basics

- Every process has a **PID** and a **PPID**. New processes are made by `fork()` (copy of the parent) and `execve()` (loads the new program). **PID 1 (`systemd`)** is the ancestor of all.
- A process whose parent ends is an **orphan**: it is adopted by PID 1 (usually `systemd`). `pstree -p` shows the tree.
- Special variables in scripts: `$$` = PID of the script itself, `$!` = PID of the **last background** process (save it at once: `pid=$!`).

#### 9.1.2 Process names and finding processes

The process name (`comm`) is the **program that was started**, cut off after **15 characters**.

| Started with                   | `comm`            | `pgrep -x worker.sh` | `pgrep -f worker.sh` |
| ------------------------------ | ----------------- | -------------------- | -------------------- |
| `worker.sh &`                  | `worker.sh`       | found                | found                |
| `bash ~/bin/worker.sh &`       | `bash`            | **not** found        | found                |
| `a-very-long-worker-name.sh &` | `a-very-long-wor` | **not** found        | found                |

- `pgrep name` compares with the (truncated) name, **partial** matches included; **`-x`** demands an exact match; **`-f`** searches the whole command line, so it also finds `vim worker.sh` **and the script that is running the `pgrep` itself**. `-l` shows names, `-u user` filters on owner.
- Inside a watchdog or `terminate.sh`: use `pgrep -x`, never `-f`.

#### 9.1.3 Viewing processes

`ps aux` and `ps -f` are in Linux summary §7.2. More views:

| Command                            | Shows                                                                   |
| ---------------------------------- | ----------------------------------------------------------------------- |
| `ps -ef`                           | System V style (dash): all processes with PPID.                         |
| `ps --forest`                      | Tree of parents and children (GNU long option).                         |
| `ps -C name`                       | Processes with that command name.                                       |
| `ps -o pid,stat,etime,comm -p PID` | Chosen columns for one PID. A trailing `=` (`pid=`) removes the header. |
| `jobs -l`                          | Jobs of this shell with their PIDs.                                     |

**STAT column:**

| State | Meaning                                                                |
| ----- | ---------------------------------------------------------------------- |
| `R`   | Running or in the run queue (a CPU hog such as `dd`).                  |
| `S`   | Sleeping, waiting for an event; wakes on a signal (`sleep`, a worker). |
| `D`   | Uninterruptible sleep, waiting for disk I/O; ignores signals.          |
| `T`   | Stopped (`Ctrl+Z` or `SIGSTOP`) until `SIGCONT`.                       |
| `Z`   | Zombie: ended, but the parent has not collected its exit code yet.     |

- `ps` shows %CPU as the **average over the whole lifetime** of the process; `top` shows the current value.
- `top`: header with load average, task counts and CPU split (`us`, `sy`, `id`, `wa`); `VIRT` = requested memory, `RES` = physical RAM used; keys `P` / `M` sort on CPU / memory, `1` per-CPU view, `k` kill, `q` quit.

#### 9.1.4 Load average

- `uptime` (Linux summary §4.3) shows three numbers: load over 1, 5 and 15 minutes. Linux counts processes in state **R and D**, so high load with low CPU use points at a disk or network bottleneck.
- Compare with the number of CPUs (`nproc`, `lscpu`): **load per CPU = load / CPUs**. Load 2 on 1 CPU = overloaded (one process waits); load 2 on 4 CPUs = half used, nobody waits. Sustained load per CPU above 1 = queuing.
- With CPU hogs running, the **1-minute** average climbs quickly towards the number of hogs; the 5 and 15 minute averages follow slowly because they average over a longer period.

#### 9.1.5 Signals

| Signal  | Nr  | Meaning                                                                 |
| ------- | --- | ----------------------------------------------------------------------- |
| SIGHUP  | 1   | Hangup; daemons re-read their configuration. Default action: terminate. |
| SIGINT  | 2   | `Ctrl+C`. Default action: terminate.                                    |
| SIGKILL | 9   | Forced kill by the **kernel**: cannot be caught, always works.          |
| SIGTERM | 15  | Polite request to stop. **Default of `kill`.**                          |
| SIGCONT | 18  | Continue a stopped process.                                             |
| SIGSTOP | 19  | Pause: cannot be caught.                                                |
| SIGTSTP | 20  | `Ctrl+Z`: suspend the foreground job.                                   |

```bash
kill 1234 ; kill -9 1234 ; kill -s STOP 1234 ; kill -l          # signal names and numbers: kill -l TERM = 15
pkill -TERM -x worker.sh          # by exact name; pkill -u newuser = everything of that user
killall nginx                     # all processes with that name
```

- A normal user can signal only **its own** processes; for other users you need `sudo` (`pkill -u newuser` also kills that user's SSH session).
- A **stopped (`T`) process does not react to SIGTERM** until it gets SIGCONT; SIGKILL always works. So a robust stop sends TERM, waits, then KILL (and CONT for a paused process).

#### 9.1.6 Job control

```bash
sleep 300 &        # start in the background
sleep 500          # ... Ctrl+Z suspends it (state Stopped)
jobs               # list jobs: Running / Stopped; + marks the default job, - the previous one
bg %3              # let job 3 run in the background
fg %1              # bring job 1 to the foreground (Ctrl+C stops it)
kill %2            # signal a job by its job number, not its PID
```

A background process started from a script has **no terminal**: `cat` reads end-of-file at once and `top` fails, so a watchdog only makes sense for programs that keep running.

#### 9.1.7 Priority

Nice value `-20` (highest priority) to `19` (lowest); default `0`. A normal user can only **raise** the nice value (lower priority); only root can go negative.

```bash
nice -n 10 ./backup.sh          # start with lower priority
sudo nice -n -10 ./task.sh      # higher priority (root only)
renice -n 5 -p 1234             # change a running process
```

#### 9.1.8 Script patterns for processes

```bash
# terminate.sh: SIGTERM, wait at most 10 s, then SIGKILL
pkill -TERM -x "$name"
seconds=0
while pgrep -x "$name" > /dev/null && [ "$seconds" -lt 10 ]; do sleep 1; seconds=$((seconds + 1)); done
pgrep -x "$name" > /dev/null && pkill -KILL -x "$name"

# watchdog (start.sh): restart a program when it is gone
while true; do
    pgrep -x "$name" > /dev/null || { "$name" & echo "$(date +%T) restarted, PID $!"; }
    sleep 3
done

# monitor.sh: loop as long as the PID exists
while ps -p "$pid" > /dev/null; do
    echo "$(date +%T) $(ps -o pid=,stat=,%cpu=,%mem=,etime=,comm= -p "$pid")"; sleep "$interval"
done

# load.sh: start N CPU hogs and stop only those
i=1; while [ "$i" -le "$count" ]; do yes > /dev/null & pids="$pids $!"; i=$((i + 1)); done
sleep 60; kill $pids                      # $pids unquoted on purpose: one PID per argument
```

- Do **not** use `killall yes`: it also kills hogs that are not yours.
- The watchdog with `pgrep -f` never restarts anything (it finds itself). With a name longer than 15 characters `pgrep -x` never finds the program, so a new copy starts every 3 seconds. `nap.sh` (does `sleep 10`) is restarted every 10 to 13 seconds.
- Check a command exists first: `command -v "$name" > /dev/null || exit 2`.

#### 9.1.9 Scheduling with `at` and `cron`

**`at`** runs a job **once**:

```bash
at 5pm < /home/user/bin/backup.sh       # from a file
at 8:30am tomorrow                      # interactive: type the commands, finish with Ctrl+D
atq                                     # list queued jobs
atrm 3                                  # remove job 3
```

**`cron`** runs jobs **repeatedly**. Each user has a crontab (`crontab -e` edit, `crontab -l` list); jobs run with that user's permissions (a root job needs root's crontab).

```
minute  hour  day-of-month  month  day-of-week  command
  0-59  0-23      1-31      1-12     0-6 (0 and 7 = Sunday)
```

| Operator | Meaning       | Example                         |
| -------- | ------------- | ------------------------------- |
| `*`      | Every value   | `* * * * *` = every minute      |
| `*/N`    | Every N units | `*/5 * * * *` = every 5 minutes |
| `a-b`    | Range         | `9-17` = hours 9 to 17          |
| `a,b`    | List          | `1,15` = the 1st and the 15th   |

Reading entries (exercise 12.9):

| Entry                                             | Runs                                                     |
| ------------------------------------------------- | -------------------------------------------------------- |
| `15 4 1 * * /root/backup.sh`                      | At 04:15 on the 1st of every month.                      |
| `* 2 * * 7 reboot`                                | **Every minute** from 02:00 to 02:59 on Sundays.         |
| `*/2 9-18 * * 1-6 /usr/bin/logger "Hello World!"` | Every 2 minutes from 09:00 to 18:58, Monday to Saturday. |
| `0 16 1 12 * tar -cf ~/backup_home.tar ~`         | At 16:00 on 1 December.                                  |

- System-wide crontabs (`/etc/crontab`, `/etc/cron.d/*`) have a **6th field: the user** (`0 2 * * * root /usr/libexec/stat-cron`).
- Logging: `/usr/bin/logger "text"` writes to the system log. Read it with `tail -n 15 /var/log/messages`, `journalctl -n` (last lines), `journalctl -t TAG` (by tag) or `journalctl -u crond`. Example: `*/5 * * * * /usr/bin/uptime | /usr/bin/logger -t UPTIME_CHECK`.
- Daily at the same time (e.g. `getWeatherData.sh`): `0 6 * * * /path/getWeatherData.sh`.

---

### 9.2 Software Management (chapter 13)

#### 9.2.1 Packages and repositories

- A package is made for **one distribution, one version and one architecture**. Install from your distribution's **repositories** (signed, with dependency handling) rather than from a downloaded file.
- A repository holds packages plus metadata. Its **GPG public key** lets the package manager check that the package comes from the real repository (authenticity) and was not altered (integrity).
- Repository definitions: RedHat `/etc/yum.repos.d/*.repo`; Debian `/etc/apt/sources.list` and `sources.list.d/`. AlmaLinux ships **BaseOS** (core system) and **AppStream** (applications, runtimes, databases).
- **EPEL** is a community repository (from Fedora) with extra software such as `htop`, `boxes`, `ShellCheck`. `sudo dnf install epel-release` adds its repo files, GPG key and enables it. Installing a package that adds a repository is common (Google Chrome does it too).

#### 9.2.2 Names and architecture

| Architecture       | In `.rpm` | In `.deb` | Found in                         |
| ------------------ | --------- | --------- | -------------------------------- |
| 64-bit Intel / AMD | `x86_64`  | `amd64`   | Most PCs and servers             |
| 64-bit ARM         | `aarch64` | `arm64`   | Apple Silicon Macs, Raspberry Pi |

- `uname -m` shows the architecture (other `uname` options: Linux summary §4.3). A VM has the **same architecture as your laptop**. `noarch` packages (scripts only) work everywhere.
- `dnf` picks the right architecture itself; with a downloaded file you must. A wrong architecture fails with a "Failed dependencies" error.
- Download from the command line: `curl -LO URL` (`-L` follows redirects, `-O` keeps the file name).

#### 9.2.3 Dependencies

A package can need other packages or libraries (`fail2ban` needs Python and `iptables`). The package manager reads the metadata and installs the missing ones automatically.

#### 9.2.4 `dnf`

| Task                                     | Command                                                                               |
| ---------------------------------------- | ------------------------------------------------------------------------------------- |
| Update everything / one package          | `sudo dnf update` / `sudo dnf update python3`                                         |
| Install / remove                         | `sudo dnf install git gcc` / `sudo dnf remove nmap` (removes unused dependencies too) |
| Installed packages                       | `dnf list installed` (count them: `dnf list installed \| tail -n+2 \| wc -l`)         |
| Available packages                       | `dnf list`                                                                            |
| Details, also if not installed           | `dnf info htop`                                                                       |
| Search names and descriptions            | `dnf search 'Interactive process viewer'`                                             |
| Past transactions                        | `dnf history` (raw log: `/var/log/dnf.log`)                                           |
| Repositories                             | `dnf repolist` (`dnf repolist all` shows disabled ones too)                           |
| Enable / disable a repo                  | `sudo dnf config-manager --set-enabled <repo>` / `--set-disabled <repo>`              |
| Install a local `.rpm` with dependencies | `sudo dnf install ./file.rpm` (the `./` is needed, or `dnf` searches the repos)       |

Installing needs root, so `sudo dnf`. A package such as `boxes` is only available after `epel-release` is installed.

#### 9.2.5 `rpm`

`rpm` is the low-level tool for `.rpm` files. It does **not** resolve dependencies.

| Task                                             | Command                                                           |
| ------------------------------------------------ | ----------------------------------------------------------------- |
| Install a file                                   | `sudo rpm -ivh file.rpm` (`v` verbose, `h` progress hashes)       |
| Remove                                           | `sudo rpm -e fastfetch` (the **package name**, not the file name) |
| Which package owns a file                        | `rpm -qf /usr/bin/fastfetch` → `fastfetch-2.72.0-1.x86_64`        |
| Info / file list of a file **before** installing | `rpm -qpi file.rpm` / `rpm -qpl file.rpm` (`-p` = package file)   |
| All installed packages                           | `rpm -qa`                                                         |

A standalone package like `fastfetch` adds **no repository**, so there are no updates through `dnf`: you download the new file yourself. `epel-release` is a package that adds a repo.

#### 9.2.6 RedHat versus Debian

| Aspect               | RPM-based (RHEL, Fedora, Alma, Rocky)         | DEB-based (Debian, Ubuntu, Mint)             |
| -------------------- | --------------------------------------------- | -------------------------------------------- |
| Package format       | `.rpm`                                        | `.deb`                                       |
| High-level manager   | `dnf` (legacy `yum`)                          | `apt` (legacy `apt-get`)                     |
| Repository config    | `/etc/yum.repos.d/*.repo`                     | `/etc/apt/sources.list`, `sources.list.d/`   |
| Install / remove     | `dnf install/remove <pkg>`                    | `apt install/remove <pkg>`                   |
| Low-level tool       | `rpm`                                         | `dpkg`                                       |
| Install a local file | `rpm -ivh file.rpm`, `dnf install ./file.rpm` | `dpkg -i file.deb`, `apt install ./file.deb` |
| List installed       | `rpm -qa`, `dnf list installed`               | `dpkg -l`, `apt list --installed`            |

---

### 9.3 Services and Daemons (chapter 14)

#### 9.3.1 Services and systemd

- A **daemon** waits in the background for events or network connections. Names end in `d`: `sshd`, `crond`, `httpd`, `cupsd`.
- **systemd** (PID 1) starts services in parallel, tracks their dependencies and restarts them when they crash. Everything is controlled with `systemctl`.

#### 9.3.2 Inspecting services

```bash
systemctl list-units --type=service --all    # UNIT, LOAD, ACTIVE (active/inactive), SUB (running/dead), DESCRIPTION
systemctl status sshd.service                # Loaded (file, enabled/disabled), Active (since when), Main PID, memory, last log lines
systemctl list-dependencies sshd.service     # what must be running first
```

| State                  | Meaning                                                    |
| ---------------------- | ---------------------------------------------------------- |
| `loaded`               | Unit file was read.                                        |
| `active` / `inactive`  | Running / stopped right now.                               |
| `enabled` / `disabled` | Starts at boot / does not.                                 |
| `static`               | Cannot be enabled; only starts when another unit needs it. |
| `failed`               | Crashed or failed to start.                                |

For scripts: `systemctl is-active sshd`, `is-enabled`, `is-failed`. `is-active --quiet httpd` prints nothing and returns exit code `0` when active, so it works directly in an `if`.

#### 9.3.3 Controlling services

All of these need root (`sudo`).

| Command                                    | Effect                                                                                                      |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `systemctl start` / `stop` / `restart`     | Now: start / stop / stop and start again.                                                                   |
| `systemctl reload`                         | Re-read the configuration without dropping connections.                                                     |
| `systemctl reload-or-restart`              | Reload if the service supports it, otherwise restart.                                                       |
| `systemctl enable` / `disable`             | Start at boot / do not.                                                                                     |
| `systemctl enable --now` / `disable --now` | Change the boot setting **and** start / stop it immediately.                                                |
| `systemctl mask` / `unmask`                | Link the unit to `/dev/null`: it cannot be started at all, not even by another service. `unmask` undoes it. |

Web server from the exercises (9.16):

```bash
sudo dnf install httpd -y
sudo systemctl enable --now httpd                  # start now and at boot
sudo firewall-cmd --permanent --add-service=http   # open the HTTP port
sudo firewall-cmd --reload
systemctl is-active --quiet httpd || fatal_error "httpd is not running"
```

The web root is `/var/www/html/`; the logs are in `/var/log/httpd/` (`access_log`, `error_log`).
