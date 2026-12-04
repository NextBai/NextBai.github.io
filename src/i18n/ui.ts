import type { Lang } from './utils';

export const ui = {
  zh: {
    nav: { home: '首頁', publications: '研究與論文', projects: '精選專案', about: '關於與聯絡' },
    common: { viewPaper: '查看論文', viewProject: '查看專案', sourceCode: '原始碼', doi: 'DOI', featured: '精選', all: '全部', back: '返回', research: '研究', selectedWork: '精選著作', work: '專案', path: '學經歷', connect: '聯絡', profile: '個人檔案', role: '個人角色', status: '狀態', topics: '主題', writing: '文章' },
    home: {
      research: '研究主軸',
      selectedPublications: '精選著作',
      selectedProjects: '代表專案',
      writing: '文章與筆記',
      timeline: '學經歷與獲獎',
      contact: '聯絡',
    },
    publications: { title: '研究與論文', subtitle: '從手語辨識到胸腔 X 光與可靠預測，整理目前的研究與投稿。', status: { 'conference-paper': '會議論文', preprint: '預印本', submission: '投稿' } },
    projects: { title: '精選專案', subtitle: '從模型研究到可部署系統，選取能代表研究與工程能力的作品。', filter: '篩選專案', status: { deployed: '已部署', prototype: '原型', 'research-prototype': '研究原型', 'design-study': '設計研究', 'team-project': '團隊專題' }, categories: { all: '全部', research: '研究', systems: '系統', creative: '創意編程', team: '團隊專題' }, tierHeading: '組合分層', tier: { T1: '對外入口', T2: '公開旗艦', T3: '研究資產', T4: '私人系統', T5: '歸檔與課程' }, evidenceHeading: '驗證狀態', evidence: { verified: '已驗證', 'research-claim': '研究宣稱' }, evidenceNote: '查證依據' },
    about: { title: '關於白東衢', biography: '個人介紹', education: '學經歷', interests: '研究興趣', contact: '公開聯絡方式' },
  },
  en: {
    nav: { home: 'Home', publications: 'Research & Publications', projects: 'Selected Projects', about: 'About & Contact' },
    common: { viewPaper: 'View paper', viewProject: 'View project', sourceCode: 'Source code', doi: 'DOI', featured: 'Featured', all: 'All', back: 'Back', research: 'Research', selectedWork: 'Selected work', work: 'Work', path: 'Path', connect: 'Connect', profile: 'Profile', role: 'Role', status: 'Status', topics: 'Topics', writing: 'Writing' },
    home: { research: 'Research focus', selectedPublications: 'Selected publications', selectedProjects: 'Selected projects', writing: 'Writing', timeline: 'Education & Awards', contact: 'Contact' },
    publications: { title: 'Research & Publications', subtitle: 'Work spanning sign-language recognition, chest X-ray analysis, and reliable prediction.', status: { 'conference-paper': 'Conference paper', preprint: 'Preprint', submission: 'Submission' } },
    projects: { title: 'Selected Projects', subtitle: 'A curated selection of research prototypes, deployed systems, and engineering work.', filter: 'Filter projects', status: { deployed: 'Deployed', prototype: 'Prototype', 'research-prototype': 'Research prototype', 'design-study': 'Design study', 'team-project': 'Team project' }, categories: { all: 'All', research: 'Research', systems: 'Systems', creative: 'Creative coding', team: 'Team project' }, tierHeading: 'Portfolio tier', tier: { T1: 'Entry point', T2: 'Public flagship', T3: 'Research asset', T4: 'Private system', T5: 'Archived and coursework' }, evidenceHeading: 'Evidence status', evidence: { verified: 'Verified', 'research-claim': 'Research claim' }, evidenceNote: 'What was checked' },
    about: { title: 'About Lawrence Bai', biography: 'Biography', education: 'Education', interests: 'Research interests', contact: 'Public contact links' },
  },
} satisfies Record<Lang, Record<string, unknown>>;
