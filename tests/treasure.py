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
    """)
    p.goto("http://localhost/")
    ev("stopWonder();state.sound=state.music=state.voice=false;startRound(0,true);showHint();solveOne();showHint()")
    assert ev("game.hintsLeft===0 && !game.help && !state.coins")
    ev("home();stopWonder();startRound(0,true)")
    assert ev("game.hintsLeft===0")
    ev("solveOne();solveOne();solveOne(true)")
    assert ev("""page==="result" && state.coins===4 && game.base===4 && !game.combo && !game.perfect &&
      treasure(state).mini===1 && treasure(state).stats['0-0-1'].passes===1 &&
      !state.routes[0].stats[1].count && points(state)===1""")
    p.clock.fast_forward(86400000)
    p.reload()
    assert ev("!locked && treasure(state).mini===1")
    ev("""stopWonder();for(const r of [1,2,3]){
        startRound(r,true);
        if(new Set(game.list.map(key)).size!==3)throw Error('repeat');
        solveOne();solveOne();solveOne();
        if(game.combo||game.perfect||trackData().badges[1].stars) throw Error("bonus");
    }""")
    assert ev("treasure(state).mini===1 && treasure(state).stamps===1")
    ev("""startRound(3,false);for(let i=0;i<10;i++)solveOne(true);
        startRound(3,true);for(let i=0;i<3;i++)solveOne(true)""")
    assert ev("""playStatus(lessonData(state),'3-0-1').seconds>0 && treasure(state).stamps===2 &&
      treasure(state).mini===2 && state.routes[3].stats[1].passes===10""")
    ev("""window.before=JSON.stringify(state);startRound(3,true,true);solveOne();solveOne();solveOne()""")
    assert ev("JSON.stringify(state)===before")
    ev("""startRound(0,false);for(let i=0;i<10;i++)solveOne()""")
    assert ev("treasure(state).stamps===3 && game.perfect===10 && game.combo===6")
    p.reload()
    ev("stopWonder();chestPage();openChest();openChest()")
    assert ev("treasure(state).opened===1 && state.items.includes('novaCap') && !$('.opening button')")
    p.clock.fast_forward(2000)
    assert ev("!!$('.opening button')")
    ev("""treasure(state).stamps=66;state.friendship.extra=18;state.bond=bond(points(state));
      for(let i=1;i<22;i++){chestPage();openChest();openChest()}""")
    p.clock.fast_forward(2000)
    p.reload()
    assert ev("""!locked && treasure(state).opened===22 && treasure(state).dates.length===20 &&
      chestPrizes.every(([id])=>state.items.filter(k=>k===id).length===1 && shelf(id)===-1)""")
    ev("""stopWonder();album()""")
    assert ev("document.querySelectorAll('.memory').length>=20")
    ev("""for(const [id,name,cat] of chestPrizes){
      use(id);stopWonder();
      if(cat===1 ? state.wear!==id : cat===5 ? state.friendship.shell!==id :
        !state.tank.includes(id)||!document.querySelector('[data-piece="'+id+'"]')) throw Error(id);
      decode(JSON.stringify(state));
      use(id);stopWonder()
    }""")
    assert not errors,errors
    browser.close()
