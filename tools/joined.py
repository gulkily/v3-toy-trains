#!/usr/bin/env python3
"""Join the train set's script files in the order index.html loads them, and compare with an earlier commit.

For a change that should only move code between files: every line that was added, removed or edited
is printed, and nothing else is. A line that only lost or gained leading spaces is counted, not printed.

    python3 tools/joined.py fc41d79          # against that commit
    python3 tools/joined.py main --quiet     # only the counts

The earlier commit may hold the code in index.html itself or in files that it names; both are read
the same way. Exit status 0 means no line differs, 1 means some do. Not part of the toy. Needs Python and Git.
"""
import argparse, collections, difflib, pathlib, re, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = re.compile(r'<script\s+src="([^"]+)"')
OURS = re.compile(r'^(?!vendor/)')   # the library in vendor/ is not the train set's own code


def script_lines(read):
    """The page's own script as (place, line) pairs. `read` gives a file's text by its path from the root."""
    page = read('index.html').split('\n')
    out = []
    inline = None
    for n, line in enumerate(page, 1):
        if inline is not None:
            if line.strip() == '</script>': inline = None
            else: out.append((f'index.html:{n}', line))
        elif line.strip() == '<script>':
            inline = n
        else:
            for src in SRC.findall(line):
                if OURS.match(src):
                    out += [(f'{src}:{k}', text) for k, text in enumerate(read(src).split('\n'), 1)]
    return out


def at_commit(rev):
    def read(path):
        return subprocess.run(['git', '-C', str(ROOT), 'show', f'{rev}:{path}'], capture_output=True, text=True, check=True).stdout
    return read


def here(path):
    return (ROOT / path).read_text()


def indent(line):
    return len(line) - len(line.lstrip(' '))


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('rev', help='the earlier commit to compare with')
    ap.add_argument('--quiet', action='store_true', help='only the counts')
    args = ap.parse_args()

    old, new = script_lines(at_commit(args.rev)), script_lines(here)
    # blank lines carry nothing and would only blur the matching
    old, new = [(p, l) for p, l in old if l.strip()], [(p, l) for p, l in new if l.strip()]
    match = difflib.SequenceMatcher(None, [l.strip() for _, l in old], [l.strip() for _, l in new], autojunk=False)

    removed, added, shifts, same = [], [], collections.Counter(), 0
    for op, a0, a1, b0, b1 in match.get_opcodes():
        if op == 'equal':
            for (_, was), (_, now) in zip(old[a0:a1], new[b0:b1]):
                shifts[indent(now) - indent(was)] += 1; same += 1
        else:
            removed += old[a0:a1]; added += new[b0:b1]

    if not args.quiet:
        for place, line in removed: print(f'- {place}  {line.strip()[:150]}')
        for place, line in added: print(f'+ {place}  {line.strip()[:150]}')
    print(f'{same} lines are the same. {len(removed)} removed, {len(added)} added.')
    for by, n in sorted(shifts.items()):
        if by: print(f'{n} of the same lines {"gained" if by > 0 else "lost"} {abs(by)} leading spaces.')
    sys.exit(1 if removed or added else 0)


if __name__ == '__main__':
    main()
