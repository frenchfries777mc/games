# 공략집 (guides)

게임별 코드 기준 수치 자료입니다. 매일 00:40(한국 시간)에 코드와 패치노트에 맞춰 바뀐 줄만 고칩니다.

| 파일 | 게임 |
|---|---|
| [stickseum.md](stickseum.md) | Stickseum 캐릭터 자료 |
| [crownenvoy.md](crownenvoy.md) | Crown Envoy 공략 자료 |
| [beaconfall.md](beaconfall.md) | Beaconfall 전투·생존 자료 |
| [vowkeep.md](vowkeep.md) | Vowkeep 역할별 자료 |
| [gatecrash.md](gatecrash.md) | Gatecrash 무기·플레이 자료 |
| [isleport.md](isleport.md) | Isleport 전투·약점·강점 |
| [dummyparty.md](dummyparty.md) | Dummy Party 미니게임 자료 |
| [tumblecrown.md](tumblecrown.md) | Tumble Crown 직업 자료 |
| [seumarena.md](seumarena.md) | SeumArena 캐릭터·모드·맵 자료 |
| [kitchendefense.md](kitchendefense.md) | Kitchen Defense 타워·적 정리 |
| [beaconscript.md](beaconscript.md) | BeaconScript(.bs) AI 학습용 자료 |

## 구성
각 공략집은 세 부분이다.
1. 앞부분: 코드에서 읽어 정리한 수치 자료 (손으로 고침).
2. `AUTO:ELEMENTS` 구간: 게임의 모든 요소. hub 위키의 그 게임 문서를 그대로 옮긴 것 (위키가 없는 Kitchen Defense, BeaconScript 는 해당 안내만 있음).
3. `AUTO:HISTORY` 구간: 버전별 변천사. 패치노트, 더미 파티 템플릿, git 기록에서 옮긴 것.

2, 3번 구간은 `python3 guides/gen.py`가 다시 만든다. 직접 고치지 않는다.
