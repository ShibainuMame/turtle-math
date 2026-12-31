"""Playwright integration tests. Run after python tools/standalone.py --pages."""
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path=which("chromium"))
    p = browser.new_page(has_touch=True, viewport={"width":600,"height":1024})
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.route("http://localhost/", lambda r: r.fulfill(path="docs/index.html"))
    p.clock.install()
    ev = p.evaluate
    p.add_init_script("""
      window.startRound=(r,mini,practice=false)=>{
        route=r;training=false;level=1;miniMode=mini;choose();begin(practice);
        if(page!=='quiz') throw Error("blocked");
      };
      window.solveOne=(skip=false)=>{
        if(skip) {
          for (const k of [6,7,8]) {
            for (const f of game.fields) f.value=k;
            game.input=String(990+k);enter("OK");
          }
          game.passAt=0; passQuestion();passQuestion();game.nextAt=0;
        } else {
          game.input=String(expectedNumber(game.q));
          for(const f of game.fields) f.value=f.expected;
          enter("OK");
        }
        enter("OK");
      };
      window.roundTrip=(mini=false,skip=false)=>{
        startRound(voyageRoute()<0?0:voyageRoute(),mini);
        for(let i=0;i<(mini?3:10);i++)solveOne(skip);
      };
    """)
    p.goto("http://localhost/")
    ev("""stopWonder(); state.sound=state.music=state.voice=false;
      lessonData(state).enabled=false;
      roundTrip(true);roundTrip(true);""")
    assert ev("!logbook().visits.length && treasure(state).mini===2")
    p.clock.fast_forward(86400000)
    p.reload()
    ev("stopWonder();roundTrip(true,true);roundTrip(false,true)")
    assert ev("!locked && logbook().visits.length===2 && treasure(state).stamps===2 && game.base===0")
    ev("""for(let i=2;i<71;i++){
        roundTrip();
        visitPlace(game);
        if (logbook().visits.length!==i+1 || !logbook().visits[i].bonus ||
          treasure(state).stamps!==i+1 || !$('.arrival')) throw Error('visit '+i);
        decode(JSON.stringify(state))
    }""")
    ev("roundTrip()")
    p.reload()
    assert ev("""!locked && logbook().starts.length===6 && logbook().visits.length===71 &&
      treasure(state).stamps===72 && voyagePrizes.every(([id])=>state.items.filter(x=>x===id).length===1 && shelf(id)===-1)""")
    ev("""stopWonder();window.snapshot=JSON.stringify(state);
      for(let i=0;i<71;i++) {
        showAtlas(worldAt(i),i);
        if(!$('.arrival') || !!$('.encounter')!==!!itinerary[i][3]) throw Error('story '+i);
      }
      if(snapshot!==JSON.stringify(state))throw Error('replay');
      for(const [id,name,cat] of voyagePrizes){
        if(largeDecor(id)) setSide(0,id); else use(id);
        stopWonder();
        if(cat===1 ? state.wear!==id : cat===5 ? state.friendship.shell!==id :
          !state.tank.includes(id)) throw Error(id);
        decode(JSON.stringify(state));
        if(!largeDecor(id))use(id);stopWonder()
      }""")
    for width,height in [(600,1024),(1024,600),(360,740)]:
        p.set_viewport_size({"width":width,"height":height})
        ev("showAtlas(5)")
        assert ev("""document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('.stop')].every(b=>{
          const rect=b.getBoundingClientRect(),box=b.parentNode.getBoundingClientRect();
          return rect.x>=box.x && rect.right<=box.right && rect.y>=box.y && rect.bottom<=box.bottom;
        })""")
        p.locator('[data-do="visit:70"]').tap()
        assert ev("!!$('.arrival')")
    assert not errors,errors
    browser.close()
