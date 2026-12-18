/* 两排演出画册：数据独立于界面；照片仅在选册与翻页时载入。 */
window.createAlbumLibrary = function ({modal, body, open, make, sound, schedule}) {
  let selected = null, page = 0, sheet = null, animation = null;
  let prev, next, counter, left, right;
  function stopAnimation() { animation?.cancel(); animation = null; }
  function reset() { stopAnimation(); selected = left = right = sheet = null; modal.classList.remove('album-modal'); }
  modal.addEventListener('close', reset);
  function photo(photo, alt) {
    const frame = make('div', undefined, 'album-photo');
    const status = make('span', photo?.src ? '正在显影…' : '照片待补充', 'photo-status');
    frame.append(status);
    if (photo?.src) {
      const image = make('img'); image.alt = alt; image.decoding = 'async';
      image.onload = () => { status.hidden = true; };
      image.onerror = () => { image.hidden = true; status.textContent = '照片暂时无法读取，可继续翻页'; };
      image.src = photo.src; frame.append(image);
    }
    return frame;
  }
  function catalog() {
    reset(); open('把相见，装订成册。', 'THE LIVE ARCHIVE');
    modal.classList.add('album-modal');
    body.append(make('p', '挑选一本城市画册，翻开那一晚的光。横向滚动画架，查看全部场次。', 'intro'));
    for (const group of window.HOUSE_ALBUMS || []) {
      const section = make('section', undefined, 'album-section');
      const heading = make('h3', group.title);
      heading.append(make('small', ' / ' + group.albums.length + ' 本'));
      const shelf = make('div', undefined, 'album-shelf ' + group.id);
      shelf.setAttribute('aria-label', group.title); shelf.tabIndex = 0;
      group.albums.forEach(album => {
        const book = make('button', undefined, 'album-cover');
        book.type = 'button'; book.setAttribute('aria-label', album.city + ' ' + album.date + ' ' + album.title);
        const spine = make('span', album.city + ' ｜ ' + album.date.replaceAll('-', '.'), 'album-spine');
        const front = make('span', undefined, 'album-front');
        front.append(make('small', group.id === 'tour' ? 'THE CRIMSON PLAYHOUSE' : 'FESTIVAL MEMORIES'), make('strong', album.city), make('span', album.date.replaceAll('-', '.')), make('em', album.title), make('small', album.photos.filter(p => p.src).length + ' 张照片'));
        book.append(spine, front); book.onclick = () => { sound('click'); showAlbum(album); };
        shelf.append(book);
      });
      section.append(heading, shelf); body.append(section);
    }
    const edit = make('button', '查看 / 编辑演出行程', 'back'); edit.onclick = schedule; body.append(edit);
  }
  function notes() {
    const right = make('div', undefined, 'album-leaf album-right');
    // 内页展示城市、演出日期、场地，以及用户要求同步的微博原文。
    right.append(make('h3', selected.city), make('time', selected.date.replaceAll('-', '.')));
    if (selected.venue) right.append(make('p', selected.venue, 'album-venue'));
    if (selected.sourcePosts?.some(post => post.text)) {
      const posts = make('section', undefined, 'album-source-posts');
      posts.setAttribute('aria-label', '微博原文'); posts.tabIndex = 0;
      for (const post of selected.sourcePosts) {
        if (!post.text) continue;
        const entry = make('article', undefined, 'album-source-post');
        // 使用 textContent 渲染外部文本，保留换行，不执行HTML。
        entry.append(make('p', post.text, 'album-source-text'));
        posts.append(entry);
      }
      right.append(posts);
    }
    return right;
  }

  // 书脊到页边分成窄条，沿弧线逐段改变角度。背面放正向排版的照片。
  function flip(old, direction) {
    const stacked = right.offsetTop > left.offsetTop;
    const width = left.offsetWidth, height = left.offsetHeight;
    const spine = stacked ? width / 2 : width;
    const frontWidth = stacked ? spine : right.offsetWidth;
    const forward = direction > 0;
    const before = forward ? old : left;
    const after = forward ? left : old;
    const overlay = make('div', undefined, 'album-flip');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.inert = true;
    overlay.style.height = height + 'px';
    sheet.append(overlay);

    // 窄屏把照片铺成一个跨页，图下的文字与阅读位置保持不动。
    const scroll = right.querySelector('.album-source-posts')?.scrollTop;
    function copy(source, parent, offset = 0, scale = 1) {
      const clone = source.cloneNode(true);
      Object.assign(clone.style, {position:'absolute', top:'0', left:'0',
        width:(source === right ? frontWidth : width) + 'px', height:'100%',
        transformOrigin:'left', transform:'scaleX(' + scale + ') translateX(' + -offset + 'px)'});
      parent.append(clone);
      if (source === right && scroll) clone.querySelector('.album-source-posts').scrollTop = scroll;
      return clone;
    }
    if (forward || stacked) {
      const base = copy(old, overlay);
      if (stacked) base.style.clipPath = forward ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)';
    }
    const shade = make('div', undefined, 'album-page-shadow');
    const curve = make('div', undefined, 'album-curve');
    overlay.append(shade, curve);
    curve.style.perspectiveOrigin = spine + 'px 50%';
    curve.style.perspective = Math.max(1400, width * 5) + 'px';
    // 相邻切片略微重叠，避免透视缩放时出现像素缝隙。
    const count = 14, step = frontWidth / count, overlap = 1.5;
    const shadeAt = u => .14 + .13 * Math.cos(Math.PI * u);
    const strips = [];
    for (let i = 0; i < count; i++) {
      const strip = make('div', undefined, 'album-strip');
      const front = make('div', undefined, 'album-face');
      const back = make('div', undefined, 'album-face album-verso');
      strip.style.width = (step + overlap) + 'px';
      strip.style.setProperty('--inner', shadeAt(i / count));
      strip.style.setProperty('--outer', shadeAt((i + 1) / count));
      strip.append(front, back);
      curve.append(strip);
      copy(stacked ? before : right, front, (stacked ? spine : 0) + i * step);
      copy(after, back, spine - ((i + 1) * step + overlap) * spine / frontWidth, frontWidth / spine);
      strips.push(strip);
    }
    let frame, start;
    function draw(now) {
      start ??= now;
      const t = Math.max(0, Math.min(1, (now - start) / 760));
      if (t === 1 || left.offsetWidth !== width || left.offsetHeight !== height) {
        stopAnimation();
        return;
      }
      const eased = t*t*(3 - 2*t);
      const p = forward ? eased : 1 - eased;
      const lift = Math.sin(Math.PI * p);
      const length = frontWidth + (spine - frontWidth) * p;
      curve.style.setProperty('--lift', lift);
      let x = spine, z = 0;
      strips.forEach((strip,i) => {
        const u = (i + .5) / count;
        const angle = Math.PI * p + lift * (u - .5) * .95;
        strip.style.transform = 'translate3d(' + x + 'px,0,' + z + 'px) rotateY(' + -angle + 'rad) scaleX(' + length/frontWidth + ')';
        x += Math.cos(angle) * length / count;
        z += Math.sin(angle) * length / count;
      });
      shade.style.opacity = lift * .38;
      shade.style.setProperty('--edge', x + 'px');
      frame = requestAnimationFrame(draw);
    }
    animation = {cancel(){ cancelAnimationFrame(frame); overlay.remove(); }};
    draw(performance.now());
  }
  function render(direction = 0) {
    stopAnimation();
    const old = left;
    const current = selected.photos[page];
    left = make('div', undefined, 'album-leaf album-left');
    left.append(photo(current, selected.city + ' ' + selected.date + ' 第' + (page + 1) + '张现场照片'));
    if (!direction) {
      right = notes();
      sheet.append(left, right);
    } else {
      sheet.replaceChild(left, old);
    }
    counter.textContent = (page + 1) + ' / ' + Math.max(1, selected.photos.length);
    prev.disabled = page === 0; next.disabled = page >= selected.photos.length - 1;
    if (direction && left.offsetWidth && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      flip(old, direction);
    }
  }
  function turn(delta) {
    if (!selected) return;
    const target = Math.max(0, Math.min(selected.photos.length - 1, page + delta));
    if (target === page) return;
    page = target; sound('click'); render(delta);
  }
  function showAlbum(album) {
    open(album.city + ' · ' + album.date.replaceAll('-', '.'), '');
    modal.classList.add('album-modal'); selected = album; page = 0;
    const back = make('button', '返回画册书架', 'back'); back.onclick = catalog; body.append(back);
    sheet = make('div', undefined, 'album-spread'); body.append(sheet);
    const navigation = make('nav', undefined, 'album-pagination'); navigation.setAttribute('aria-label', '画册翻页');
    prev = make('button', '上一页'); next = make('button', '下一页'); counter = make('span'); counter.setAttribute('aria-live','polite');
    prev.onclick = () => turn(-1); next.onclick = () => turn(1); navigation.append(prev, counter, next); body.append(navigation);
    body.append(make('p', '也可使用键盘左右方向键翻页', 'album-keyboard'));
    render(); back.focus();
  }
  modal.addEventListener('keydown', event => {
    if (!selected || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); turn(event.key === 'ArrowLeft' ? -1 : 1); }
  });
  return {catalog, reset};
};
