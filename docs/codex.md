# Локальный Codex для Athletic System

Codex обнаруживает Skills из `.agents/skills/` при запуске в репозитории. Используйте отдельный профиль Athletic System для локальной конфигурации, пользовательских MCP, плагинов, авторизации и истории CLI. Профиль хранится в исключённом из Git `.codex-local/`. Системные и управляемые окружением Skills по-прежнему подчиняются правилам самого Codex. [Codex Skills](https://learn.chatgpt.com/docs/build-skills) · [Codex Configuration](https://learn.chatgpt.com/docs/config-file/config-advanced)

## Запуск

На Windows из корня проекта.

```powershell
.\scripts\codex-project.ps1
```

На Mac из корня проекта.

```sh
mkdir -p .codex-local && CODEX_HOME="$PWD/.codex-local" codex --no-daemon -C "$PWD"
```

Откройте новую сессию для проверки списка через `/skills` или вызовите нужный Skill по имени, например `$sport-app-ios-delivery`. При запросе авторизации войдите в выделенном профиле. У текущего комплекта Skills нет обязательных MCP и плагинов. Если они понадобятся позже, установите их через выделенный профиль или задайте серверы в конфигурации доверенного репозитория `.codex/config.toml`. [Codex MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

## Источники Skills

- `vercel-react-best-practices` и `web-design-guidelines` поставляются полными каталогами из Vercel `agent-skills` на [ревизии `5a37a6329fbad3666c3207392a6a7c0110e92efb`](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb). Первый каталог называется `react-best-practices` у Vercel и `vercel-react-best-practices` в Athletic System, в соответствии с полем `name`. Ревизию и содержимое обновляйте вместе в отдельном изменении.
- Семь Skills `sport-app-*` принадлежат этому репозиторию. Правила общие для всех участников в `AGENTS.md`, предметные процедуры — в соответствующем `SKILL.md`.
