// 방 서버용 규칙 묶음: 규칙·지도·데이터를 한 덩어리로 묶어서 방마다 따로 복사해 써요 (규칙 파일이 전역 값을 바꾸기 때문에 방끼리 섞이면 안 돼요)
export { createGame, step, snapshot, koPlayer, surVote, callBots, ROLE_IDS } from '../js/sim.js';
export { ROLES, COLORS, BOT_NAMES, TEAMS, MODES, CHAPTERS, CH, CHAR_RANKS, VERSION, BUILD } from '../js/data.js';
