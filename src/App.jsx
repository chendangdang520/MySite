import React, { useState } from "react";
import {
  ArrowUpRight,
  Brush,
  Gamepad2,
  Mail,
  MapPin,
  PenTool,
  Target,
} from "lucide-react";
import Aurora from "./components/Aurora.jsx";
import BorderGlow from "./components/BorderGlow.jsx";
import ProfileCard from "./components/ProfileCard.jsx";

const navItems = ["首页", "个人经历", "精选项目", "个人优势", "联系"];

const stats = [
  { value: "20+", label: "作品与拆解沉淀" },
  { value: "1", label: "完整策划案方向" },
  { value: "4", label: "核心能力模块" },
  { value: "2026", label: "持续更新" },
];

const projects = [
  {
    type: "绘画作品集",
    title: "绘画作品集",
    desc: "点击查看你的其他绘画作品。",
    meta: "Personal Drawing",
    imageClass: "artwork-one",
    kind: "drawing",
  },
  {
    type: "游戏拆解",
    title: "游戏拆解",
    desc: "围绕核心循环、关卡节奏、商业化与用户体验做结构化分析。",
    meta: "Game Breakdown",
    imageClass: "artwork-two",
    kind: "analysis",
  },
  {
    type: "个人设计案",
    title: "个人设计案",
    desc: "覆盖玩法目标、系统规则、配置表、验证指标与落地风险。",
    meta: "Design Document",
    imageClass: "artwork-three",
    kind: "design",
  },
];

const drawingGallery = [
  { title: "阿格莱雅", src: "/media/agaleya.jpg", mediaType: "image", note: "主封面作品" },
  { title: "爱莉希雅 1", src: "/media/artworks/爱莉希雅1.mp4", mediaType: "video", note: "绘画视频" },
  { title: "爱莉希雅 2", src: "/media/artworks/爱莉希雅2.jpg", mediaType: "image", note: "绘画作品" },
  { title: "八重神子", src: "/media/artworks/八重神子.jpg", mediaType: "image", note: "绘画作品" },
  { title: "大慈树王", src: "/media/artworks/大慈树王.jpg", mediaType: "image", note: "绘画作品" },
  { title: "大头 1", src: "/media/artworks/大头1.jpg", mediaType: "image", note: "绘画作品" },
  { title: "大头 2", src: "/media/artworks/大头2.jpg", mediaType: "image", note: "绘画作品" },
  { title: "海月", src: "/media/artworks/海月.jpg", mediaType: "image", note: "绘画作品" },
  { title: "幻阙歌", src: "/media/artworks/幻阙歌.jpg", mediaType: "image", note: "绘画作品" },
  { title: "凯文", src: "/media/artworks/凯文.mp4", mediaType: "video", note: "绘画视频" },
  { title: "雷电影", src: "/media/artworks/雷电影.jpg", mediaType: "image", note: "绘画作品" },
  { title: "雷电影 2", src: "/media/artworks/雷电影2.jpg", mediaType: "image", note: "绘画作品" },
  { title: "丽塔", src: "/media/artworks/丽塔.jpg", mediaType: "image", note: "绘画作品" },
  { title: "妮露", src: "/media/artworks/妮露.jpg", mediaType: "image", note: "绘画作品" },
  { title: "珊瑚宫心海", src: "/media/artworks/珊瑚宫心海.jpg", mediaType: "image", note: "绘画作品" },
  { title: "图书馆", src: "/media/artworks/图书馆.jpg", mediaType: "image", note: "绘画作品" },
  { title: "王昭君", src: "/media/artworks/王昭君.jpg", mediaType: "image", note: "绘画作品" },
  { title: "小鹿男", src: "/media/artworks/小鹿男.jpg", mediaType: "image", note: "绘画作品" },
  { title: "薪炎永燃", src: "/media/artworks/薪炎永燃.jpg", mediaType: "image", note: "绘画作品" },
  { title: "仲夏夜之梦 1", src: "/media/artworks/仲夏夜之梦1.jpg", mediaType: "image", note: "绘画作品" },
  { title: "仲夏夜之梦 2", src: "/media/artworks/仲夏夜之梦2.jpg", mediaType: "image", note: "绘画作品" },
  { title: "仲夏夜之梦 3", src: "/media/artworks/仲夏夜之梦3.jpg", mediaType: "image", note: "绘画作品" },
];

const analysisPapers = [
  { title: "开心消消乐", subtitle: "休闲消除产品拆解", file: "/media/analysis/开心消消乐_休闲消除产品拆解.pdf", pages: 17, note: "休闲消除产品" },
  { title: "王者荣耀", subtitle: "拆解", file: "/media/analysis/王者荣耀_拆解.pdf", pages: 20, note: "MOBA 体验拆解" },
  { title: "王者荣耀商业化", subtitle: "皮肤、战令、礼包与无双祈愿分析", file: "/media/analysis/王者荣耀商业化内容拆解_皮肤战令礼包与无双祈愿分析.pdf", pages: 21, note: "商业化内容拆解" },
  { title: "阴阳师", subtitle: "长线运营与游戏体验拆解", file: "/media/analysis/阴阳师_长线运营与游戏体验拆解.pdf", pages: 18, note: "长线运营拆解" },
  { title: "原神", subtitle: "长线运营与游戏体验拆解", file: "/media/analysis/原神_长线运营与游戏体验拆解.pdf", pages: 25, note: "长线运营拆解" },
];

const designPapers = [
  { title: "星阙之下", subtitle: "1.0 个人设计案", file: "/media/design/星阙之下_1.0.pdf", pages: 1, note: "个人设计案" },
];
const strengths = [
  {
    icon: Brush,
    title: "系统拆解",
    desc: "能把模糊需求拆成具体功能、流程、状态流转和配置字段。",
  },
  {
    icon: Gamepad2,
    title: "玩法分析",
    desc: "长期体验 MOBA、二次元、开放世界和休闲消除，关注核心循环与关卡节奏。",
  },
  {
    icon: Target,
    title: "文档表达",
    desc: "能输出需求说明、接口文档、模块说明、配置表和验证指标。",
  },
  {
    icon: PenTool,
    title: "技术协作",
    desc: "有 Java、数据库、接口、权限和数据流转基础，便于和程序对齐需求。",
  },
];

function App() {
  const [activeProject, setActiveProject] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [pdfPreview, setPdfPreview] = useState(null);

  return (
    <main className="site-shell">
      <Hero />
      <Profile />
      <FeaturedProjects onOpenProject={setActiveProject} />
      <Strengths />
      <Contact />
      {activeProject ? (
        <ProjectModal
          project={activeProject}
          onClose={() => setActiveProject(null)}
          onPreview={setPreviewItem}
          onOpenPdf={setPdfPreview}
        />
      ) : null}
      {previewItem ? <ArtworkPreview item={previewItem} onClose={() => setPreviewItem(null)} /> : null}
      {pdfPreview ? <PdfPreview item={pdfPreview} onClose={() => setPdfPreview(null)} /> : null}
    </main>
  );
}

function Hero() {
  return (
    <section className="hero-section" id="home">
      <video
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
        poster="/hero-poster.svg"
        aria-hidden="true"
      >
        <source
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
          type="video/mp4"
        />
      </video>
      <div className="hero-fallback" aria-hidden="true" />
      <div className="hero-aurora" aria-hidden="true">
        <Aurora
          colorStops={["#EC4899", "#B497CF", "#5227FF"]}
          blend={0.62}
          amplitude={1.35}
          speed={0.42}
        />
      </div>
      <nav className="top-nav" aria-label="主导航">
        <a className="brand" href="#home" aria-label="返回首页">
          <span className="brand-mark">Portfolio</span>
          <span>2026</span>
        </a>
        <div className="nav-links">
          {navItems.map((item) => (
            <a
              key={item}
              href={
                item === "首页"
                  ? "#home"
                  : item === "个人经历"
                    ? "#profile"
                    : item === "精选项目"
                      ? "#projects"
                      : item === "个人优势"
                        ? "#strengths"
                        : "#contact"
              }
            >
              {item}
            </a>
          ))}
        </div>
        <a className="nav-cta" href="mailto:2791311734@qq.com">
          <Mail size={18} aria-hidden="true" />
          联系我
        </a>
      </nav>

      <div className="container hero-content">
        <p className="eyebrow">Drawing / Analysis / Planning</p>
        <h1>陈嘉鹏</h1>
        <p className="hero-copy">
          27应届，计算机科学与技术本科。这里集中展示我的个人绘画作品、游戏拆解和个人设计案。
        </p>
        <div className="hero-actions">
          <a className="primary-btn" href="#projects">
            查看作品入口
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <a className="secondary-btn" href="#profile">
            了解我
          </a>
        </div>
      </div>
      <div className="hero-scroll">
        <span>Selected Portfolio</span>
      </div>
    </section>
  );
}

function Profile() {
  return (
    <section className="profile-section" id="profile">
      <div className="container profile-grid">
        <div className="portrait-wrap">
          <ProfileCard
            className="portfolio-profile-card"
            name="陈嘉鹏"
            title="学生 · 游戏策划方向"
            handle="chjp"
            status="27届应届"
            contactText="联系我"
            avatarUrl="/media/profile-photo.jpg"
            miniAvatarUrl="/media/profile-photo.jpg"
            showUserInfo
            enableTilt
            enableMobileTilt={false}
            behindGlowEnabled
            behindGlowColor="rgba(255, 255, 255, 0.24)"
            behindGlowSize="42%"
            innerGradient="linear-gradient(145deg, rgba(255,255,255,0.12) 0%, rgba(95,100,110,0.18) 46%, rgba(0,0,0,0.92) 100%)"
            onContactClick={() => {
              window.location.href = "mailto:yourname@example.com";
            }}
          />
        </div>
        <div className="profile-copy">
          <p className="section-kicker">PROFILE</p>
          <h2>个人经历</h2>
          <p>
            我是中南大学计算机科学与技术本科在读，长期关注 MOBA、二次元、开放世界和休闲消除产品，能够从玩家体验、系统结构和关卡节奏角度拆解游戏。
          </p>
          <p>
            现阶段重点在做三类作品：个人绘画、游戏拆解和个人设计案，并把想法整理成可落地的策划文档、配置表和验证指标。
          </p>
          <div className="contact-line">
            <span>
              <Mail size={18} aria-hidden="true" />
              2791311734@qq.com
            </span>
            <span>
              <MapPin size={18} aria-hidden="true" />
              湖南长沙
            </span>
          </div>
          <div className="stats-grid">
            {stats.map((stat) => (
              <div className="stat-item" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturedProjects({ onOpenProject }) {
  return (
    <section className="projects-section" id="projects">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">SELECTED WORKS</p>
            <h2>精选项目</h2>
          </div>
        </div>
        <div className="project-grid">
          {projects.map((project, index) => (
            <BorderGlow
              key={project.title}
              className="project-card-glow"
              edgeSensitivity={24}
              glowColor={index === 0 ? "190 78 76" : index === 1 ? "318 84 74" : "256 86 72"}
              backgroundColor="#050505"
              borderRadius={8}
              glowRadius={34}
              glowIntensity={0.82}
              coneSpread={20}
              fillOpacity={0.18}
              animated={index === 0}
              colors={
                index === 0
                  ? ["#B497CF", "#38BDF8", "#F2F2EE"]
                  : index === 1
                    ? ["#EC4899", "#B497CF", "#5227FF"]
                    : ["#5227FF", "#38BDF8", "#F2F2EE"]
              }
            >
              <article
                className="project-card project-card--clickable"
                onClick={() => onOpenProject(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onOpenProject(project);
                  }
                }}
              >
                <div className={`project-visual ${project.imageClass}`}>
                  {project.kind === "drawing" ? (
                    <img className="project-cover-image" src="/media/agaleya.jpg" alt="阿格莱雅 绘画封面" />
                  ) : null}
                  <div className="project-cover-overlay" />
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <small>{project.meta}</small>
                  <strong>{project.title}</strong>
                </div>
                <div className="project-info">
                  <p>{project.type}</p>
                  <h3>{project.title}</h3>
                  <span>{project.desc}</span>
                </div>
              </article>
            </BorderGlow>
          ))}
        </div>
      </div>
    </section>
  );
}

function Strengths() {
  return (
    <section className="strengths-section" id="strengths">
      <div className="container">
        <div className="section-heading">
          <p className="section-kicker">CAPABILITY</p>
          <h2>个人优势</h2>
        </div>
        <div className="strength-grid">
          {strengths.map(({ icon: Icon, title, desc }) => (
            <article className="strength-card border-glow-lite" key={title}>
              <div className="icon-box">
                <Icon size={24} aria-hidden="true" />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectModal({ project, onClose, onPreview, onOpenPdf }) {
  if (!project) return null;

  return (
    <div className="project-modal-backdrop" role="dialog" aria-modal="true" aria-label={project.title}>
      <div className="project-modal">
        <button className="project-modal-close" type="button" onClick={onClose} aria-label="关闭">
          ×
        </button>
        <div className="project-modal-head">
          <p className="section-kicker">PROJECT VIEW</p>
          <h2>{project.title}</h2>
          <p>
            {project.kind === "drawing"
              ? "这是你的绘画作品集入口。后面你把其它绘画作品发我，我可以直接继续补进这个画廊。"
              : project.kind === "analysis"
                ? "这里收纳你的五份拆解案，点卡片即可打开 PDF。"
                : "这里收纳你的个人设计案，点卡片即可打开 PDF。"}
          </p>
        </div>

        {project.kind === "drawing" ? (
          <div className="drawing-gallery">
            {drawingGallery.map((item) => (
              <button
                className="drawing-tile"
                key={item.title}
                type="button"
                onClick={() => onPreview?.(item)}
              >
                {item.mediaType === "video" ? (
                  <video className="drawing-media" src={item.src} playsInline muted preload="metadata" />
                ) : (
                  <img className="drawing-media" src={item.src} alt={item.title} loading="lazy" />
                )}
                <div className="drawing-caption">
                  <strong>{item.title}</strong>
                  <span>{item.note}</span>
                </div>
              </button>
            ))}
          </div>
        ) : project.kind === "analysis" ? (
          <div className="analysis-grid">
            {analysisPapers.map((paper) => (
              <button className="analysis-card" type="button" key={paper.title} onClick={() => onOpenPdf?.(paper)}>
                <div className="analysis-card-cover">
                  <span>{paper.title}</span>
                  <small>{paper.note}</small>
                </div>
                <div className="analysis-card-body">
                  <strong>{paper.subtitle}</strong>
                  <span>{paper.pages} 页 PDF</span>
                </div>
              </button>
            ))}
          </div>        ) : (
          <div className="analysis-grid">
            {designPapers.map((paper) => (
              <button className="analysis-card" type="button" key={paper.title} onClick={() => onOpenPdf?.(paper)}>
                <div className="analysis-card-cover analysis-card-cover--design">
                  <span>{paper.title}</span>
                  <small>{paper.note}</small>
                </div>
                <div className="analysis-card-body">
                  <strong>{paper.subtitle}</strong>
                  <span>{paper.pages} 页 PDF</span>
                </div>
              </button>
            ))}
          </div>        )}
      </div>
    </div>
  );
}

function ArtworkPreview({ item, onClose }) {
  if (!item) return null;

  return (
    <div className="preview-backdrop" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <div className="preview-panel" onClick={(event) => event.stopPropagation()}>
        <button className="project-modal-close" type="button" onClick={onClose} aria-label="关闭预览">
          ×
        </button>
        {item.mediaType === "video" ? (
          <video className="preview-media" src={item.src} controls autoPlay playsInline />
        ) : (
          <img className="preview-media" src={item.src} alt={item.title} />
        )}
        <div className="preview-caption">
          <strong>{item.title}</strong>
          <span>{item.note}</span>
        </div>
      </div>
    </div>
  );
}

function PdfPreview({ item, onClose }) {
  if (!item) return null;

  return (
    <div className="preview-backdrop" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <div className="preview-panel preview-panel--pdf" onClick={(event) => event.stopPropagation()}>
        <button className="project-modal-close" type="button" onClick={onClose} aria-label="关闭预览">
          ×
        </button>
        <iframe className="pdf-frame" src={item.file} title={item.title} />
        <div className="preview-caption">
          <strong>{item.title} · {item.subtitle}</strong>
          <span>{item.pages} 页 PDF</span>
        </div>
      </div>
    </div>
  );
}

function Contact() {
  return (
    <section className="contact-section" id="contact">
      <div className="container contact-layout">
        <p className="section-kicker">CONTACT</p>
        <h2>期待把想法推进到真正可玩的体验。</h2>
        <div className="contact-actions">
          <a className="primary-btn" href="mailto:2791311734@qq.com">
            <Mail size={18} aria-hidden="true" />
            2791311734@qq.com
          </a>
          <a className="secondary-btn" href="#home">
            返回首页
          </a>
        </div>
      </div>
    </section>
  );
}

export default App;


