/* The supplied bronze key accompanies the lock and hinged double doors. */
window.unlockBirthdayDoor=async function(sound){
 const gate=document.querySelector('#gate'),frame=gate.querySelector('.door-frame'),feedback=document.querySelector('#spell-feedback');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const status=document.createElement('p');status.className='entry-status';status.setAttribute('role','status');gate.append(status);
 const key=document.createElement('img');key.src='assets/door-key.png';key.alt='系着红丝带的古铜钥匙';key.className='entry-key';
 const anchor=document.createElement('div');anchor.className='entry-key-anchor';anchor.append(key);frame.append(anchor);
 async function motion(el,frames,duration){const anim=el.animate(frames,{duration:reduced?180:duration,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});await anim.finished;return anim}
 // Decode before the reveal. A missing image must not leave the entrance locked.
 try{await key.decode()}catch{key.hidden=true}
 gate.classList.add('unlocking');feedback.textContent='咒语正确，钥匙正在打开这扇门。';status.textContent='咒语正确 · 你的钥匙已出现';
 await motion(anchor,[{opacity:0,transform:'translate(120px,90px) scale(1.05)'},{opacity:1,transform:'translate(65px,65px) scale(1.05)'}],700);
 status.textContent='插入钥匙';
 await motion(anchor,[{transform:'translate(65px,65px) scale(1.05)'},{transform:'translate(0,0) scale(.7)'}],1000);
 status.textContent='轻轻转动 · 开启小屋';sound('click');
 await motion(key,[{transform:'translate(-42%,-98%) rotate(14deg) rotateY(0deg)'},{transform:'translate(-42%,-98%) rotate(14deg) rotateY(70deg)'}],850);
 gate.classList.add('unlocked');sound('door');
 await motion(anchor,[{opacity:1},{opacity:0}],400);
 status.textContent='门开了，欢迎回家。';gate.classList.add('opening');
 const leaves=[...gate.querySelectorAll('.door-leaf')];
 await Promise.all([
  ...leaves.map((leaf,i)=>motion(leaf,[{transform:'rotateY(0deg)'},{transform:'rotateY('+(i?108:-108)+'deg)'}],1900)),
  motion(gate,[{opacity:1,offset:0},{opacity:1,offset:.55},{opacity:0,offset:1}],1900)
 ]);
 gate.hidden=true;anchor.remove();status.remove();
};
