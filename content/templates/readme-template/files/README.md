# Acme

Acme turns CSV exports from your bank into categorized monthly reports you can open in any
spreadsheet.

![Acme's report view with spending grouped by category](docs/screenshot.png)

## Features

- Imports CSV exports from most European and US banks.
- Categorizes transactions with rules you can edit.
- Exports reports as CSV, XLSX or PDF.
- Runs locally. Your data never leaves your machine.

## Install

Acme needs Node.js 24 or later.

```bash
npm install --global acme-reports
```

## Usage

```bash
acme import ~/Downloads/statement.csv
acme report --month 2026-10 --format xlsx
```

The report is saved as `acme-2026-10.xlsx` in the current folder. Run `acme --help` for every
command and option.

## Configuration

Acme reads `~/.config/acme/config.toml`. Create it with `acme init`.

| Option | Default | Description |
| --- | --- | --- |
| `currency` | `EUR` | The currency reports use |
| `rules` | `~/.config/acme/rules.toml` | The file with categorization rules |
| `output` | `.` | The folder reports are saved to |

## Development

```bash
git clone https://github.com/acme/acme.git
cd acme
npm ci
npm test
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to propose a change.

## License

[MIT](LICENSE)
