from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'))
    p=b.new_page(has_touch=True,viewport={'width':600,'height':1024})
    p.route('http://localhost/',lambda r:r.fulfill(path='docs/index.html'))
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("Object.defineProperty(window,'speechSynthesis',{value:undefined})")
    ev=p.evaluate
    p.goto('http://localhost/')
    ev("""stopWonder();state.voice=true;state.volume.voice=70;player='ゆいちゃん';
    for(let i=0;i<4;i++) visitPlace({stamped:true,suggested:0});
    showAtlas(0);window.prior=JSON.stringify(state)""")
    p.locator('[data-do="visit:3"]').tap()
    p.wait_for_function("currentVoice?.duration>25 && currentVoice.currentTime>.3")
    p.locator('.leave').tap()
    assert ev('!!reading && !!$(".spoken")')
    p.set_viewport_size({'width':1024,'height':600})
    assert ev('$(".leave").getBoundingClientRect().bottom<=innerHeight')
    p.locator('.stop-reading').tap()
    assert ev('!reading && !currentVoice')
    ev('player=""')
    p.wait_for_timeout(600)
    p.locator('.read').tap()
    ev('$(".read").click();$(".read").click()')
    p.wait_for_function("currentVoice?.duration>25 && currentVoice.currentTime>.1")
    p.wait_for_function("!reading",timeout=40000)
    assert ev('!currentVoice && $(".pages").scrollTop>0')
    p.locator('.leave').tap()
    assert ev('JSON.stringify(state)===prior')
    ev("""window.playSaved=Audio.prototype.play;
    Audio.prototype.play=()=>Promise.reject(new Error("blocked"));openStory(2)""")
    p.wait_for_function('!reading')
    assert ev('!!$("output").textContent && $(".pages").textContent.length>=100')
    p.wait_for_timeout(600)
    ev("Audio.prototype.play=window.playSaved;true")
    p.locator('.read').tap()
    p.wait_for_function('currentVoice?.currentTime>0')
    ev('home()')
    assert ev('!reading && !$("#story-book")')
    assert not errors,errors
    b.close()
