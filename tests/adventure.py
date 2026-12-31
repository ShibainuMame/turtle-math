"""Browser checks for Ver.0.9 phase 1. Run from the repository root."""
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as driver:
    browser = driver.chromium.launch(executable_path=which("chromium"))
    p = browser.new_page(has_touch=True, viewport={"width":600,"height":1024})
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.route("http://localhost/", lambda r: r.fulfill(path="docs/index.html"))
    ev = p.evaluate
    p.goto("http://localhost/")
    ev("stopWonder();state.voice=state.sound=false;state.total=state.green=20")
    def tap(action):
        p.locator(f'[data-do="{action}"]').first.tap(timeout=3000)

    tap("shop")
    tap("cat:4")
    tap("wish:baby")
    tap("cat:5")
    for item in ["rainbow", "unicorn", "festival"]:
        tap("wish:"+item)
    p.reload()
    ev("stopWonder()")
    assert ev("wishes()") == ["baby","rainbow","unicorn"]
    tap("goal:rainbow")
    assert ev("goalFor('rainbow').gaps") == [35,35,0,0]
    tap("wish:rainbow")
    tap("goal:baby")
    tap("goalShop:baby")
    tap("buy:baby")
    p.reload()
    p.clock.install()
    assert ev("!locked && state.green===0 && state.items.includes('baby') && wishes().join()==='unicorn'")
    ev("stopWonder();settings()")
    ev('document.querySelector(\'[data-do="invitePace:0"]\').click(); home();stopWonder()')
    p.clock.fast_forward(200000)
    assert ev('!$(".offer") && lessonData(state).invitePace===0')
    for w,h in [(600,1024),(1024,600),(360,640),(800,480)]:
        p.set_viewport_size({"width":w,"height":h})
        assert ev("""[...document.querySelectorAll('nav > button')].every(b=>{
            const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.height>=44})""")
    ev("""lessonData(state).invitePace=1;state.tank=["baby"];
        window.randomBefore=Math.random;Math.random=()=>.1;home();stopWonder();resetPose(pool);""")
    p.clock.fast_forward(29000)
    if not ev("offeredHost"):
        ev("resetPose(pool)")
        p.clock.fast_forward(5100)
    assert ev('offeredHost==="baby"')
    ev("Math.random=window.randomBefore")
    tap("adventure:3")
    tap("start")
    assert ev('game.host==="baby"')
    ev("""for(let i=0;i<10;i++){
      game.miss=true;game.input=String(expectedNumber(game.q));enter("OK");enter("OK")
    }""")
    assert ev("game.first===0 && page==='result'")
    tap("home")
    ev("stopWonder()")
    p.clock.fast_forward(1500)
    assert ev("secretScene?.s.invited && secretScene.s.actor==='baby'")
    p.clock.fast_forward(1700)
    assert ev('pool.say.textContent==="さいごまで がんばったね！"')
    p.clock.fast_forward(4500)
    assert ev('!secretScene && !state.friendship.secrets?.splash')
    assert ev("""()=> {
      const path=state.routes[0], data=lessonData(state);
      path.open=3;path.recent[1]=[9,10];
      if(suggestedLevel(0)!==2)return false;
      path.recent[2]=[3,4];
      if(suggestedLevel(0)!==1)return false;
      for(let l=1;l<=3;l++) {
        for(let j=0;j<3;j++) completeSession(data,"0-0-"+l);
        if(suggestedLevel(0)===l)return false;
      }
      return suggestedLevel(0)===0;
    }""")
    assert not errors, errors
    browser.close()
