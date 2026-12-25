(() => {
  const panel = document.querySelector('#nba-games');
  const info = document.querySelector('#nba-info');
  const refresh = document.querySelector('#nba-refresh');
  const feeds = [
    ['NBA.com', 'https://cdn.nba.com/static/json/liveData/scoreboard/todaysScoreboard_00.json', data =>
      data.scoreboard.games.map(g => ({
        label:g.gameStatusText.trim(),
        teams:[g.awayTeam,g.homeTeam].map(t=>[t.teamTricode,g.gameStatus===1?'–':t.score])
      }))],
    ['ESPN','https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard',data =>
      data.events.map(g=>({
        label:g.status.type.shortDetail,
        teams:['away','home'].map(side=>{
          const t=g.competitions[0].competitors.find(c=>c.homeAway===side);
          return [t.team.abbreviation,g.status.type.state==='pre'?'–':t.score];
        })
      }))]
  ];
  function line(tag,text){
    const el=document.createElement(tag);
    el.textContent=text;
    return el;
  }
  async function update(){
    if(refresh.disabled)return;
    refresh.disabled=true;
    try{
      for(const [source,url,parse] of feeds){
        try{
          const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(6000)});
          if(!response.ok)continue;
          const games=parse(await response.json());
          const cards=games.map(game=>{
            const li=document.createElement('li');
            li.append(line('small',game.label));
            for(const [team,score] of game.teams){
              const row=line('div',team);
              row.append(line('strong',score));
              li.append(row);
            }
            return li;
          });
          panel.replaceChildren(...(cards.length?cards:[line('li','No games scheduled today.')]));
          info.textContent=source+' · Checked '+new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
          return;
        }catch{continue}
      }
      panel.replaceChildren(line('li','Scores unavailable. Open NBA.com below for the latest games.'));
      info.textContent='Unable to refresh';
    }finally{refresh.disabled=false}
  }
  refresh.onclick=update;
  update();
  setInterval(()=>{if(!document.hidden)update()},30000);
})();
