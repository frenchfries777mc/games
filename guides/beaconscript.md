# BeaconScript(.bs) AI 학습용 자료

작성일 2026-11-29, 2026-12-12 갱신. 비콘폴 v0.8 build 274 기준.

## 0. 이 자료를 믿어도 되는 범위

- 문법과 한도는 비콘폴이 `.bs` 글을 읽을 때 쓰는 실제 읽기 코드(`games/beaconfall/mods.html`의 `parseScript`, 비콘폴의 "바로 적용"도 같은 코드를 씀)를 줄 단위로 읽고 정리했어요. 추측은 넣지 않았어요.
- 이 자료의 예제 82개(§12 10개 + §17 72개)는 같은 읽기 코드를 그대로 돌려서 오류 없이 통과하는 것을 확인했어요.
- 몇몇 한도는 코드의 Korean 주석에서 가져왔고, 그 경우 "주석" 이라고 적었어요.
- 이 자료는 "글이 문법상 맞는가"까지 확인한 것이에요. 실제 게임 안에서 각 줄이 어떤 모양으로 동작하는지는 코드 주석에 적힌 것만 옮겼고, 그 외는 적지 않았어요.
- 아이템 이름표(§14)는 `mods.html`에 들어 있는 429개예요. v0.7 패치 노트에 나오는 석탄·모터보트는 이 표에 없어서(검색해 확인함) 지금 읽기 코드로는 `coal` 같은 이름을 쓰면 "unknown item" 오류가 나요.

## 1. 한 장 요약

```
mod "이름"                      # 맨 위 이름(생략 가능). resource pack "이름" 도 있어요
on <이벤트>:                    # 이벤트 묶음 (들여쓰기 아래가 명령)
    <명령>
    if <조건>:                  # 조건 묶음, 아래에 들여쓰기
        <명령>
    else:                       # if 바로 밑, 같은 들여쓰기
        <명령>
define mob|item|ore|structure|world|biome "이름":
    base ...                    # 기존 것을 바탕으로 새로 만들기
```

- 줄마다 한 명령이에요. 한 줄 끝에 주석을 붙일 수 없어요(`say "x" # y` 는 오류). 주석은 `#` 으로 시작하는 줄만 돼요.
- 키워드는 영어이고 대소문자를 가리지 않아요(`ON JOIN:` 도 읽혀요). 몬스터·바이옴 id 도 읽을 때 소문자로 바꿔 줘요. 하지만 아이템 id 는 소문자만 돼요(`Iron` 은 `unknown item` 오류, `iron` 은 됨). 아이템은 한글 이름으로도 쓸 수 있어요.
- 오류 메시지는 `line N: ...` 영어로 나와요.

## 2. 글의 기본 규칙 (읽기 코드 기준)

| 규칙 | 내용 |
|---|---|
| 줄 | 빈 줄, `#` 으로 시작하는 줄은 건너뛰어요. |
| 들여쓰기 | 탭은 공백 4칸으로 쳐요. 같은 묶음 안에서는 같은 들여쓰기여야 하고, 다르면 `indent does not match the line above`. 맨 앞 줄(최상위)은 들여쓰기가 0이어야 해요(`this line should not be indented`). |
| 묶음 | 끝이 `:` 인 줄 바로 아래에 더 깊게 들여쓴 줄이 있어야 해요. 없으면 `nothing is written under this line`. |
| 깊이 | 묶음은 12단까지만 안으로 들어가요(`blocks are nested too deep`). |
| 이름표 | 모드 맨 앞 첫 줄이 `8-4-4-4-12` 모양의 uuid 한 줄이면 그 모드의 고유 번호로 읽어요. |
| 글자 | 큰따옴표 `"..."` 안의 글은 그대로예요. 따옴표 길이 한도는 명령마다 달라요(아래 표). |
| 변수 | 이름은 `a-z 0-9 _`, 1~20자. 반드시 `variable {이름}` 처럼 중괄호로 써야 해요(§7). |

## 3. 최상위 줄 (들여쓰기 0)

읽기 코드가 최상위에서 받는 줄은 아래가 전부예요. 그 밖의 줄은 `I don't understand 'xxx'. Start a line with: ...` 오류예요.

| 줄 | 설명 |
|---|---|
| `mod "이름"` / `resource pack "이름"` / `pack "이름"` | 이름 1~40자. |
| `mod_describtion: "설명"` (철자 그대로. `mod_description` 도 읽혀요) | 1~120자. 업로드할 때 설명칸을 미리 채워요. |
| `use_mod_uuid: <uuid>` | 다른 모드를 쓰겠다는 선언. 최대 5번. |
| `defined window "이름":` | 미리 만든 창(§9). 이름 1~30자, 최대 100개, 같은 이름 두 번 안 돼요. |
| `on ...:` | 이벤트(§4). |
| `every N seconds:` | 반복(§4). |
| `rename:` | 아래 줄에 `아이템id = "새 이름"` (이름 1~40자). |
| `disable collision of X` / `enable collision of X` | 부딪힘 끄기/켜기. X = `tree` `rock` `ore` `water` `block`(복수형·`stone` `sea` `ocean` 도 됨) 또는 아이템 id. |
| `publish_aliases:` | 별칭 만들기. `aliases_name: "%이름%"` 다음 줄에 `use_command:` 와 그 아래 명령. 최대 1000개. |
| `define <종류> "이름":` | §10. 최대 1000번. |
| `api potato` | 옛 문법이라 오류예요(`publish_aliases:` 를 쓰라고 안내). |

코드의 오류 문구에는 `set`, `remap` 도 최상위 후보로 나오지만, 이 버전의 읽기 코드에는 최상위 `set ...` / `remap ...` 줄을 받는 부분이 없어서 쓰면 오류가 나요(시험으로 확인함). `set <아이템> damage|speed|name ...` 은 이벤트 안(명령)에서만 돼요.

## 4. 이벤트: `on ...:` 와 `every`

### 4.1 모양이 정해진 이벤트

| 쓰는 법 | 언제 |
|---|---|
| `on world generate:` | 월드가 새로 만들어졌을 때만. 같은 모드로 이미 한 번 돌았거나, 플레이한 시간이 1초 이상 기록됐거나, 월드 시계가 게임 속 3일(2160초)을 넘은 월드에서는 돌지 않아요(b248). |
| `on game load:` | 게임을 켤 때마다. |
| `on sleep:` | 침대에 누울 때 (0.8, 대상 없음). |
| `on ride:` | 말을 탈 때 (0.8, 대상 없음). |
| `on open 설치물:` | 설치물(상자, 작업대 등)을 열 때 (0.8). |
| `on throw 아이템:` · `on shoot 아이템:` · `on pickup 아이템:` · `on smelt 아이템:` | 던질 때 · 쏠 때 · 주울 때 · 용광로 결과물을 꺼낼 때 (0.8). |
| `on world load:` | 월드를 불러올 때마다. 방장·혼자일 때만(주석). |
| `on join:` | 접속. |
| `on click:` / `on left_click:` / `on right_click:` | 클릭(`left click` 처럼 공백도 됨). |
| `on key "H" press:` | 키 누름. 키: `A`-`Z`, `0`-`9`, `F1`-`F12`, `Space`, `Control`(또는 `Ctrl`). 소문자 `"h"` 도 읽혀요. |
| `on key "H" or "J" press:` | 여러 키. 모두 같은 내용으로 읽혀요. |
| `on key "H" press cooldown 5 seconds:` | 쿨다운 0~3600초, 소수 둘째 자리까지. |
| `on day:` / `on night:` / `on travel:` | 낮이 될 때 / 밤이 될 때 / 이동할 때. |
| `on biome enter:` / `on biome change:` | 바이옴이 바뀔 때. 뒤에 바이옴을 붙이면(`on biome enter desert:`) 그 바이옴만. |
| `on command "이름":` | 채팅 명령. 이름 1~20자, 공백과 `/` 없이. |
| `on signal "이름":` | 다른 모드가 보낸 신호(`signal send`)를 받을 때. 이름 1~40자. |
| `on kill "내가 만든 몹":` | `define mob` 로 만든 몹을 잡았을 때(따옴표 1~20자). |
| `every 5 seconds:` | 5초마다. 정수 1~3600. `every %{변수}% seconds:` 로 변수에서 간격을 읽어요(값이 없으면 5초). |

### 4.2 일반 이벤트 `on <이벤트> [대상] [of 누구] [by 누구]:`

이벤트 이름(대소문자 무관): `eat`, `roll`, `interaction`(=`interact`), `quit`, `spawn`, `join`, `destroy`(=`break`), `damage`, `mine`, `chop`, `kill`, `craft`, `fish`, `place`, `die`(=`death`), `respawn`.

| 이벤트 | 뒤에 붙일 수 있는 대상 |
|---|---|
| `kill` | 몬스터 id 하나(§13). 예: `on kill wolf:` |
| `mine` | `stone` 또는 `rock` 만(그냥 `on mine:` 과 같은 뜻). 그 밖의 대상은 `'mine' does not take '...'` 오류. |
| `chop` | `tree` 또는 `wood` 만(그냥 `on chop:` 과 같은 뜻). |
| `place`, `eat`, `craft` | 아이템 id. |
| `break` / `destroy` | `tree` `wood` `rock` `stone` `iron` `gold` `copper` `zinc`(한글 `나무` `바위` `철광석` `금광석` `구리광석` `아연광석` 도 됨) 또는 아이템 id. |
| `interaction` | 아이템 id 또는 `[a-z0-9_]{1,30}` 모양의 이름. |
| `spawn` | 어떤 이름이든(그 이름의 것이 생길 때). |
| `roll`, `quit` | 대상 불가. |
| `fish`, `die`, `respawn`, `join`, `damage` | 대상 단어를 붙이면 오류예요(`does not take`). `of`/`by` 만 쓸 수 있어요. |

- 여러 대상을 `or` 로 이어요: `on eat bread or egg:`, `on kill wolf or snake:`(같은 이벤트면 뒤 단어는 대상으로 읽어요).
- `of 누구`: `player`, `monster`, `mob`, 또는 이름(따옴표 가능). 여러 개는 `or` 로 이어요(각 40자 이내). `interaction` 이벤트에서는 `of` 가 "상호작용하는 대상"이에요. 예: `on interaction of mailbox:`.
- `by 누구`: 최대 8명. 예: `on kill wolf by player:`.
- 알 수 없는 이벤트 이름은 가장 비슷한 이름을 `Did you mean '...'?` 로 알려 줘요.

## 5. 조건

조건은 `if ...:` 줄에 써요. `else:` 는 `if`(또는 `else if ...:`) 바로 아래, **같은 들여쓰기**에 써요. `else` 하나에는 `else` 가 또 올 수 없어요(`this if already has an else`).

| 조건 | 예 |
|---|---|
| 아이템 가짐 | `if has iron:` · `if has 3 iron:` · `if has "내 아이템":` |
| 손에 든 것 | `if iron in player_hand:` · `if not iron in player_hand:` |
| 키/클릭 | `if key "H" press:` · `if not key "H" press:` · `if click press:` · `if left_click press:` · `if right_click press:` |
| 변수 비교 | `if variable {n} >= 10:` · `if variable {n} is "abc":` (연산자 `>= <= != > < =  is  is not`) |
| 변수 있음 | `if {n} is set:` · `if {n} is not set:` · `if {n} is not set or 0:` (`or 숫자` 는 `is not set` 뒤에만) |
| 글 포함 | `if %player_name% contained "abc":` (왼쪽은 임의 글, 최대 100자) |
| 플레이어/월드 값 | `if player hp < 10:` — 숫자 값: `hp` `max hp` `x` `y` `z`, `day` `hour` `players`(월드). 글 값: `player biome is desert`, `player dimension is deep_void`, `player item is iron`, `player name is "Bob"`. 숫자 값은 오른쪽에 숫자 또는 `variable 이름`. 글 값은 `is` / `is not` 만. |
| 날씨/시간/가방 | `if weather is rain:`(`clear` `rain` `storm`) · `if time is not night:`(`day` `night`) · `if inventory is full:`(`full` `empty`) |
| 공격자/피해자 | `if %attacker% is player:` · `if %victim% is not player:` (`on damage` `on kill` 같은 곳) |
| 다른 모드 켜짐 | `if mod "이름":` · `if not mod "이름":` |
| 확률 | `chance 30%:` (0~100, 조건이 아니라 묶음 명령) |

- **or**: `if has iron or has gold:` (조건끼리 `or`).
- **and**: `if has iron and has gold:`. 최대 6개. 한 줄에서 `and` 와 `or` 를 섞으면 오류예요(`you can't mix and with or. Put an if under an if`). `else if` 에서도 같아요.
- 숫자 값에 `dimension` 은 `deep_void`(또는 `deepvoid`)만 쓸 수 있어요(다른 차원은 `else:` 로 처리).
- 알 수 없는 조건은 `I don't understand the condition '...'`.

- **전기 조건 (0.8)**: `if power is on within 10 from player:` 또는 `power is off`. 기준(`player`, 플레이어 이름, 몹 이름, 설치물 이름) 둘레 0~99999 안에 전기가 오는 전선·발전기가 있는지 봐요.
- **거리로 대상 고르기 (0.8)**: 명령의 `to` 대상에 `monster on distance 1...100 from player` 처럼 쓰면 기준에서 그 거리 안의 대상만 골라요(숫자는 100000까지).

## 6. 명령(동작) 전체 목록

숫자 한도는 읽기 코드의 값이에요. 이름 자리에 쓰는 아이템은 §14 의 id(소문자) 또는 한글 이름(공백은 있든 없든 됨, 예: `통나무 곡괭이`)이에요. 따옴표로 쓴 `"이름"` 은 `define item` 으로 만든 내 아이템을 뜻해요(1~20자).

### 6.1 아이템·플레이어

| 명령 | 한도/설명 |
|---|---|
| `give [N] <아이템> [to <누구>]` | N 1~9999. `to` 는 `player` `monster` `mob` 또는 이름(90자 이내). 내 아이템: `give 3 "My Item"`. |
| `give [N] <아이템> to player inventory [칸]` | 칸 1~7. 같은 모양으로 `from player inventory` 도 읽혀요. |
| `remove [N\|all] <아이템> from player inventory [칸]` | `clear` 도 `remove` 와 같아요. N 1~9999 또는 `all`. 모자라면 아무것도 안 빼요(코드 주석). |
| `heal player N` / `damage player N` | N 1~100. |
| `give effect <효과> N seconds [to <누구>]` | 효과: `speed` `strength` `defense` `regen` `haste` `breath` `night` `stun`. N 은 1~3자리 숫자(1~999). |
| `teleport player to spawn` · `teleport player to X Y` · `teleport <몬스터> to player` | X Y 는 정수. |
| `travel to main world` / `travel to world "이름"` | 이름 1~20자. |
| `title "글" [for N seconds]` | 글 1~60자, N 1~10(기본 3). |
| `say "글" [to <누구>]` / `chat "글" [to <누구>]` | 글 1~100자. `say` 와 `chat` 은 같아요. |
| `broadcast "글"` | 1~100자. |
| `play sound <이름> [to <누구>]` | 이름: `click` `hurt` `swing` `bow` `hit` `break`. |
| `play sound "이름"` | 업로드한 소리 파일(따옴표 1~40자). |
| `hud "글" [at 위치]` | 글 1~80자. 위치 기본 `top left`. 변수 값은 화면에서 계속 바뀌어요(코드 주석). |
| `hud clear [at 위치]` | 화면 글 지우기. |
| `ui "제목":` + 들여쓴 `text "글"` 줄들 | 제목 1~30자, 글 줄 최대 12개(각 1~80자). ui 안에는 `text` 만 써요. |
| `cancel event` | `on key` / `on click` 안에서 그 키·클릭으로 일어날 일을 막아요(주석). |

위치(`at`) 값: `top left` `top right` `bottom left` `bottom right` `center`.

### 6.2 흐름

| 명령 | 한도/설명 |
|---|---|
| `if ...:` / `else:` / `else if ...:` | §5. |
| `chance N%:` | N 0~100. |
| `loop N times:` | N 1~100000. |
| `every N seconds:` (명령 묶음 안) | N 은 1~4자리 숫자예요. 읽기 코드는 이 숫자를 저장하지 않고 안쪽 줄만 묶어요. |
| `wait N seconds` | N 0.1~3600(소수 둘째 자리). 나머지 줄을 N초 뒤에 이어서 실행하고, 같은 묶음 안에서만 이어져요(주석). |
| `stop` | 여기서 멈춤. |

### 6.3 변수 (§7 참고)

| 명령 | 설명 |
|---|---|
| `set variable {n} to 5` / `to "글"` | 숫자는 -999999999~999999999, 소수 3자리까지. 글은 0~40자. |
| `set variable {n} to variable {m}` | 복사. |
| `set variable {n} to random A to B` | A, B 는 -999999~999999. |
| `set variable {n} to length of variable {m}` | 글 길이. |
| `set variable {n} to player name` / `player uuid` | |
| `set variable {n} to distance player to nearest monster` | `nearest mob` 또는 몬스터 이름. |
| `set variable {n} to %player_location%` 식 | `%이름%` 3~30자(`a-z 0-9 _ '` 와 공백). 별칭을 켠 모드가 있어야 값이 읽혀요(주석). |
| `add N to variable {n}` / `subtract N from variable {n}` | N 은 숫자 또는 `variable {m}`. |
| `multiply variable {n} by N` / `divide variable {n} by N` | 0 으로 나누기 불가. |
| `append "글" to variable {n}` / `append variable {m} to variable {n}` | 글 1~100자. |
| `reset variable {n}` | |
| `{:이름::값:}` | 공유 변수에 값 쓰기(§7). |

### 6.4 월드·몹

| 명령 | 한도/설명 |
|---|---|
| `spawn <몬스터> [N times] [near spawn\|player]` | N 1~100. 내 몹: `spawn "Big Slime" 3 times`. |
| `kill all <몬스터\|"내 몹"\|monster\|mob> [in R blocks of player\|spawn]` | R 은 1~3자리 숫자. 호스트나 혼자일 때만(주석). `monster`/`mob` 은 보스를 뺀 모든 몬스터예요(`modMonEach` 코드). |
| `set <몬스터\|"내 몹"\|monster\|mob> hp N [in R blocks of player\|spawn]` | N 1~99999(R 은 1~3자리). 호스트나 혼자일 때만(주석). |
| `place <아이템> near spawn\|player` | |
| `remove tree\|rock in N blocks of spawn\|player` | N 1~60 (`trees` `rocks` 도 됨). |
| `remove all trees\|rocks\|ores\|structures` | 월드 전체. |
| `build "이름" [near spawn\|player \| at X Y]` | 이름 1~20자(내가 만든 structure). `X Y` 는 `~` 로 상대 좌표. |
| `generate tree\|rock\|iron\|gold\|copper\|zinc [좌표4개] [개수]` | 개수 1~20000(기본 20). 좌표 4개는 두 모서리(§6.5 와 같은 모양). |
| `generate island\|mountain\|forest [좌표4개]` | |
| `generate "이름" [좌표4개]` | 내 structure. |
| `generate <게임 구조물> [좌표4개]` | 구조물 id: §13. |
| `generate biome "이름" [N times]` | N 1~30. |
| `fill 좌표4개 to <무엇> ...` | §6.5. |
| `load 좌표4개` | 구역 불러오기. |
| `set time day\|night\|noon\|midnight\|sunrise\|sunset\|0-23` | 시각 값: day=8, night=21, noon=12, midnight=0, sunrise=6, sunset=18. |
| `set weather clear\|rain\|storm` | |
| `set <아이템> damage N` | N 0~100. |
| `set <아이템> speed N` | N 0.05~5 (공격 사이 초). |
| `set <아이템> name "새 이름"` | 1~40자. |
| `set recipe <아이템> to <재료> [N], <재료> [N], ...` | 재료 칸 합계 1~7, 각 N 1~7. |

### 6.5 `fill` (땅·블록 채우기)

`fill 좌표4개 to <무엇> [바이옴] [chance N%] [replace <것>]`

- 좌표 4개는 두 모서리예요(예: `fill 0 0 99 99 to land`). 각 좌표는 숫자 또는 `~숫자`(캠프 기준 상대)이고, 음수는 `~-255` 처럼 써요(코드 주석). 읽기 코드는 이 네 값의 축 이름을 따로 붙이지 않아요.
- 무엇: 지형 `land` `beach` `ocean` `hills` `mountain` `paint`, 광물/나무 `tree` `rock` `iron` `gold` `copper` `zinc`, 블록(아이템 id 또는 `"내 블록"`).
- 지형일 때 바이옴 단어를 뒤에 붙일 수 있어요(`fill 0 0 99 99 to land desert`). 바이옴 대신 `"내 바이옴"` 도 돼요. `paint` 는 바이옴이 꼭 필요해요(`fill 0 0 100 100 to paint "road"`).
- `chance N%` N 1~100. `replace ocean|water|land|beach|hills|mountain` 은 지형 채우기에서만. 블록 채우기에서는 `replace <블록>`(예: `to log replace stone`).
- 변수로 지정하는 변형: `chance %{변수}%`, `replace %{변수}%`, `to %{변수}%`, `fill %{p1}% %{p2}% land`(변수에 "x z" 두 점).

### 6.6 창·버튼

| 명령 | 설명 |
|---|---|
| `open window "이름"` | `defined window` 로 만든 창 열기. 창이 없으면 안 돼요(최상위에 먼저 정의). |
| `close window` | |
| `button "글" [at 위치]:` + 들여쓴 명령 | 글 1~20자. 위치 기본 `top right`. 화면 버튼. |
| `add button "글" [at 위치] [color "#rrggbb"]:` + 명령 | 열린 창에 버튼 추가. |
| `add input "글" into {n}` / `{:n:}` | 열린 창에 입력칸 추가. 글 1~30자. `{_n_}` 는 안 돼요. |
| `remove input "글"` / `remove button "글"` | 열린 창에서 제거. |

### 6.7 신호

- `signal send "이름" ["값"|변수] to mod "모드이름"` 또는 `to mod back`(보낸 모드로 되돌려 보냄). 이름 1~40자, 값 0~60자.
- `if signal receive "이름" into n run text replace "a" to m` 한 줄 형태.

### 6.8 화면 효과·카메라·스킨 (0.8)

- `show particles <종류> [개수] [to 대상]` 종류는 fire smoke spark heart snow magic leaf blood, 개수 1~100(기본 20).
- `shake screen <세기 1~10> [N seconds]` 흔들기. 초는 생략하면 0.5, 최대 10.
- `tint screen "#rrggbb" [N seconds]` 화면에 색 덮기. 0.2~30초(기본 2).
- `shoot projectile [fire|ice|venom|plain] [damage 0.5~100] [speed 60~600] [range 20~1000] [color "#rrggbb"]` 마우스 쪽(없으면 바라보는 쪽)으로 공격 발사. 기본 피해 5, 속도 240, 사거리 160. 이 형태가 아니면 `write it like  shoot projectile fire damage 6 speed 240 range 160 color "#ff6a3a"` 오류.
- `camera zoom <2~8> <N seconds>` · `camera look at <대상> <N seconds>` · `camera reset` 시간은 최대 60초.
- `set skin "이름"` / `set skin default` 모드가 정의한 스킨 입기(저장 안 됨).
- `heal <1~100> to 대상` · `damage <1~100> to 대상` 대상을 지정한 회복·피해.

## 7. 변수와 글 안에 넣는 값

| 쓰는 모양 | 뜻 |
|---|---|
| `variable {n}` | 이 월드 안의 변수. 이름 1~20자(`a-z 0-9 _`). 모드마다 따로 보관되고(주석: 다른 모드와 이름이 겹쳐도 괜찮아요) 월드 저장에 같이 들어가요. 모드 하나당 1000개까지. 숫자는 -1e9~1e9 로 잘리고 소수 셋째 자리까지, 글은 200자까지 저장돼요(`modVarSet`). |
| `variable {_n_}` | 이 이벤트 안에서만 쓰는 지역 변수(앞뒤 밑줄). |
| `variable {:n:}` | 모드끼리 공유하는 변수. 이름 1~17자. 로그인하지 않은 게스트가 바꾸면 "로그인해야 해요" 안내가 떠요. `set variable` 로 넣는 글은 40자까지, 같은 이름은 1초에 한 번만 서버로 보내요. |
| `{:이름::값:}` | 공유 변수에 값 쓰기(이벤트 안 한 줄). 이름 1~30자(모드 uuid 가 있으면 21자까지), 값 0~100자. |
| 글 안의 `{n}` | `say "합계 {n}"` 처럼 값이 들어가요. 없는 변수는 `0` 이 들어가요. `%{n}%` 도 같아요. |
| `%player's mod%` | 켜 놓은 모드 이름들. |
| `%이름%` | 별칭(`publish_aliases`)을 만든 모드를 켠 경우에만 값이 채워져요. |

- **중괄호를 빼먹으면 오류**: `add 1 to variable coins` → `write variables in braces, like variable {coins}`. 따옴표 밖에 `variable 이름` 이 보이면 오류예요.
- 문장 안(따옴표 안)의 `{n}` 은 따옴표 밖의 `variable {n}` 과 달리 그대로 글 속에 두면 돼요.

## 8. 아이템·몹 등을 가리키는 법

- 아이템: id(소문자) 또는 한글 이름. 알 수 없으면 `unknown item 'x'. Did you mean '...'?`.
- 내가 만든 아이템/몹/블록: `"이름"` 따옴표(1~20자).
- 몬스터: §13 의 id 만(대소문자는 상관없음). 아니면 `unknown monster`.


## 9. 창 (`defined window`)

최상위에 먼저 정의하고, 이벤트 안에서 `open window "이름"` 으로 열어요. 이벤트 안에서 창을 정의하는 줄(`window "..."`, `defined window` 들여쓰기)은 오류예요.

```
defined window "Shop":
    text "Welcome"                       # 글 1~200자, 창당 60줄
    input "Name" into {name}             # 입력칸 글 1~30자, 창당 20개. {name} 또는 {:name:} (밑줄 변수 불가)
    button "OK" at bottom right color "#2a8f5a":   # 글 1~20자, 창당 40개
        say "Clicked"
```

- 창 안에는 `text` `input` `button` 과 색 줄(0.8)만 쓸 수 있어요. 색 줄은 `background color "#rrggbb"`(바탕, 기본 #10161f), `border color "#rrggbb"`(테두리, 기본 #e9d9a4), `title color "#rrggbb"`(제목, 기본 #e9d9a4), `text color "#rrggbb"`(본문 글자) 네 가지이고 6자리 16진수만 돼요. 쓴 줄만 바뀌어요.
- 버튼의 `at` 은 위치 5가지, `color` 는 `"#rrggbb"`(생략 가능). 순서는 `at ... color ...`. 그 밖의 말이 끼면 오류.
- 버튼 아래 들여쓴 줄은 보통 명령 묶음이에요.

## 10. `define` — 새 몹·아이템·광물·구조물·월드·바이옴

`define <mob|item|ore|structure|world|biome> "이름":` (이름 1~20자) 아래에 한 단 더 들여쓴 줄을 써요.

### 10.1 공통과 필수

- mob, item, ore 는 `base <기존 것>` 이 꼭 있어야 해요. mob 의 base = 몬스터 id, ore 의 base = `iron` `gold` `copper` `zinc`, item 의 base = 아이템 id.
- mob 과 item 은 `image: "그림이름"` 이 꼭 있어요(폴더의 PNG 이름, 또는 게임 아이템/몹 이름).
- structure 는 `block` 줄이 1개 이상, world 는 `seed: 숫자` 가 꼭 있어요. biome 은 `base` 가 필수는 아니에요.

### 10.2 `define mob`

| 줄 | 한도 |
|---|---|
| `base <몬스터>` | 필수 |
| `image: "그림"` | |
| `hp N` · `dmg N` · `speed N` | 숫자(소수 가능) |
| `color "#rrggbb"` | |
| `drop <아이템> [최소] [최대]` | 최대 50줄. 개수를 생략하면 1. |
| `hostile: player, monster, wolf, "내 몹"` | 10개까지. 플레이어 말고 다른 몹에게도 적대하게 해요. |
| `rate N` | 1~1000 |
| 묶음 `spawn:` | 아래 표 |

`spawn:` 묶음 (mob 전용):

| 줄 | 한도 |
|---|---|
| `natural_spawnable: true\|false` | `yes`/`no` 도 됨. true 면 `biome:` 줄이 꼭 있어야 해요. |
| `biome: forest, desert` | 바이옴 id 를 쉼표로(§13). |
| `max_spawn_count: N` | 1~1000 |

옛 방식 `biome ...` / `max N` 을 `spawn:` 밖에 쓰면 `write biome under spawn:` 오류예요.

### 10.3 `define item`

| 줄 | 한도 |
|---|---|
| `base <아이템>` | 필수 |
| `image: "그림"` | 필수 |
| `recipe 재료 N, 재료 N, ...` | 재료 칸 합계 1~7, 각 N 1~7. |
| `makes N` | 1~999 |
| `eatable: true\|false` · `heal: N` | heal 0~16 (2 = 하트 한 칸) |
| `effect: <효과> [초]` · `held: <효과>` | 효과: `speed strength defense regen haste breath night`. 초 1~86400(기본 30). |
| `wearable: true\|false\|head\|chest\|legs\|feet\|bag` | |
| `add_inventory: 7\|14\|21\|28` | |
| `max_item_count: N` | 1~9999 |
| 묶음 `weapon:` | `weaponable`(bool) · `item_damage` 0~10000 · `item_attack_speed` 0.05~600 · `rune: fire\|ice\|venom\|life` |
| 묶음 `place:` | `placeable`(bool) · `placed_image: "그림"` · `destroy_time` 0.1~600 · `destroy_tool: -axe, -pickaxe, "내 아이템"` · 아래에 `interaction:` 한 번(그 밑에 명령) |
| 묶음 `tool:` | `toolable`(bool) · `max_damage` 0~100000 · `destroy_time` 0.1~600 · `quick_destroy_blocks: -axe, -pickaxe`(다음 줄들에 더 쓸 수도 있음) |

- `placeable`, `weapon`, `damage`, `cooldown`, `attack_speed` 를 묶음 밖에 쓰면 오류예요(해당 묶음 안에 쓰라고 안내).
- `placeable: true` 면 `placed_image:` 가 꼭 있어야 해요(없으면 `placeable: true needs a second image line` 오류).
- `weaponable: false` 면 그 아래의 `item_damage` 등은 효과가 없어요(코드가 지움). `placeable: false`, `toolable: false`, `natural_spawnable: false` 도 같아요.
- 묶음 이름과 종류가 맞아야 해요: `weapon:` `place:` `tool:` 은 item 아래, `spawn:` 은 mob 아래에서만 돼요.
- 옛 `damage N` / `cooldown N` / `attack_speed N` 한 줄(item)은 0~10000 / 0.05~600초로 읽혀요.

### 10.4 `define ore`

`base`(필수) · `color "#rrggbb"` · `drop <아이템> [최소] [최대]` · `biome 바이옴, 바이옴`(ore 는 **콜론 없이** 씀. `biome: forest` 는 `under define ore you can write...` 오류) · `chance 1~100`.

### 10.5 `define structure`

`block <아이템 또는 "내 블록"> X Y` — X, Y 는 -60~60 정수, 최대 2000줄. 만든 뒤 `build "이름"` 또는 `generate "이름"` 으로 놓아요.

### 10.6 `define world`

`seed: 숫자` (1~9자리).

### 10.7 `define biome`

| 줄 | 한도 |
|---|---|
| `base <바이옴>` | 바탕이 될 바이옴(§13) |
| `ground "#rrggbb"` · `sand "#rrggbb"` · `rock "#rrggbb"` | 색 |
| `mob <몬스터\|"내 몹"> [max N] [rate N]` | max/rate 1~1000 (기본 4 / 6) |
| `trees <바이옴>` 또는 `trees none` | 나무 모양을 어느 바이옴 것으로 |
| `music <이름>` | `spring summer autumn winter desert volcano jungle ice night battle rain storm` |
| `effect <효과>` | `speed strength defense regen haste breath night` |
| `structure "이름" [개수]` | 개수 1~50, 최대 50줄 |
| `size N` | 200~3000 |

### 10.x `define skin` (0.8)

`define skin "이름":` 아래에 `body: "#rrggbb"`(필수), `light`, `dark`, `hair`, `legs`, `skin_tone`(`"#rrggbb"`), `accessory: 이름`을 적어요. 이름 1~20자, 한 모드에 30개까지, 같은 이름 두 번은 오류. `light`·`dark`를 빼면 몸 색을 따라요. 장신구: bandana bearears cap catears chef crown feather flame goggles hardhat helm hood horns icecrown mask ninja smith straw tricorn turban wings wizhat. 입는 법은 `set skin "이름"`.

## 11. 자주 하는 실수와 고쳐 쓰는 법

| 틀린 글 | 오류 | 맞는 글 |
|---|---|---|
| `add 1 to variable coins` | `write variables in braces` | `add 1 to variable {coins}` |
| `give 1 Iron` | `unknown item 'Iron'. Did you mean 'iron'?` | `give 1 iron` |
| `spawn dragon` | `unknown monster 'dragon'` | §13 의 몬스터 id 만 |
| `on mine iron:` | `'mine' does not take 'iron'` | `on mine:` 또는 `on mine stone:` (광석은 `on break iron:`) |
| `if has iron and has gold or has copper:` | `you can't mix and with or` | 한 줄에 하나만. 필요하면 `if` 아래에 `if` |
| `say "x" # 주석` | `I don't understand 'say'` | 주석은 따로 한 줄(`# 주석`) |
| `title "x" for 20 seconds` | `title seconds must be 1 to 10` | 1~10 |
| `set sword_iron damage 200` | `damage must be 0 to 100` | 0~100 |
| `every 0 seconds:` | `every needs a whole number of seconds, 1 or more` | 1~3600 |
| `on join:` 아래가 비어 있음 | `nothing is written under this line` | 안쪽 줄 1개 이상 |
| 최상위 `set ...` | `I don't understand 'set'` | 이벤트 안에 쓰기 |
| `give 3 iron to player inventory 9` | `inventory slot must be 1 to 7` | 칸 1~7 |
| `open window "x"` 인데 창을 안 만듦 | 읽을 때는 통과하지만 열 창이 없음 | 최상위 `defined window "x":` 먼저 |

## 12. 예제 (모두 읽기 코드 통과 확인)

### 예 1. 접속하면 선물

```
mod "Welcome Gift"
mod_describtion: "Gives bread to new players"

on join:
    say "Welcome!"
    give 3 bread
    title "Hello" for 3 seconds
```

### 예 2. 돌 10개 캐면 알림 (변수)

```
mod "Stone Counter"

on mine stone:
    add 1 to variable {stones}
    if variable {stones} >= 10:
        say "You mined 10 stones!"
        reset variable {stones}
```

### 예 3. 밤/낮 이벤트와 몹

```
mod "Night Guard"

on night:
    broadcast "Night has fallen"
    spawn slime 3 times near player

on day:
    kill all slime
```

### 예 4. 키 + 쿨다운 + else

```
mod "Key Heal"

on key "H" press cooldown 5 seconds:
    if player hp < 10:
        heal player 5
        play sound click
    else:
        say "You are healthy"
```

### 예 5. 새 아이템과 새 몹 만들기

```
mod "Define Demo"

define item "Fire Sword":
    base sword_iron
    image: "sword_iron"
    recipe iron 3, stick 1
    weapon:
        weaponable: true
        item_damage: 12
        item_attack_speed: 0.6
        rune: fire

define mob "Big Slime":
    base slime
    image: "slime"
    hp 40
    dmg 3
    drop gold 1 3
    spawn:
        natural_spawnable: true
        biome: forest, desert
        max_spawn_count: 5
```

### 예 6. 창과 버튼

```
mod "Window Demo"

defined window "Shop":
    text "Welcome to the shop"
    button "Buy bread" at bottom right color "#2a8f5a":
        if has 2 gold:
            remove 2 gold from player inventory
            give 1 bread
        else:
            say "Not enough gold"

on key "B" press:
    open window "Shop"
```

### 예 7. 반복·변수·대기·화면 글

```
mod "Loop Demo"

on click:
    loop 3 times:
        add 1 to variable {n}
    say "Counted {n}"
    if {n} is set:
        wait 2 seconds
        hud "Clicks counted" at top left
```

### 예 8. or / and 조건과 확률

```
mod "Chain"

on kill wolf or snake:
    chance 30%:
        give 1 steak
    if player hp < 5 and inventory is not full:
        heal player 3
```

### 예 9. 지형 채우기와 새 바이옴

```
mod "Terrain"

on world generate:
    fill 0 0 99 99 to land
    generate island
    generate biome "Moon" 2 times

define biome "Moon":
    base desert
    ground: "#c8c8d0"
    size 800
```

### 예 10. 이름 바꾸기

```
mod "Rename"

rename:
    log = "Wood"
```

## 13. 이름 목록 (읽기 코드 안의 표)

- 몬스터 id (`spawn` `kill` `teleport` 등): `slime` `wolf` `scorpion` `spirit` `spider` `snake` `golem` `croc` `yeti` `bwolf` `bscorp` `bmagma` `bspider` `bsnake` `bgolem` `bcroc` `byeti` (앞 `b` = 보스).
- 바이옴 id: `start` `forest` `desert` `volcano` `jungle` `mesa` `rock` `mangrove` `ice`.
- 위치(`at`): `top left` `top right` `bottom left` `bottom right` `center`.
- 키: `A`-`Z` `0`-`9` `F1`-`F12` `Space` `Control`(`Ctrl`).
- 소리(`play sound`): `click` `hurt` `swing` `bow` `hit` `break`.
- 효과: `speed` `strength` `defense` `regen` `haste` `breath` `night` `stun` (`stun` 은 `give effect` 에만, define 의 effect/held 에는 `stun` 없음).
- 룬: `fire` `ice` `venom` `life`. 날씨: `clear` `rain` `storm`. 시각 이름: `day` `night` `noon` `midnight` `sunrise` `sunset`.
- 게임 구조물 id (`generate`): `village` `small_village` `fossil` `volcano` 와 `ruin_<바이옴>`, `mini_<바이옴>` (바이옴 9개 각각, 예: `ruin_desert`, `mini_ice`). 틀리면 가까운 이름을 알려 줘요.
- `define biome` 의 `music`: `spring summer autumn winter desert volcano jungle ice night battle rain storm`.
- `player` 조건의 글 값: `biome`(바이옴 id), `dimension`(`deep_void`), `item`(아이템 id), `name`.

## 14. 아이템 이름표 (429개: `id` = 한글 이름)

한글 이름은 공백을 빼고도 같은 것으로 읽어요(`통나무곡괭이`). id 는 소문자예요. 갑옷은 `ar_<부위>_<재질>_<1-3>` 꼴이에요(부위 helm/chest/legs/boots, 재질은 아래 표에 나온 것).

### 일반 아이템 (297개)

| id | 한글 이름 |
|---|---|
| `stick` | 나뭇가지 |
| `bench` | 작업대 |
| `sapling` | 묘목 |
| `log` | 통나무 |
| `plank` | 판자 |
| `stone` | 돌 |
| `iron` | 철 |
| `gold` | 금 |
| `copper` | 구리 |
| `rwood` | 강화목재 |
| `riron` | 강화철 |
| `rcopper` | 강화구리 |
| `rgold` | 강화금 |
| `pickaxe_log` | 통나무 곡괭이 |
| `pickaxe_stone` | 돌 곡괭이 |
| `pickaxe_rwood` | 강화목재 곡괭이 |
| `pickaxe_iron` | 철 곡괭이 |
| `pickaxe_copper` | 구리 곡괭이 |
| `pickaxe_riron` | 강화철 곡괭이 |
| `pickaxe_gold` | 금 곡괭이 |
| `pickaxe_rcopper` | 강화구리 곡괭이 |
| `pickaxe_rgold` | 강화금 곡괭이 |
| `axe_log` | 통나무 도끼 |
| `axe_stone` | 돌 도끼 |
| `axe_rwood` | 강화목재 도끼 |
| `axe_iron` | 철 도끼 |
| `axe_copper` | 구리 도끼 |
| `axe_riron` | 강화철 도끼 |
| `axe_gold` | 금 도끼 |
| `axe_rcopper` | 강화구리 도끼 |
| `axe_rgold` | 강화금 도끼 |
| `sword_log` | 통나무 장검 |
| `sword_stone` | 돌 장검 |
| `sword_rwood` | 강화목재 장검 |
| `sword_iron` | 철 장검 |
| `sword_copper` | 구리 장검 |
| `sword_riron` | 강화철 장검 |
| `sword_gold` | 금 장검 |
| `sword_rcopper` | 강화구리 장검 |
| `sword_rgold` | 강화금 장검 |
| `dagger_log` | 통나무 단검 |
| `dagger_stone` | 돌 단검 |
| `dagger_rwood` | 강화목재 단검 |
| `dagger_iron` | 철 단검 |
| `dagger_copper` | 구리 단검 |
| `dagger_riron` | 강화철 단검 |
| `dagger_gold` | 금 단검 |
| `dagger_rcopper` | 강화구리 단검 |
| `dagger_rgold` | 강화금 단검 |
| `hoe_log` | 통나무 괭이 |
| `hoe_stone` | 돌 괭이 |
| `hoe_rwood` | 강화목재 괭이 |
| `hoe_iron` | 철 괭이 |
| `hoe_copper` | 구리 괭이 |
| `hoe_riron` | 강화철 괭이 |
| `hoe_gold` | 금 괭이 |
| `hoe_rcopper` | 강화구리 괭이 |
| `hoe_rgold` | 강화금 괭이 |
| `rune_fire` | 화염의 룬 |
| `rune_ice` | 냉기의 룬 |
| `rune_venom` | 맹독의 룬 |
| `rune_life` | 생명의 룬 |
| `pot_heal` | 회복 물약 |
| `pot_swift` | 질풍 물약 |
| `pot_might` | 괴력 물약 |
| `pot_guard` | 철벽 물약 |
| `pot_night` | 야시 물약 |
| `pot_breath` | 숨결 물약 |
| `alchemy` | 연금솥 |
| `runetable` | 룬 제단 |
| `trap` | 덫 |
| `hut` | 주민의 집 |
| `balloon` | 열기구 |
| `diving` | 잠수 장비 |
| `pearl` | 진주 |
| `coral` | 산호 |
| `stall` | 가판대 |
| `mailbox` | 우체통 |
| `gpil` | 대형 기둥 |
| `arch` | 아치문 |
| `spire` | 첨탑 |
| `monument` | 방명록 비석 |
| `feller_log` | 통나무 벌목기 |
| `feller_stone` | 돌 벌목기 |
| `feller_rwood` | 강화목재 벌목기 |
| `feller_iron` | 철 벌목기 |
| `feller_copper` | 구리 벌목기 |
| `feller_riron` | 강화철 벌목기 |
| `feller_gold` | 금 벌목기 |
| `feller_rcopper` | 강화구리 벌목기 |
| `feller_rgold` | 강화금 벌목기 |
| `miner_log` | 통나무 채광기 |
| `miner_stone` | 돌 채광기 |
| `miner_rwood` | 강화목재 채광기 |
| `miner_iron` | 철 채광기 |
| `miner_copper` | 구리 채광기 |
| `miner_riron` | 강화철 채광기 |
| `miner_gold` | 금 채광기 |
| `miner_rcopper` | 강화구리 채광기 |
| `miner_rgold` | 강화금 채광기 |
| `bread` | 빵 |
| `baked_potato` | 구운 감자 |
| `popcorn` | 팝콘 |
| `stew` | 스튜 |
| `egg` | 달걀 |
| `fried_egg` | 달걀프라이 |
| `milk` | 우유 |
| `raw_meat` | 생고기 |
| `steak` | 구운 고기 |
| `iron_ingot` | 철 주괴 |
| `copper_ingot` | 구리 주괴 |
| `gold_ingot` | 금 주괴 |
| `boat` | 보트 |
| `armorbench` | 갑옷제작대 |
| `leaf` | 나뭇잎 |
| `feather` | 깃털 |
| `thread` | 실 |
| `rod_log` | 통나무 낚싯대 |
| `rod_stone` | 돌 낚싯대 |
| `rod_rwood` | 강화목재 낚싯대 |
| `rod_iron` | 철 낚싯대 |
| `rod_copper` | 구리 낚싯대 |
| `rod_riron` | 강화철 낚싯대 |
| `rod_gold` | 금 낚싯대 |
| `rod_rcopper` | 강화구리 낚싯대 |
| `rod_rgold` | 강화금 낚싯대 |
| `bow_log` | 통나무 활 |
| `bow_stone` | 돌 활 |
| `bow_rwood` | 강화목재 활 |
| `bow_iron` | 철 활 |
| `bow_copper` | 구리 활 |
| `bow_riron` | 강화철 활 |
| `bow_gold` | 금 활 |
| `bow_rcopper` | 강화구리 활 |
| `bow_rgold` | 강화금 활 |
| `arrow_f` | 깃털 화살 |
| `arrow` | 화살 |
| `anchovy` | 멸치 |
| `mackerel` | 고등어 |
| `seabream` | 도미 |
| `flounder` | 광어 |
| `tuna` | 참치 |
| `pufferfish` | 복어 |
| `marlin` | 청새치 |
| `crucian` | 붕어 |
| `minnow` | 피라미 |
| `trout` | 송어 |
| `catfish` | 메기 |
| `carp` | 잉어 |
| `sturgeon` | 철갑상어 |
| `goldcarp` | 황금 잉어 |
| `grilled_fish` | 구운 생선 |
| `hammer_log` | 통나무 망치 |
| `hammer_stone` | 돌 망치 |
| `hammer_rwood` | 강화목재 망치 |
| `hammer_iron` | 철 망치 |
| `hammer_copper` | 구리 망치 |
| `hammer_riron` | 강화철 망치 |
| `hammer_gold` | 금 망치 |
| `hammer_rcopper` | 강화구리 망치 |
| `hammer_rgold` | 강화금 망치 |
| `riron_plate` | 강화철판 |
| `anvil` | 모루 |
| `slime` | 슬라임 |
| `snake_fang` | 뱀의 송곳니 |
| `leather` | 가죽 |
| `bone` | 뼈다귀 |
| `ash` | 잿가루 |
| `glue` | 접착제 |
| `frost` | 서리 조각 |
| `cactus_fiber` | 선인장 섬유 |
| `rubber` | 고무 |
| `mangrove_root` | 맹그로브 뿌리 |
| `resin` | 송진 |
| `clay` | 점토 |
| `obsidian` | 화산석 |
| `crystal` | 수정 |
| `cactus_juice` | 선인장 즙 |
| `fire_potion` | 내화 물약 |
| `antidote` | 해독제 |
| `torch` | 횃불 |
| `brick` | 벽돌 |
| `conveyor` | 컨베이어 벨트 |
| `paper` | 종이 |
| `compass` | 나침반 |
| `island_map` | 섬 지도 |
| `bag` | 아이템 가방 |
| `trash` | 쓰레기통 |
| `circuit` | 회로조각 |
| `sorter` | 분류기 |
| `rcopper_plate` | 강화구리판 |
| `rgold_plate` | 강화금판 |
| `circuit_device` | 회로장치 |
| `bell` | 종 |
| `rsd` | 원격신호장치 |
| `gauge` | 측정기 |
| `controller` | 제어장치 |
| `zinc` | 아연 |
| `zinc_ingot` | 아연 주괴 |
| `obsidian_ingot` | 화산석 주괴 |
| `rzinc` | 강화아연 |
| `rzinc_plate` | 강화아연판 |
| `brass` | 황동 |
| `brass_plate` | 강화황동판 |
| `rgold_c` | 압축된 강화금 |
| `rgold_cp` | 압축된 강화금판 |
| `rcopper_c` | 압축된 강화구리 |
| `rcopper_cp` | 압축된 강화구리판 |
| `riron_c` | 압축된 강화철 |
| `riron_cp` | 압축된 강화철판 |
| `brass_c` | 압축된 강화황동 |
| `brass_cp` | 압축된 강화황동판 |
| `circuit_crystal` | 회로 결정체 |
| `ult_signal` | 초장거리 신호 장치 |
| `wave_device` | 파동음파장치 |
| `beacon` | 신호기 |
| `crafter` | 자동제작장치 |
| `relay` | 신호중계기 |
| `gear` | 톱니바퀴 |
| `clock` | 시계 |
| `tele` | 시공간이동장치 |
| `port` | 화물항 |
| `guard` | 경비초소 |
| `coin` | 동전 |
| `flag` | 깃발 |
| `rstone` | 강화석재 |
| `sbrick` | 석재벽돌 |
| `bwall` | 나무 벽 |
| `bwin` | 창문 벽 |
| `aquarium` | 수족관 |
| `horse` | 말 |
| `cart` | 수레 |
| `tradepost` | 교역소 |
| `door` | 문 |
| `roof` | 지붕 |
| `carpet` | 카펫 |
| `table` | 탁자 |
| `chair` | 의자 |
| `shelf` | 책장 |
| `bucket` | 양동이 |
| `bucket_w` | 물 양동이 |
| `fence` | 울타리 |
| `oven` | 화덕 |
| `furnace` | 용광로 |
| `wheat_seed` | 밀 씨앗 |
| `potato` | 감자 |
| `corn` | 옥수수 |
| `bed` | 침대 |
| `chest` | 보관함 |
| `rl_bwolf` | 늑대왕의 유물 |
| `rl_bscorp` | 전갈의 유물 |
| `rl_bmagma` | 불꽃 거인의 유물 |
| `rl_bspider` | 거미 여왕의 유물 |
| `rl_bsnake` | 모래뱀의 유물 |
| `rl_bgolem` | 바위 거인의 유물 |
| `rl_bcroc` | 악어왕의 유물 |
| `rl_byeti` | 대설인의 유물 |
| `void_essence` | 공허의 정수 |
| `vkey_a` | 공허의 열쇠 · 동 |
| `vkey_b` | 공허의 열쇠 · 서 |
| `voidcore` | 공허의 핵 |
| `pot` | 냄비 |
| `seafood_stew` | 해물탕 |
| `feast` | 정찬 |
| `marlin_dish` | 청새치 요리 |
| `goldcarp_dish` | 황금 잉어 요리 |
| `wheat` | 밀 |
| `hammock` | 해먹 |
| `fishtrap` | 통발 |
| `dinoskel` | 공룡 골격 전시 |
| `soulwisp` | 혼불 등 |
| `dino_bone` | 공룡 뼈 조각 |
| `rail` | 선로 |
| `train` | 기차 |
| `banner` | 장식 깃발 |
| `station` | 기차 정거장 |
| `void_ingot` | 공허석 주괴 |
| `void_ore` | 공허석 |
| `sigtower` | 지도 신호탑 |
| `repel` | 몬스터 퇴치기 |
| `recall` | 귀환 신호기 |
| `rchest` | 원격 상자 |
| `lbench` | 연결 제작대 |
| `oredet` | 광석 탐지기 |
| `tgate` | 통행문 |
| `sofa` | 소파 |
| `lamp` | 스탠드 등 |
| `frame` | 액자 |
| `mirror` | 거울 |
| `straw` | 밀짚 |
| `gunpowder` | 화약 |
| `bomb` | 폭탄 |
| `shield` | 방패 |
| `void_glass` | 공허 유리 |
| `void_lantern` | 공허 랜턴 |
| `void_fruit` | 공허 열매 |
| `autofurnace` | 자동 용광로 |

### 갑옷 (132개)

재질: `leather`, `iron`, `copper`, `riron`, `gold`, `rcopper`, `rgold`, `crystal`, `obsidian`, `frost`, `voidstone`. 11재질 × 4부위(helm 헬멧, chest 흉갑, legs 각반, boots 신발) × 단계 1·2·3 = 132개가 전부 있어요. 한글 이름은 `<재질> <부위> ★`(★ 개수가 단계) 모양이에요(예: `ar_helm_iron_2` = 철 헬멧 ★★).


## 15. 이 자료의 한계 (모르는 것)

- 이 자료는 읽기 코드가 받아 주는 글을 정리한 거예요. 각 명령이 게임 안에서 정확히 어떻게 동작하는지(예: `damage player` 가 하트 몇 칸인지)는 코드 주석에 적힌 것 말고는 확인하지 않았어요.
- 아이템 이름표는 읽기 코드 안의 429개 표예요. 게임에는 더 있을 수 있어요(v0.7 노트의 석탄·모터보트는 이 표에 없어요).
- 최상위 `set ...` / `remap ...` 은 오류 문구에는 나오지만 이 버전에서는 읽히지 않아요(시험으로 확인).
- Fry Code(코드 편집기)의 BeaconScript 검사(`code/langs.js`)는 이 읽기 코드를 본떠 만든 별도 검사기예요. 둘이 줄 단위로 같은지는 이번에 맞춰 보지 않았어요. 어긋나면 비콘폴의 읽기 코드가 기준이에요.
- 예제 파일 모음(실제 모드): `/mnt/project-files/beaconfall/mods/` (potato-api 등). 이 중 `potato-api-new.bs` 는 `if player day ...` 줄 때문에 지금 읽기 코드에서 오류가 나요(`player day` 는 쓸 수 없음, 월드 값은 `world day`).

## 16. 출처

- 읽기 코드: `games` 저장소 `beaconfall/mods.html` 의 `parseScript`(약 332~777줄), 아이템 표 `ITEMN`.
- 이벤트·변수·글 치환: `beaconfall/BEACONFALL-v0.8.html` 의 `modEvent`, `modVars`, `modVarSet`, `modTxt`, `modMonEach`, `modGen`, `modWorldLoad`.
- 확인 방법: 읽기 코드를 그대로 가져와 예제와 오류 사례를 돌려 봤어요(예제 82개 통과, 위 §11 오류 문구는 실제 출력).

## 17. 추가 예제 72개 (모두 읽기 코드 통과 확인)

### 17-1. 접속할 때 환영 글과 타이틀

```
mod "Welcome Pack"
mod_describtion: "Welcome message and starter items"

on join:
    title "Welcome!" for 3 seconds
    say "Have fun on the island"
    give 5 bread
    give 1 pickaxe_log
```

### 17-2. 나갈 때 / 죽을 때 / 다시 살아날 때

```
mod "Life Events"

on quit:
    broadcast "Someone left the island"

on die:
    say "You died. Take it easy."

on respawn:
    give 1 bread
    heal player 10
```

### 17-3. 나무를 벨 때마다 막대기

```
mod "Chop Bonus"

on chop:
    chance 25%:
        give 1 stick
        say "Lucky stick!"
```

### 17-4. 돌 캘 때 횟수 세기

```
mod "Rock Counter"

on mine stone:
    add 1 to variable {rocks}
    hud "Rocks: {rocks}" at top left
```

### 17-5. 철광석을 부술 때 보너스 (광석은 break 로)

```
mod "Iron Bonus"

on break iron:
    give 1 iron
    say "Bonus iron!"
```

### 17-6. 늑대를 잡으면 고기

```
mod "Wolf Hunter"

on kill wolf:
    give 2 raw_meat
    add 1 to variable {wolves}
    say "Wolves hunted: {wolves}"
```

### 17-7. 플레이어가 잡았을 때만 (by)

```
mod "Player Kills"

on kill slime or wolf by player:
    give 1 coin
```

### 17-8. 빵이나 달걀을 먹으면 체력

```
mod "Snack Heal"

on eat bread or egg:
    heal player 5
    say "Yum!"
```

### 17-9. 아이템을 만들 때 (craft)

```
mod "Craft Reward"

on craft sword_iron:
    say "You crafted an iron sword!"
    give effect strength 30 seconds
```

### 17-10. 작업대를 놓을 때 (place)

```
mod "Bench Placed"

on place bench:
    say "Nice workshop"
```

### 17-11. 낚시할 때

```
mod "Fishing Joy"

on fish:
    chance 10%:
        give 1 pearl
        title "A pearl!" for 2 seconds
```

### 17-12. 피해를 입을 때 (공격자가 플레이어가 아닐 때만)

```
mod "Fall Guard"

on damage:
    if %attacker% is not player:
        heal player 1
```

### 17-13. 우체통 상호작용 (interaction of)

```
mod "Mailbox Talk"

on interaction of mailbox:
    say "You have no new mail"
```

### 17-14. 몹이 생길 때 (spawn)

```
mod "Spawn Watch"

on spawn slime:
    add 1 to variable {slimes}
```

### 17-15. 한 번 누르면 속도, 쿨다운 10초

```
mod "Speed Key"

on key "F" press cooldown 10 seconds:
    give effect speed 15 seconds
    play sound swing
```

### 17-16. 여러 키에 같은 동작

```
mod "Two Keys"

on key "H" or "G" press:
    heal player 2
```

### 17-17. 클릭할 때 / 왼쪽·오른쪽 클릭

```
mod "Clicks"

on left_click:
    add 1 to variable {left}

on right_click:
    add 1 to variable {right}
    hud "L {left} / R {right}" at bottom left
```

### 17-18. 키 입력을 막기 (cancel event)

```
mod "Block Key"

on key "Q" press:
    cancel event
    say "Q is disabled"
```

### 17-19. 5초마다 체력 회복 (every)

```
mod "Slow Regen"

every 5 seconds:
    if player hp < 20:
        heal player 1
```

### 17-20. 변수로 반복 간격 정하기

```
mod "Variable Timer"

on join:
    set variable {gap} to 10

every %{gap}% seconds:
    say "Ten seconds passed"
```

### 17-21. 밤이 되면 몹, 낮이 되면 정리

```
mod "Night Wave"

on night:
    title "Night" for 2 seconds
    spawn wolf 2 times near player

on day:
    kill all wolf
    say "Sunrise"
```

### 17-22. 바이옴에 들어갈 때

```
mod "Biome Welcome"

on biome enter desert:
    say "It is hot here"
    give effect speed 10 seconds

on biome enter ice:
    say "Brr"
    give effect defense 10 seconds
```

### 17-23. 채팅 명령 on command

```
mod "Heal Command"

on command "heal":
    heal player 10
    say "Healed"

on command "home":
    teleport player to spawn
```

### 17-24. 월드를 새로 만들 때 한 번만

```
mod "Starter Island"

on world generate:
    generate tree 0 0 60 60 30
    generate rock 0 0 60 60 10
    generate iron 0 0 60 60 5
```

### 17-25. 게임을 켤 때마다 / 월드를 불러올 때마다

```
mod "Load Hooks"

on game load:
    say "Game started"

on world load:
    say "World loaded"
```

### 17-26. else if 와 else

```
mod "Hp Check"

on key "K" press:
    if player hp < 5:
        say "Danger!"
    else if player hp < 15:
        say "Careful"
    else:
        say "Healthy"
```

### 17-27. 가진 것 확인 (has)

```
mod "Gold Shop"

on key "G" press:
    if has 3 gold:
        remove 3 gold from player inventory
        give 1 ar_helm_gold_1
        say "Bought a helmet"
    else:
        say "You need 3 gold"
```

### 17-28. 손에 든 것 확인

```
mod "Hand Check"

on right_click:
    if sword_iron in player_hand:
        say "You hold an iron sword"
    if not pickaxe_iron in player_hand:
        say "No iron pickaxe in hand"
```

### 17-29. and 조건 (최대 6개)

```
mod "And Demo"

on key "L" press:
    if has iron and has gold and inventory is not full:
        say "All conditions met"
```

### 17-30. or 조건

```
mod "Or Demo"

on key "L" press:
    if has iron or has copper or has gold:
        say "You have a metal"
```

### 17-31. 날씨·시간·가방 조건

```
mod "Condition Mix"

on key "T" press:
    if weather is rain:
        say "It rains"
    if time is night:
        say "It is night"
    if inventory is full:
        say "Bag is full"
```

### 17-32. 위치·바이옴·이름 조건

```
mod "Player Info"

on key "I" press:
    if player biome is forest:
        say "Forest"
    if player name is "Bob":
        say "Hi Bob"
    if player x >= 100:
        say "Far east"
    if world day >= 5:
        say "Day five or later"
```

### 17-33. 변수 비교와 있음/없음

```
mod "Var Check"

on key "V" press:
    if {score} is not set:
        set variable {score} to 0
    add 1 to variable {score}
    if variable {score} >= 3:
        say "Three or more"
    if variable {name} is "Bob":
        say "Hi Bob"
```

### 17-34. 변수 계산 (더하기·빼기·곱하기·나누기)

```
mod "Math Vars"

on join:
    set variable {a} to 10
    set variable {b} to 4
    add variable {b} to variable {a}
    multiply variable {a} by 2
    subtract 3 from variable {a}
    divide variable {a} by 5
    say "Result {a}"
```

### 17-35. 랜덤 값과 글 이어 붙이기

```
mod "Dice"

on key "R" press:
    set variable {roll} to random 1 to 6
    set variable {text} to "You rolled "
    append variable {roll} to variable {text}
    say "{text}"
```

### 17-36. 지역 변수 {_이름_} 와 공유 변수 {:이름:}

```
mod "Local And Shared"

on join:
    set variable {_temp_} to 5
    add 1 to variable {_temp_}
    add 1 to variable {:visits:}
    say "Shared visits {:visits:}"
```

### 17-37. loop 와 wait

```
mod "Countdown"

on key "C" press:
    loop 3 times:
        say "Tick"
        wait 1 seconds
    say "Done"
```

### 17-38. stop 으로 멈추기

```
mod "Stop Demo"

on key "X" press:
    if inventory is full:
        say "Bag is full, stopping"
        stop
    give 1 bread
```

### 17-39. 아이템을 칸에 넣고 빼기

```
mod "Slots"

on join:
    give 3 bread to player inventory 1
    give 1 torch to player inventory 2

on key "Z" press:
    remove all bread from player inventory
    remove 1 torch from player inventory 2
```

### 17-40. 효과·소리·방송

```
mod "Effects"

on key "E" press:
    give effect regen 20 seconds
    play sound click
    broadcast "A player used a power"
```

### 17-41. 시간과 날씨 바꾸기

```
mod "Weather Control"

on command "day":
    set time day

on command "rain":
    set weather rain

on command "noon":
    set time noon
```

### 17-42. 순간이동과 차원 이동

```
mod "Teleports"

on command "spawn":
    teleport player to spawn

on command "far":
    teleport player to 100 100

on command "main":
    travel to main world
```

### 17-43. 몹 소환·정리·체력 바꾸기

```
mod "Mob Control"

on key "M" press:
    spawn slime 5 times near player
    set slime hp 3 in 30 blocks of player

on key "N" press:
    kill all slime in 30 blocks of player
```

### 17-44. 블록·지형 채우기 (fill)

```
mod "Fill Demo"

on world generate:
    fill 0 0 20 20 to land
    fill 30 30 50 50 to ocean chance 50%
    fill 0 0 9 9 to plank
    fill 10 10 19 19 to land desert
```

### 17-45. 섬·산·숲 만들기와 정리 (generate / remove)

```
mod "Make Land"

on world generate:
    generate island
    generate mountain 20 20 60 60
    generate forest
    remove all structures
```

### 17-46. 게임 구조물 만들기

```
mod "Ruins"

on world generate:
    generate village
    generate ruin_desert
    generate mini_forest
```

### 17-47. 화면 글(hud)과 지우기

```
mod "Hud Demo"

on join:
    hud "Welcome" at top left
    hud "Score {score}" at top right

on key "U" press:
    hud clear
```

### 17-48. ui 창 (글만 보이는 안내 창)

```
mod "Help Window"

on key "P" press:
    ui "Help":
        text "WASD to move"
        text "Click to attack"
        text "E to open the bag"
```

### 17-49. defined window: 입력칸과 버튼

```
mod "Name Window"

defined window "Hello":
    text "Type your name"
    input "Name" into {name}
    button "OK" at bottom right color "#2a8f5a":
        say "Hello {name}"
        close window

on key "O" press:
    open window "Hello"
```

### 17-50. 열린 창에 버튼 더하기 / 빼기

```
mod "Dynamic Window"

defined window "Menu":
    text "Menu"

on key "Y" press:
    open window "Menu"
    add button "Heal" at bottom left:
        heal player 5
    add input "Note" into {note}

on key "J" press:
    remove button "Heal"
    close window
```

### 17-51. 화면 버튼 (button)

```
mod "Screen Button"

on join:
    button "Heal me" at top right:
        heal player 5
```

### 17-52. 아이템 이름·성질 바꾸기 (rename / set)

```
mod "Balance"

rename:
    log = "Tree Log"
    bread = "Fresh Bread"

on game load:
    set sword_iron damage 15
    set sword_iron speed 0.8
    set sword_iron name "Iron Blade"
    set recipe sword_iron to iron 3, stick 1
```

### 17-53. 부딪힘 끄기 / 켜기

```
mod "Walk Through"

disable collision of tree
enable collision of rock

on key "W" press:
    say "Trees do not block you"
```

### 17-54. 새 몹 만들기: 드롭과 자연 소환

```
mod "Mob Pack"

define mob "Sand Slime":
    base slime
    image: "slime"
    hp 30
    dmg 2
    speed 1.2
    color "#e0c070"
    drop gold 1 2
    drop raw_meat 1
    spawn:
        natural_spawnable: true
        biome: desert, mesa
        max_spawn_count: 6

on kill "Sand Slime":
    give 1 coin
    say "You beat a Sand Slime"
```

### 17-55. 새 몹 만들기: 다른 몹에게도 적대

```
mod "Rival Wolf"

define mob "Rival Wolf":
    base wolf
    image: "wolf"
    hp 25
    hostile: player, slime
    spawn:
        natural_spawnable: false
```

### 17-56. 새 무기 아이템

```
mod "Flame Blade"

define item "Flame Blade":
    base sword_iron
    image: "sword_iron"
    recipe iron 3, stick 1, rune_fire 1
    makes 1
    weapon:
        weaponable: true
        item_damage: 20
        item_attack_speed: 0.7
        rune: fire
```

### 17-57. 새 음식 아이템 (먹을 수 있고 효과)

```
mod "Super Bread"

define item "Super Bread":
    base bread
    image: "bread"
    recipe bread 2, egg 1
    makes 2
    eatable: true
    heal: 8
    effect: regen 20
```

### 17-58. 새 도구 아이템 (tool 묶음)

```
mod "Mega Pickaxe"

define item "Mega Pickaxe":
    base pickaxe_iron
    image: "pickaxe_iron"
    recipe pickaxe_iron 1, gold 3
    tool:
        toolable: true
        max_damage: 500
        destroy_time: 0.5
        quick_destroy_blocks: -pickaxe
```

### 17-59. 새 갑옷(입을 수 있는 아이템)과 가방

```
mod "Wearables"

define item "Hero Helmet":
    base ar_helm_iron_1
    image: "ar_helm_iron_1"
    wearable: head

define item "Big Bag":
    base bag
    image: "bag"
    wearable: bag
    add_inventory: 14
```

### 17-60. 놓을 수 있는 새 블록 (place 묶음)

```
mod "Crate Block"

define item "Crate":
    base chest
    image: "chest"
    recipe plank 4
    place:
        placeable: true
        placed_image: "chest"
        destroy_time: 1.5
        destroy_tool: -axe
        interaction:
            say "You opened the crate"
            give 1 bread
```

### 17-61. 새 광물

```
mod "Ruby Ore"

define ore "Ruby":
    base iron
    color "#d01040"
    drop gold 1 2
    biome forest, jungle
    chance 15
```

### 17-62. 새 구조물 만들고 놓기

```
mod "Little Hut"

define structure "Little Hut":
    block plank 0 0
    block plank 1 0
    block plank 2 0
    block door 1 1

on command "hut":
    build "Little Hut" near player
```

### 17-63. 새 월드

```
mod "Seed World"

define world "Alt World":
    seed: 12345
```

### 17-64. 새 바이옴과 놓기

```
mod "Moon Biome"

define biome "Moon":
    base desert
    ground: "#c8c8d0"
    sand: "#a0a0a8"
    rock: "#808088"
    mob slime max 3 rate 5
    trees none
    music night
    effect speed
    size 600

on world generate:
    generate biome "Moon" 2 times
```

### 17-65. 신호 주고받기 (다른 모드와 통신)

```
mod "Signal Sender"

on key "S" press:
    signal send "hello" "from sender" to mod "Signal Receiver"

on signal "hello back":
    say "Got an answer"
```

### 17-66. 별칭 만들기 (publish_aliases)

```
mod "Alias Maker"

publish_aliases:
    aliases_name: "%shout%"
    use_command:
        broadcast "Hello everyone"
```

### 17-67. 고유 번호(uuid)가 있는 모드와 다른 모드 쓰기

```
550e8400-e29b-41d4-a716-446655440000
mod "Uuid Mod"
use_mod_uuid: 123e4567-e89b-12d3-a456-426614174000

on join:
    say "Uuid mod active"
```

### 17-68. 다른 모드가 켜져 있는지 확인

```
mod "Mod Check"

on join:
    if mod "Potato API":
        say "Potato API is on"
    if not mod "Potato API":
        say "Potato API is off"
```

### 17-69. 리소스 팩 이름만 있는 글

```
resource pack "My Pack"
mod_describtion: "Pictures only"

on join:
    say "Pack loaded"
```

### 17-70. 큰 예: 작은 상점 모드 (창 + 변수 + 조건)

```
mod "Little Shop"
mod_describtion: "Sell bread for coins"

defined window "Shop":
    text "Welcome to the shop"
    text "Bread costs 2 gold"
    button "Buy bread" at bottom right color "#2a8f5a":
        if has 2 gold:
            remove 2 gold from player inventory
            give 1 bread
            add 1 to variable {bought}
            say "Bought bread number {bought}"
        else:
            say "Not enough gold"
    button "Close" at bottom left:
        close window

on command "shop":
    open window "Shop"

on key "B" press cooldown 2 seconds:
    open window "Shop"
```

### 17-71. 큰 예: 몹 웨이브 게임

```
mod "Wave Defense"

on command "wave":
    set variable {wave} to 0
    say "Waves start in 3 seconds"
    wait 3 seconds
    loop 5 times:
        add 1 to variable {wave}
        title "Wave {wave}" for 2 seconds
        spawn slime 3 times near player
        spawn wolf 1 times near player
        wait 20 seconds
    broadcast "You survived all waves"

on kill slime or wolf by player:
    add 1 to variable {score}
    hud "Score: {score}" at top right
```

### 17-72. 큰 예: 점수판 + 보상 (공유 변수 포함)

```
mod "Score Board"

on kill slime by player:
    add 1 to variable {kills}
    add 1 to variable {:total_kills:}
    if variable {kills} >= 10:
        give 1 coin
        reset variable {kills}
        say "Ten kills! Total {:total_kills:}"
```

<!-- AUTO:ELEMENTS -->
## 게임의 모든 요소

이 자료는 위키 문서가 아직 없어서 위의 명령 목록이 전부이다.
<!-- /AUTO:ELEMENTS -->

<!-- AUTO:HISTORY -->
## 버전별 변천사

출처: git 기록: 커밋 제목에 BeaconScript 가 들어간 것(번역·Fry 도구 커밋 제외)와 Beaconfall 패치노트에서 BeaconScript 를 말하는 항목. BeaconScript 는 자기 패치노트나 빌드 번호를 쓰지 않는다. 82건, 2026-11-04 ~ 2026-12-02. 새 것이 위에 있다. 원문 그대로 옮겼고, 기록이 없는 시기는 비어 있다.

- **2026-12-02** 공략집 매일 점검: 비콘폴 b249, 탐 크라운 b324, BeaconScript 월드 생성 규칙
- **2026-11-09** BeaconScript: 새 명령 12가지
- **2026-11-07** Revert: BeaconScript player x|y|z 읽기 (#1675)
- **2026-11-07** BeaconScript: 클릭·우클릭 감지, cancel event
- **2026-11-07** BeaconScript: 창에 add input/button, fill replace·chance 변수
- **2026-11-07** BeaconScript: 옛 한 줄 속성은 오류로 안내
- **2026-11-07** BeaconScript: 옛 api potato 지원 삭제, dimension 은 deep_void 만
- **2026-11-07** BeaconScript: 글자색 \c(빨강), \9(파랑)
- **2026-11-07** BeaconScript: window 는 오류, open window 만 허용
- **2026-11-07** BeaconScript: set variable {x} to %별칭%
- **2026-11-07** BeaconScript: player x|y|z 읽기, 글 안의 {변수} 합치기
- **2026-11-07** BeaconScript: open window, close window
- **2026-11-07** BeaconScript: on world load 추가
- **2026-11-07** BeaconScript: on world generate 는 새 월드에서만, on game load 추가
- **2026-11-07** BeaconScript: on click / on left_click / on right_click
- **2026-11-07** BeaconScript: is not set or 숫자, variable 붙여 쓰기
- **2026-11-07** BeaconScript: if {변수} is set / is not set
- **2026-11-07** BeaconScript: if player dimension is overworld|deep_void
- **2026-11-07** BeaconScript: if key "G" press: (누르고 있는 동안)
- **2026-11-07** BeaconScript: give ... to player
- **2026-11-07** BeaconScript: generate 나무·바위·광물·게임 구조물, player_hand 조건, mod_describtion
- **2026-11-07** BeaconScript: generate island / mountain / forest / 구조물
- **2026-11-07** BeaconScript: fill 하고 나면 게임이 멈추던 문제 고치기
- **2026-11-07** BeaconScript: fill 음수 좌표(-255)는 캠프 기준
- **2026-11-07** BeaconScript: fill 블록 놓기 렉 줄이기
- **2026-11-07** BeaconScript: fill 렉 줄이기
- **2026-11-07** BeaconScript: fill replace beach|hills|mountain
- **2026-11-07** BeaconScript: fill hills, 회색 바위산 mountain
- **2026-11-07** BeaconScript: fill chance·replace, 나무·광물·블록 채우기, 아무 때나 실행
- **2026-11-07** BeaconScript: fill ... to %{변수}%
- **2026-11-07** BeaconScript: fill ... replace water
- **2026-11-07** BeaconScript: fill %{변수}% 좌표는 실제 좌표 그대로
- **2026-11-07** BeaconScript: fill %{변수}% %{변수}%, %{변수}% 글, key Space
- **2026-11-07** BeaconScript: defined window / open window "이름"
- **2026-11-07** BeaconScript: define 속성을 weapon / place / spawn / tool 묶음으로
- **2026-11-07** BeaconScript: cancel event 를 place·craft·eat·damage·interaction 에도
- **2026-11-07** BeaconScript: Control 키, give to 플레이어 이름
- **2026-11-06** BeaconScript: 아이템 제작법, 몹 바이옴·양·최대 마릿수
- **2026-11-06** BeaconScript: 별도 월드 (define world, travel to world)
- **2026-11-06** BeaconScript: 변수는 {f} {_f_} {:f:} 로만, is 지원
- **2026-11-06** BeaconScript: 버전 추가 때 폴더 없이도 기존 모드 유지
- **2026-11-06** BeaconScript: 버전 추가 때 기존 로고 유지
- **2026-11-06** BeaconScript: 몹 적대 대상, 아이템 설치/데미지/쿨타임/들었을 때 효과
- **2026-11-06** BeaconScript: 모드 이름에 버전이 붙어도 신호가 전달되게
- **2026-11-06** BeaconScript: window action, interaction of custom items and mobs
- **2026-11-06** BeaconScript: remove/clear and give with inventory slot
- **2026-11-06** BeaconScript: raise event and define limits
- **2026-11-06** BeaconScript: placeable true + 설치 그림
- **2026-11-06** BeaconScript: has/kill 조건에 커스텀 아이템·몹, 아이템 이름표 갱신
- **2026-11-06** BeaconScript: fill paint, build at, custom items in structures
- **2026-11-06** BeaconScript: define structure
- **2026-11-06** BeaconScript: define ore
- **2026-11-06** BeaconScript: define mob/item needs image
- **2026-11-06** BeaconScript: define mob / define item
- **2026-11-06** BeaconScript: define item key: value (weapon, wearable, add_inventory, eatable, max_item_count)
- **2026-11-06** BeaconScript: define biome, generate biome
- **2026-11-05** Beaconfall b180: 모드 페이지 BeaconScript 설명 상자 삭제
- **2026-11-05** BeaconScript: 올린 모드의 uuid 자동 + uuid 복사
- **2026-11-05** BeaconScript: 별칭 정의, 신호, 변수 계산, 모드별 변수
- **2026-11-05** BeaconScript: 버전 추가 때도 로고 고르기
- **2026-11-05** BeaconScript: 모드 파일 용량 제한 제거
- **2026-11-05** BeaconScript: 모드 로고를 따로 고를 수 있게
- **2026-11-05** BeaconScript: 모드 uuid와 %uuid_이름%
- **2026-11-05** BeaconScript: 글자 색과 효과 코드
- **2026-11-05** BeaconScript: uuid 줄 없이도 별칭 사용
- **2026-11-05** BeaconScript: use_mod_uuid
- **2026-11-05** BeaconScript: roll, interaction, quit, spawn 이벤트, of/to 에 or
- **2026-11-05** BeaconScript: publish_short 별칭 공유 변수, 내장 Potato API 제거
- **2026-11-05** BeaconScript: on eat, api potato 줄, 업로드한 Potato API 가 있으면 내장 숨김
- **2026-11-05** BeaconScript: load 지형 명령, if mod "이름"
- **2026-11-05** BeaconScript: if player/world 조건 검사
- **2026-11-05** BeaconScript: else, else if
- **2026-11-05** BeaconScript: Potato API 모드가 %...% 값을 직접 제공 (provide)
- **2026-11-05** BeaconScript: %변수% 로도 변수 읽기
- **2026-11-04** Beaconfall b175: BeaconScript 명령 확장 (월드 생성, 화면, 키, 위치, 아이템 수치)
- **2026-12-12 · v0.8 b274** (Beaconfall 패치노트) BeaconScript 창 색(background·border·title·text color) 지정 추가, 리소스팩 UI 모양 키(stamina_bar, stamina_fill, hp_panel, window, script_window, slot_selected, recipe_row) 추가
- **2026-11-05 · v0.5 b190** (Beaconfall 패치노트) BeaconScript 새 명령: loop N times, heal/damage player, set time, set weather, give effect, play sound, broadcast, set variable ... to random A to B
- **2026-11-05 · v0.5 b183** (Beaconfall 패치노트) 모드/리소스팩 구분이 폴더 이름이 아니라 mode.bs 파일로 바뀌었어요: 폴더에 mode.bs가 있으면 모드, 없으면 리소스팩
- **2026-11-05 · v0.5 b182** (Beaconfall 패치노트) 모드/리소스팩 올리기가 폴더 방식으로 바뀌었어요: mod 또는 resourcepack 폴더 안에 .bs 파일(여러 개)과 PNG 그림을 넣고 폴더째 올려요
- **2026-11-05 · v0.5 b180** (Beaconfall 패치노트) 모드/리소스팩 페이지의 BeaconScript 설명 상자를 지웠어요
- **2026-11-04 · v0.5 b175** (Beaconfall 패치노트) 모드 언어 이름은 BeaconScript, 파일 확장자는 .bs예요 (.beaconfall도 받아요)
- **2026-11-04 · v0.5 b175** (Beaconfall 패치노트) 모드 페이지에 BeaconScript 문법 도움말이 생겼어요
<!-- /AUTO:HISTORY -->
