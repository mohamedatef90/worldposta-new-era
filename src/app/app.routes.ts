import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: 'pricing', redirectTo: 'pricing/posta-workspace', pathMatch: 'full' },
  { path: 'pricing/posta-workspace', loadComponent: () => import('./pages/posta-pricing/posta-pricing.component').then(m => m.PostaPricing), title: 'Posta Workspace Pricing | WorldPosta' },
  { path: 'pricing/cloudedge', loadComponent: () => import('./pages/cloudedge-pricing/cloudedge-pricing.component').then(m => m.CloudEdgePricing), title: 'CloudEdge Pricing | WorldPosta' },
  { path: 'contact', loadComponent: () => import('./pages/contact/contact.component').then(m => m.Contact), title: 'Contact Us | WorldPosta' },
  { path: 'case-studies', loadComponent: () => import('./pages/case-studies/case-studies.component').then(m => m.CaseStudies), title: 'Success Stories | WorldPosta' },
  { path: 'case-studies/:slug', loadComponent: () => import('./pages/case-study/case-study.component').then(m => m.CaseStudy), title: 'Success Story | WorldPosta' },
  { path: 'posta-gate-security', loadComponent: () => import('./pages/posta-gate/posta-gate.component').then(m => m.PostaGate), title: 'Posta Gate — AI-Powered Email Security | WorldPosta' },
  { path: 'our-story', loadComponent: () => import('./pages/our-story/our-story.component').then(m => m.OurStory), title: 'Our Story | WorldPosta' },
  { path: 'posta-portal', loadComponent: () => import('./pages/posta-portal/posta-portal.component').then(m => m.PostaPortal), title: 'Posta Portal — White-Label Email Administration | WorldPosta' },
  { path: 'partners', loadComponent: () => import('./pages/partners/partners.component').then(m => m.Partners), title: 'Partner Program | WorldPosta' },
  { path: 'cloud-based-soc-solutions', loadComponent: () => import('./pages/wpsys-soc/wpsys-soc.component').then(m => m.WpsysSoc), title: 'WPSYS SOC — Cloud-Based SOC Solutions | WorldPosta' },
  { path: 'it-software-automation-tools', loadComponent: () => import('./pages/it-automation/it-automation.component').then(m => m.ItAutomation), title: 'IT Automation | WorldPosta' },
  { path: 'sap-basis-operations', loadComponent: () => import('./pages/sap-basis-operations/sap-basis-operations.component').then(m => m.SapBasisOperations), title: 'SAP Basis Operations | WorldPosta' },
  { path: 'drive', loadComponent: () => import('./pages/drive/drive.component').then(m => m.Drive), title: 'Posta Drive | WorldPosta' },
  { path: 'edge-io', loadComponent: () => import('./pages/edge-io/edge-io.component').then(m => m.EdgeIo), title: 'Edge IO: S3-Compatible Object Storage | WorldPosta CloudEdge' },
  { path: 'posta-identity', loadComponent: () => import('./pages/posta-identity/posta-identity.component').then(m => m.PostaIdentity), title: 'Posta Identity: Single Sign-On, MFA, Passkeys & User Management | WorldPosta' },
  { path: 'posta-form', loadComponent: () => import('./pages/posta-form/posta-form.component').then(m => m.PostaForm), title: 'Posta Form: Free Online Forms, Surveys & Quizzes | WorldPosta' },
  { path: 'posta-note', loadComponent: () => import('./pages/posta-note/posta-note.component').then(m => m.PostaNote), title: 'Posta Note: Notes, Checklists & Notebooks for Your Team | WorldPosta' },
  { path: 'posta-studio', loadComponent: () => import('./pages/posta-studio/posta-studio.component').then(m => m.PostaStudio), title: 'Posta Studio: Online Photo Editor for Posta Drive | WorldPosta' },
  { path: 'posta-workspace', loadComponent: () => import('./pages/posta-workspace/posta-workspace.component').then(m => m.PostaWorkspace), title: 'Posta Workspace: Email, Files, Chat & Meetings in One Place | WorldPosta' },
  { path: 'wpsys', loadComponent: () => import('./pages/wpsys/wpsys.component').then(m => m.Wpsys), title: 'WPSYS — Managed IT Solutions | WorldPosta' },
  { path: 'link', loadComponent: () => import('./pages/link/link.component').then(m => m.PostaLink), title: 'Posta Link — Team Collaboration | WorldPosta' },
  { path: 'sap', loadComponent: () => import('./pages/sap/sap.component').then(m => m.Sap), title: 'SAP Cloud Operations | WorldPosta' },
  { path: 'seamless-migration', loadComponent: () => import('./pages/seamless-migration/seamless-migration.component').then(m => m.SeamlessMigration), title: 'Seamless Migration | WorldPosta' },
  { path: 'mobile-apps', loadComponent: () => import('./pages/mobile-apps/mobile-apps.component').then(m => m.MobileApps), title: 'Mobile Apps | WorldPosta' },
  { path: 'posta-mcp', loadComponent: () => import('./pages/posta-mcp/posta-mcp.component').then(m => m.PostaMcp), title: 'Posta MCP: Connect Your Business to AI | WorldPosta' },
  { path: 'privacy-policy', loadComponent: () => import('./pages/legal/legal.component').then(m => m.LegalPage), data: { doc: 'privacy' }, title: 'Privacy Policy | WorldPosta' },
  { path: 'terms', loadComponent: () => import('./pages/legal/legal.component').then(m => m.LegalPage), data: { doc: 'terms' }, title: 'Terms of Service | WorldPosta' },
  { path: 'cloudspace', loadComponent: () => import('./pages/cloudspace/cloudspace.component').then(m => m.CloudSpace), title: 'CloudSpace — Collaboration & Productivity | WorldPosta' },
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then((module) => module.Home),
    title: 'WorldPosta | Scalable Cloud Infrastructure',
  },
  {
    path: 'posta',
    loadComponent: () => import('./pages/posta/posta.component').then((module) => module.PostaComponent),
    title: 'Posta — Secure Business Email | WorldPosta',
  },
  {
    path: 'cloudedge',
    loadComponent: () => import('./pages/cloudedge/cloudedge.component').then((module) => module.CloudEdgeComponent),
    title: 'CloudEdge — Scalable Cloud Infrastructure | WorldPosta',
  },
  { path: '**', redirectTo: '' },
];








