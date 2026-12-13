# Kuendelea na kazi kwenye PC mpya (clone + resume commits)

## 0. Kwenye PC mpya (mara moja tu)
```bash
git --version                     # kama haipo: install Git for Windows / brew install git
node -v                           # Node 18+ (inapendekezwa 20)
git config --global user.name  "Jina Lako"
git config --global user.email "email-ya-github@example.com"
```

## 1. Clone repo
```bash
git clone https://github.com/<USERNAME>/<REPO>.git PORTFOLIO
cd PORTFOLIO
git branch -a            # angalia branches zote
git log --oneline -15    # angalia commits za mwisho zilizofika GitHub
```
Private repo? Tumia Personal Access Token (GitHub > Settings > Developer settings > Tokens)
badala ya password, au `gh auth login` (GitHub CLI), au SSH key.

## 2. Pata branch uliyokuwa unafanyia kazi
```bash
git fetch --all --prune
git switch <jina-la-branch>          # mfano: git switch develop
git pull --ff-only
```

## 3. Install na endesha
```bash
cd frontend && npm ci && npm run dev        # http://localhost:5173
cd ../backend && npm ci && cp .env.example .env   # jaza DB/Supabase/JWT keys, kisha: npm run dev
```
`.env` haipo GitHub (iko .gitignore) - nakili kwa mkono kutoka PC ya zamani.

## 4. MUHIMU: commits ambazo hazikupelekwa (unpushed) kwenye PC ya zamani
Clone inaleta tu kilichopo GitHub. Kama kwenye PC ya zamani ulifanya commit lakini hukufanya `git push`,
commits hizo ziko kwenye PC ile tu. Kwenye PC ya zamani (ikiwezekana kuiwasha):
```bash
git status                      # kuna mabadiliko ambayo hayajacommitiwa?
git log origin/<branch>..HEAD --oneline    # commits ambazo hazijapushiwa
git add -A && git commit -m "wip: save before switching PC"
git push -u origin <branch>
```
Kisha kwenye PC mpya: `git pull`.

Kama PC ya zamani haiwaki: nakili folda nzima ya project (ikiwemo `.git`) kwa flash/zip, kisha
ndani yake endesha `git push`. Folda ya `.git` ndiyo yenye historia yote.

## 5. Kuendelea kila siku
```bash
git switch -c feat/ui-official      # branch mpya kwa kazi hii
git add -A
git commit -m "feat(ui): official-site layout, compact type, fix modal scroll"
git push -u origin feat/ui-official
```
Kuchukua mabadiliko ya wengine/PC nyingine: `git pull --rebase`.

## 6. Kutumia zip ya mabadiliko hii (PORTFOLIO-changes.zip)
Toa zip ndani ya root ya repo yako (zinaandika juu ya faili zilezile), kisha:
```bash
git status && git diff --stat
cd frontend && npm run build && npm run check:design
git add -A && git commit -m "feat(ui): official-site layout + fix modal scroll/uploads"
git push
```

## Matatizo ya kawaida
- `fatal: not a git repository` -> uko nje ya folda ya repo; `cd PORTFOLIO` kwanza.
- `rejected (non-fast-forward)` -> `git pull --rebase` kisha `git push`.
- `Authentication failed` -> tumia token/`gh auth login`, si password ya GitHub.
- Branch haionekani -> `git fetch --all` kisha `git switch -t origin/<branch>`.
