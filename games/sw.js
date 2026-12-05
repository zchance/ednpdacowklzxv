/* Offline support: precache the app shell, then stale-while-revalidate. Bump VERSION when you change files. */
const VERSION = 'pip-v16';
const FILES = ['./', 'index.html', 'audio/cd_find.mp3', 'audio/cd_h_1.mp3', 'audio/cd_h_10.mp3', 'audio/cd_h_11.mp3', 'audio/cd_h_12.mp3',
  'audio/cd_h_2.mp3', 'audio/cd_h_3.mp3', 'audio/cd_h_4.mp3', 'audio/cd_h_5.mp3', 'audio/cd_h_6.mp3', 'audio/cd_h_7.mp3',
  'audio/cd_h_8.mp3', 'audio/cd_h_9.mp3', 'audio/cd_half_1.mp3', 'audio/cd_half_10.mp3', 'audio/cd_half_11.mp3',
  'audio/cd_half_12.mp3', 'audio/cd_half_2.mp3', 'audio/cd_half_3.mp3', 'audio/cd_half_4.mp3', 'audio/cd_half_5.mp3',
  'audio/cd_half_6.mp3', 'audio/cd_half_7.mp3', 'audio/cd_half_8.mp3', 'audio/cd_half_9.mp3', 'audio/cd_how.mp3',
  'audio/cd_this.mp3', 'audio/cel_dup.mp3', 'audio/cel_great.mp3', 'audio/cel_limit.mp3', 'audio/cel_new_sticker.mp3',
  'audio/cel_sounds.mp3', 'audio/cel_sounds_sticker.mp3', 'audio/cel_sticker.mp3', 'audio/cel_unlock.mp3', 'audio/coming_soon.mp3',
  'audio/fb_ends.mp3', 'audio/fb_starts.mp3', 'audio/fb_try.mp3', 'audio/fb_yes.mp3', 'audio/game_cd.mp3', 'audio/game_mt.mp3',
  'audio/game_nlr.mp3', 'audio/game_rt.mp3', 'audio/game_sh.mp3', 'audio/game_snk.mp3', 'audio/game_spy.mp3', 'audio/game_ss.mp3',
  'audio/game_sw.mp3', 'audio/game_wb.mp3', 'audio/hi.mp3', 'audio/hint2.mp3', 'audio/hint3.mp3', 'audio/hint3b.mp3',
  'audio/hint_one.mp3', 'audio/like.mp3', 'audio/limit_soon.mp3', 'audio/mt_and.mp3', 'audio/mt_empty.mp3', 'audio/mt_how.mp3',
  'audio/mt_make_10.mp3', 'audio/mt_make_5.mp3', 'audio/mt_notfull.mp3', 'audio/mt_q10.mp3', 'audio/mt_q5.mp3',
  'audio/mt_toomany.mp3', 'audio/my_stickers.mp3', 'audio/name_ball.mp3', 'audio/name_bat.mp3', 'audio/name_bear.mp3',
  'audio/name_bed.mp3', 'audio/name_bee.mp3', 'audio/name_boat.mp3', 'audio/name_box.mp3', 'audio/name_bug.mp3',
  'audio/name_bun.mp3', 'audio/name_bus.mp3', 'audio/name_cake.mp3', 'audio/name_can.mp3', 'audio/name_cap.mp3',
  'audio/name_car.mp3', 'audio/name_cat.mp3', 'audio/name_chair.mp3', 'audio/name_clock.mp3', 'audio/name_cow.mp3',
  'audio/name_cup.mp3', 'audio/name_dog.mp3', 'audio/name_donut.mp3', 'audio/name_duck.mp3', 'audio/name_fan.mp3',
  'audio/name_fish.mp3', 'audio/name_fork.mp3', 'audio/name_fox.mp3', 'audio/name_frog.mp3', 'audio/name_gift.mp3',
  'audio/name_goat.mp3', 'audio/name_guitar.mp3', 'audio/name_hat.mp3', 'audio/name_hen.mp3', 'audio/name_house.mp3',
  'audio/name_jet.mp3', 'audio/name_key.mp3', 'audio/name_kite.mp3', 'audio/name_log.mp3', 'audio/name_map.mp3',
  'audio/name_milk.mp3', 'audio/name_moon.mp3', 'audio/name_mop.mp3', 'audio/name_mouse.mp3', 'audio/name_nail.mp3',
  'audio/name_nest.mp3', 'audio/name_net.mp3', 'audio/name_pan.mp3', 'audio/name_pear.mp3', 'audio/name_pen.mp3',
  'audio/name_pig.mp3', 'audio/name_pizza.mp3', 'audio/name_rug.mp3', 'audio/name_sailboat.mp3', 'audio/name_snail.mp3',
  'audio/name_snake.mp3', 'audio/name_sock.mp3', 'audio/name_spoon.mp3', 'audio/name_star.mp3', 'audio/name_sun.mp3',
  'audio/name_teapot.mp3', 'audio/name_ten.mp3', 'audio/name_tent.mp3', 'audio/name_top.mp3', 'audio/name_tree.mp3',
  'audio/name_truck.mp3', 'audio/name_turtle.mp3', 'audio/name_van.mp3', 'audio/name_wig.mp3', 'audio/nlr_count.mp3',
  'audio/nlr_hop_to.mp3', 'audio/nlr_how.mp3', 'audio/nlr_landed.mp3', 'audio/nlr_more_1.mp3', 'audio/nlr_more_2.mp3',
  'audio/nlr_more_3.mp3', 'audio/nlr_on.mp3', 'audio/nlr_win.mp3', 'audio/num_0.mp3', 'audio/num_1.mp3', 'audio/num_10.mp3',
  'audio/num_2.mp3', 'audio/num_3.mp3', 'audio/num_4.mp3', 'audio/num_5.mp3', 'audio/num_6.mp3', 'audio/num_7.mp3',
  'audio/num_8.mp3', 'audio/num_9.mp3', 'audio/ok.mp3', 'audio/ph_a.mp3', 'audio/ph_b.mp3', 'audio/ph_d.mp3', 'audio/ph_e.mp3',
  'audio/ph_f.mp3', 'audio/ph_g.mp3', 'audio/ph_h.mp3', 'audio/ph_i.mp3', 'audio/ph_k.mp3', 'audio/ph_m.mp3', 'audio/ph_n.mp3',
  'audio/ph_o.mp3', 'audio/ph_p.mp3', 'audio/ph_s.mp3', 'audio/ph_sh.mp3', 'audio/ph_t.mp3', 'audio/ph_u.mp3',
  'audio/pick_a_game.mp3', 'audio/prompt_end.mp3', 'audio/prompt_start.mp3', 'audio/rt_diff.mp3', 'audio/rt_end_ail.mp3',
  'audio/rt_end_air.mp3', 'audio/rt_end_ake.mp3', 'audio/rt_end_an.mp3', 'audio/rt_end_ap.mp3', 'audio/rt_end_ar.mp3',
  'audio/rt_end_at.mp3', 'audio/rt_end_ee.mp3', 'audio/rt_end_en.mp3', 'audio/rt_end_et.mp3', 'audio/rt_end_ig.mp3',
  'audio/rt_end_oat.mp3', 'audio/rt_end_ock.mp3', 'audio/rt_end_og.mp3', 'audio/rt_end_oon.mp3', 'audio/rt_end_op.mp3',
  'audio/rt_end_ouse.mp3', 'audio/rt_end_ox.mp3', 'audio/rt_end_uck.mp3', 'audio/rt_end_ug.mp3', 'audio/rt_end_un.mp3',
  'audio/rt_how.mp3', 'audio/rt_listen_end.mp3', 'audio/rt_no.mp3', 'audio/rt_odd_q.mp3', 'audio/rt_odd_yes.mp3',
  'audio/rt_prompt.mp3', 'audio/rt_rhyme.mp3', 'audio/rt_rhymes_with.mp3', 'audio/rt_right.mp3', 'audio/rt_yn_q.mp3',
  'audio/snk_again.mp3', 'audio/snk_apples.mp3', 'audio/snk_cookies.mp3', 'audio/snk_cupcakes.mp3', 'audio/snk_have_10.mp3',
  'audio/snk_have_2.mp3', 'audio/snk_have_3.mp3', 'audio/snk_have_4.mp3', 'audio/snk_have_5.mp3', 'audio/snk_have_6.mp3',
  'audio/snk_have_7.mp3', 'audio/snk_have_8.mp3', 'audio/snk_have_9.mp3', 'audio/snk_hint.mp3', 'audio/snk_how.mp3',
  'audio/snk_strawberries.mp3', 'audio/snk_thanks.mp3', 'audio/snk_thats.mp3', 'audio/spy_circle.mp3', 'audio/spy_diamond.mp3',
  'audio/spy_fact_circle.mp3', 'audio/spy_fact_diamond.mp3', 'audio/spy_fact_heart.mp3', 'audio/spy_fact_hexagon.mp3',
  'audio/spy_fact_oval.mp3', 'audio/spy_fact_rectangle.mp3', 'audio/spy_fact_square.mp3', 'audio/spy_fact_star.mp3',
  'audio/spy_fact_triangle.mp3', 'audio/spy_find.mp3', 'audio/spy_heart.mp3', 'audio/spy_hexagon.mp3', 'audio/spy_how.mp3',
  'audio/spy_oval.mp3', 'audio/spy_rectangle.mp3', 'audio/spy_square.mp3', 'audio/spy_triangle.mp3', 'audio/ss_how.mp3',
  'audio/ss_in.mp3', 'audio/ss_next.mp3', 'audio/ss_on.mp3', 'audio/ss_silly.mp3', 'audio/ss_the.mp3', 'audio/ss_under.mp3',
  'audio/stories.mp3', 'audio/stretch_ball.mp3', 'audio/stretch_bee.mp3', 'audio/stretch_bus.mp3', 'audio/stretch_cat.mp3',
  'audio/stretch_cow.mp3', 'audio/stretch_dog.mp3', 'audio/stretch_donut.mp3', 'audio/stretch_duck.mp3', 'audio/stretch_fan.mp3',
  'audio/stretch_fish.mp3', 'audio/stretch_fork.mp3', 'audio/stretch_frog.mp3', 'audio/stretch_gift.mp3', 'audio/stretch_goat.mp3',
  'audio/stretch_guitar.mp3', 'audio/stretch_hat.mp3', 'audio/stretch_hen.mp3', 'audio/stretch_house.mp3',
  'audio/stretch_kite.mp3', 'audio/stretch_milk.mp3', 'audio/stretch_moon.mp3', 'audio/stretch_mouse.mp3',
  'audio/stretch_nail.mp3', 'audio/stretch_nest.mp3', 'audio/stretch_net.mp3', 'audio/stretch_pear.mp3', 'audio/stretch_pig.mp3',
  'audio/stretch_pizza.mp3', 'audio/stretch_sailboat.mp3', 'audio/stretch_sock.mp3', 'audio/stretch_sun.mp3',
  'audio/stretch_teapot.mp3', 'audio/stretch_tent.mp3', 'audio/stretch_turtle.mp3', 'audio/sw_hop.mp3', 'audio/sw_how.mp3',
  'audio/sw_says.mp3', 'audio/sw_w_a.mp3', 'audio/sw_w_and.mp3', 'audio/sw_w_can.mp3', 'audio/sw_w_go.mp3', 'audio/sw_w_here.mp3',
  'audio/sw_w_i.mp3', 'audio/sw_w_in.mp3', 'audio/sw_w_is.mp3', 'audio/sw_w_it.mp3', 'audio/sw_w_like.mp3', 'audio/sw_w_look.mp3',
  'audio/sw_w_me.mp3', 'audio/sw_w_my.mp3', 'audio/sw_w_play.mp3', 'audio/sw_w_said.mp3', 'audio/sw_w_see.mp3',
  'audio/sw_w_the.mp3', 'audio/sw_w_up.mp3', 'audio/sw_w_we.mp3', 'audio/sw_w_you.mp3', 'audio/tap_end.mp3', 'audio/tap_start.mp3',
  'audio/wb_build.mp3', 'audio/wb_built.mp3', 'audio/wb_first.mp3', 'audio/wb_how.mp3', 'fonts/KidReader-Bold.woff2',
  'fonts/KidReader-Regular.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/icon.svg',
  'js/app.js', 'js/art-more.js', 'js/art-spec.js', 'js/art.js', 'js/audio.js', 'js/audiopack-games.js', 'js/audiopack.js',
  'js/data.js', 'js/games/cd.js', 'js/games/mt.js', 'js/games/nlr.js', 'js/games/rt.js', 'js/games/snk.js', 'js/games/spy.js',
  'js/games/ss.js', 'js/games/sw.js', 'js/games/wb.js', 'js/kit.js', 'js/store.js', 'manifest.json', 'styles-games.css',
  'styles.css'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;   // never touch other sites (e.g. the Stories link)
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => { if (r && r.ok) cache.put(req, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || (req.mode === 'navigate' ? cache.match('index.html') : Response.error());
  }));
});
