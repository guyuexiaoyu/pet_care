"use client";

import { useEffect, useRef, useState } from "react";

const products = [{id:1,name:'草莓云朵奶油蛋糕',desc:'鲜甜草莓 · 轻盈奶油 · 松软蛋糕胚',price:198,category:'水果',tag:'人气推荐',img:'https://images.unsplash.com/photo-1464305795204-6f5bbfc7fb81?auto=format&fit=crop&w=700&q=80'},{id:2,name:'经典巴斯克芝士',desc:'浓郁芝香 · 细腻绵密 · 焦香表层',price:168,category:'经典',tag:'经典之选',img:'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=700&q=80'},{id:3,name:'浓情巧克力蛋糕',desc:'醇厚可可 · 柔滑口感 · 甜而不腻',price:188,category:'巧克力',tag:'浓醇可可',img:'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=80'},{id:4,name:'莓果花园蛋糕',desc:'缤纷莓果 · 柔软奶油 · 清新酸甜',price:218,category:'水果',tag:'季节限定',img:'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=700&q=80'}];
const slides = [
  { image: "/assets/store-display.png", alt: "摆满手作蛋糕的店内展示区", label: "甜蜜展示区", en: "01 / CAKE DISPLAY", description: "一眼望见，今日的新鲜甜蜜" },
  { image: "/assets/store-seating.png", alt: "阳光洒落的温馨堂食休憩区", label: "悠享休憩区", en: "02 / COZY SEATING", description: "坐下来，把时光留给自己" },
  { image: "/assets/store-baking.png", alt: "温暖明亮的手作烘焙区", label: "手作烘焙区", en: "03 / BAKING STUDIO", description: "每一份心意，都从这里开始" },
];

export default function Home() {
  const [filter, setFilter] = useState("全部");
  const [cart, setCart] = useState([]);
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(null);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [carouselVersion, setCarouselVersion] = useState(0);
  const bagRef = useRef(null);
  const closeRef = useRef(null);
  const addedTimer = useRef(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => setSlide(current => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, carouselVersion]);
  useEffect(() => () => window.clearTimeout(addedTimer.current), []);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKeyDown = event => { if (event.key === "Escape") closeCart(); };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);
  function closeCart() { setOpen(false); bagRef.current?.focus(); }
  function addProduct(product) {
    setCart(current => [...current, product]);
    setAdded(product.id);
    window.clearTimeout(addedTimer.current);
    addedTimer.current = window.setTimeout(() => setAdded(null), 1200);
  }

  const bagButton = <button className="bag" ref={bagRef} onClick={() => setOpen(true)} aria-label="打开购物袋">购物袋 <span>{cart.length}</span></button>;
  const productSection = <>
    <div className="filters" aria-label="蛋糕分类">
      {[["全部", "全部蛋糕"], ["水果", "水果蛋糕"], ["经典", "经典口味"], ["巧克力", "浓醇巧克力"]].map(([value, label]) => <button key={value} className={"filter" + (filter === value ? " active" : "")} onClick={() => setFilter(value)}>{label}</button>)}
    </div>
    <div className="products" id="productList">{products.filter(product => filter === "全部" || product.category === filter).map(product => <article className="product" key={product.id}>
      <div className="product-image"><img src={product.img} alt={product.name} loading="lazy" /><span className="tag">{product.tag}</span></div>
      <div className="product-info"><div className="product-top"><h3>{product.name}</h3><span className="price">¥{product.price}</span></div><p>{product.desc}</p><button className="add" onClick={() => addProduct(product)}>{added === product.id ? "已加入 ✓" : "加入购物袋 ＋"}</button></div>
    </article>)}</div>
  </>;
  const carousel = <div className="store-carousel" role="region" aria-roledescription="轮播图" aria-label="店内环境" onMouseEnter={() => setPaused(true)} onMouseLeave={event => { if (!event.currentTarget.contains(document.activeElement)) setPaused(false); }} onFocus={() => setPaused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget) && !event.currentTarget.matches(":hover")) setPaused(false); }}>
    {slides.map((item, index) => <div key={item.label} className={"store-slide" + (slide === index ? " active" : "")} role="group" aria-roledescription="幻灯片" aria-label={`${index + 1} / 3`} hidden={slide !== index}><img src={item.image} alt={item.alt} loading={index ? "lazy" : undefined} /><div className="store-caption"><span>{item.en}</span><h3>{item.label}</h3><p>{item.description}</p></div></div>)}
    <div className="store-controls" aria-label="选择店内区域">{slides.map((item, index) => <button key={item.label} className={"store-dot" + (slide === index ? " active" : "")} aria-label={`查看${item.label}`} aria-current={slide === index ? "true" : undefined} onClick={() => { setSlide(index); setCarouselVersion(current => current + 1); }} />)}</div>
  </div>;
  const cartDrawer = <div className={"drawer-bg" + (open ? " open" : "")} id="drawer" aria-hidden={!open} onClick={event => { if (event.target === event.currentTarget) closeCart(); }}><aside className="drawer" role="dialog" aria-modal="true" aria-label="购物袋"><div className="drawer-head"><h2>你的购物袋</h2><button className="close" ref={closeRef} onClick={closeCart} aria-label="关闭购物袋">×</button></div><div className="cart-items">{cart.length ? cart.map((product, index) => <div className="cart-item" key={index}><img src={product.img} alt="" /><div><h3>{product.name}</h3><p>¥{product.price}</p></div><button className="remove" aria-label={`移除${product.name}`} onClick={() => setCart(current => current.filter((_, i) => i !== index))}>移除</button></div>) : <p className="empty">购物袋还是空的，挑一份喜欢的甜蜜吧 ♡</p>}</div><div className="cart-bottom"><div className="total"><span>合计</span><strong>¥{cart.reduce((sum, product) => sum + product.price, 0)}</strong></div><button className="btn" onClick={() => window.alert("感谢你的喜欢！这是展示页面，暂不支持在线支付。")}>去结算 →</button><p className="notice">这是展示页面，暂不支持在线支付。</p></div></aside></div>;
  return <>

<div className="topbar">把甜蜜留给值得庆祝的每一天 ✦</div>
<header className="header"><a className="logo" href="#">莓好时光<small>BERRY MOMENTS</small></a><nav className="nav"><a href="#products">甜蜜蛋糕</a><a href="#story">我们的故事</a><a href="#contact">联系我们</a></nav><div className="header-right">{bagButton}</div></header>
<main><section className="hero"><div className="hero-copy"><div className="eyebrow">BAKED WITH LOVE, JUST FOR YOU</div><h1>生活需要一点<br /><em>甜甜的仪式感</em></h1><p>用新鲜食材和细腻心意，烘焙每一份甜蜜。<br />让平凡的日子，也有值得回味的美好。</p><a className="btn" href="#products">探索甜蜜蛋糕 <span>↗</span></a><div className="hero-note">A LITTLE SWEETNESS, A LOT OF HAPPINESS.</div></div><div className="hero-image" role="img" aria-label="精致的手作蛋糕"></div></section>
<section className="features"><div className="feature"><span className="icon">✿</span><div><strong>新鲜现做</strong><p>用心制作每一份甜蜜</p></div></div><div className="feature"><span className="icon">♧</span><div><strong>甄选食材</strong><p>好味道源于好原料</p></div></div><div className="feature"><span className="icon">♡</span><div><strong>手作心意</strong><p>为特别的你用心烘焙</p></div></div></section>
<section className="section" id="products"><div className="section-heading"><div className="eyebrow">OUR SWEET CREATIONS</div><h2>人气甜蜜推荐</h2><p>每一口，都是生活赠予的小小幸福</p></div>{productSection}</section>
<section className="section store" id="store"><div className="section-heading"><div className="eyebrow">A LITTLE SPACE FOR SWEETNESS</div><h2>走进莓好时光</h2><p>在温柔的角落里，慢慢享受甜蜜时光</p></div>{carousel}</section><section className="story" id="story"><div className="story-img" role="img" aria-label="烘焙制作时光"></div><div className="story-copy"><div className="eyebrow">A LITTLE ABOUT US</div><h2>把喜欢，做成蛋糕</h2><p>我们相信，好的甜点不需要太多修饰。选用喜爱的食材，花时间认真制作，让奶油的轻盈、果实的清甜，成为记忆里温柔的味道。</p><p>无论是庆祝重要时刻，还是犒赏平凡的一天，愿这里总有一份甜，刚好适合你。</p><a href="#products">寻找你的专属甜蜜 →</a></div></section></main>
<footer id="contact"><div className="footer"><div><a className="logo" href="#">莓好时光<small>BERRY MOMENTS</small></a><p>为每一个值得纪念的时刻，<br />送上一点甜蜜的心意。</p></div><div className="footer-right"><div><a href="#products">选购蛋糕</a><a href="#story">品牌故事</a><a href="mailto:hello@berrymoments.example">联系我们</a></div><p>每天都有新鲜出炉的好心情<br />营业时间 10:00 — 20:00</p></div></div><div className="copyright">© 2026 BERRY MOMENTS. MADE WITH LOVE.</div></footer>
{cartDrawer}
  </>;
}
