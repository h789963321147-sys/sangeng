(seed) => {
  // 自動擺攤 70 晚。每次用不同的玩法，回報走到哪裡、出了什麼錯。
  // 這段程式由 test_game.py 送進網頁執行，直接用遊戲裡的變數。
  const errors = [];
  let mostTies = 0;
  const smart = seed % 3; // 0 亂說話；1、2 會挑對的人說
  const broken = /undefined|NaN|\{\w+\||null/;
  const random = (list) => list[Math.floor(Math.random() * list.length)];
  const talk = () => document.querySelector('#talk').textContent;
  const about = (id) => T_(id);

  /** 挑一件「說了會牽起線」的事 */
  const rightThing = (can) => {
    if (!smart) {
      return null;
    }
    if (PP[who]) {
      return can.find((id) => {
        const answer = PP[who].hear[id];
        const result = answer && answer();
        return result && result.tie;
      });
    }
    const folk = S.folk.find((f) => 'f' + f.id === who);
    return can.find((id) => about(id).q === folk.k || (about(id).tr && about(id).tr === folk.q));
  };

  window.setTimeout = () => 0; // 不等動畫
  S = fresh();
  for (let night = 0; night < 70; night++) {
    open_();
    if (new Set(S.q).size !== S.q.length) {
      errors.push('重複的客人：' + S.q);
    }
    if (S.q.length < 4) {
      errors.push(`第 ${S.night} 晚人太少：${S.q}`);
    }
    for (S.i = 0; S.i < S.q.length; S.i++) {
      visit();
      if (broken.test(talk())) {
        errors.push(who + ' ' + talk().slice(0, 160));
      }
      for (let turn = 0; turn < 9 && document.querySelector('#acts button'); turn++) {
        document.querySelectorAll('#talk .say').forEach((button) => {
          if (S.slips.length >= slots() && Math.random() < 0.5) {
            S.slips.shift();
          }
          button.click();
        });
        if (!sips) {
          break;
        }
        const can = S.slips.filter((id) => about(id).f !== who);
        let thing = rightThing(can);
        if (!thing && asks.length) {
          askMore();
          continue;
        }
        if (!thing && Math.random() < (smart === 2 ? 0.15 : 0.6)) {
          thing = random(can);
        }
        if (!thing) {
          break;
        }
        tell(thing);
        if (broken.test(talk())) {
          errors.push(`${who} 聽到 ${thing}：${talk().slice(-160)}`);
        }
      }
    }
    who = null;
    close_();
    mostTies = Math.max(mostTies, S.ties.length);
  }
  return { errors, ties: mostTies, nights: S.night };
};
