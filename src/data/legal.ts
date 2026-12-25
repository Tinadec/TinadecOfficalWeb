export type LegalDocKind = 'terms' | 'privacy'
export type LegalLocale = 'zh-CN' | 'en'

export interface LegalSection {
  id: string
  heading: string
  paragraphs: string[]
  bullets?: string[]
}

export interface LegalDoc {
  title: string
  subtitle: string
  updatedLabel: string
  effectiveDate: string
  intro: string
  sections: LegalSection[]
}

const CONTACT_EMAIL = 'tinadec@lincube.top'
const EFFECTIVE_DATE = '2026-12-26'

export const LEGAL_DOCS: Record<LegalDocKind, Record<LegalLocale, LegalDoc>> = {
  terms: {
    'zh-CN': {
      title: '服务条款',
      subtitle: '适用于 Lincube 统一账号、TinadecDenv 官方云、TinadecOffice 桌面端及 Tinadec 官网。',
      updatedLabel: '最后更新日期',
      effectiveDate: EFFECTIVE_DATE,
      intro:
        '欢迎使用 Tinadec 与 Lincube 提供的软件与云端服务（以下统称“本服务”）。当您注册、登录、访问或使用 https://ai.lincube.top、https://denv.lincube.top、https://auth.lincube.top 或 TinadecOffice 等相关产品时，即表示您已阅读并同意遵守本服务条款。',
      sections: [
        {
          id: 'scope',
          heading: '1. 服务范围',
          paragraphs: [
            '本服务涵盖 Lincube 统一身份认证与账号中心（auth.lincube.top）、TinadecDenv 官方云协作平台（denv.lincube.top）、Tinadec 官方网站（ai.lincube.top）以及 TinadecOffice 等客户端软件。',
            '如果您自行部署 TinadecDenv、TinadecCore、TinadecTerminal 或 TinadecUI 等开源/源代码可用项目，相关使用行为同时受对应仓库内随附的开源许可证条款约束。',
          ],
        },
        {
          id: 'account',
          heading: '2. 账号与安全',
          paragraphs: [
            '您需提供真实、有效的邮箱或通过支持的第三方平台（如 GitHub、飞书、Discord、Microsoft 个人账号）及 Passkey 登录本服务。',
            '我们禁止使用一次性临时邮箱或滥用 `+` 别名批量注册。',
          ],
          bullets: [
            '请妥善保管您的密码、Passkey、个人访问令牌（PAT）及已绑定的节点设备凭据；',
            '您应对自己账号下发生的所有操作负责，发现未授权访问请立即修改密码、撤销会话并联系我们；',
            '为保障账号安全，系统对连续失败登录启用临时锁定与人机校验（Cap）机制。',
          ],
        },
        {
          id: 'acceptable-use',
          heading: '3. 可接受使用规范',
          paragraphs: ['使用本服务时，您不得从事以下行为：'],
          bullets: [
            '违反适用法律法规，传播违法、暴力、欺诈、骚扰或侵犯他人知识产权的内容；',
            '通过脚本、多账号、临时邮箱或伪造信息刷取免费配额、活动兑换码或滥用社区福利；',
            '对本服务进行未经授权的渗透、爆破、拒绝服务攻击、逆向绕过限额或干扰其他用户正常使用；',
            '利用本服务发送垃圾邮件、恶意软件或未获授权的自动化批量请求。',
          ],
        },
        {
          id: 'billing',
          heading: '4. 订阅套餐、兑换码与企业服务',
          paragraphs: [
            'TinadecDenv 官方云按工作区维度提供免费体验（Free）及付费订阅方案（Lite $10/月、Pro 5x $50/月、Max $200/月，具体席位与设备配额以 https://denv.lincube.top/pricing 页面实时公示为准）。',
            '付费订阅通过 Stripe 等合规支付服务商处理；续费周期、取消订阅与发票事宜可在账号控制台或 Stripe 账单门户管理。如对计费或企业定制有疑问，请发送邮件至 tinadec@lincube.top。',
            '官方发放的活动兑换码仅限本人按规定使用，严禁转售、倒卖、公开传播或用于恶意套利；如发现违规获取，我们有权收回对应权益。',
          ],
        },
        {
          id: 'ai-output',
          heading: '5. AI 智能体输出与审批责任',
          paragraphs: [
            'TinadecOffice 与 TinadecDenv 协助人类成员与 AI 智能体协作执行任务。AI 生成的代码、文案、分析或命令可能存在不准确或遗漏。',
            '在执行文件写入、终端命令、外部请求或部署操作前，请务必通过人工审批门与检查点自行审查确认。AI 输出不构成法律、医疗、财务或专业合规建议。',
          ],
        },
        {
          id: 'content-ip',
          heading: '6. 用户内容与知识产权',
          paragraphs: [
            '您在工作区中创建、上传或传输的文本、代码、画布与文件归您或对应权利人所有。为正常运行本服务（如实时同步、备份与展示），您授予我们在服务范围内必要且非独占的技术处理许可。',
            'Tinadec / Lincube 的品牌标识、界面设计、官网文案与闭源服务组件归 Tinadec / Lincube 所有；开源组件以各仓库 LICENSE 文件为准。',
          ],
        },
        {
          id: 'availability',
          heading: '7. 服务变更、暂停与免责',
          paragraphs: [
            '我们会尽力保持服务稳定与数据安全，但不保证服务永不中断或零缺陷。本服务按“现状”和“可用”基础提供。',
            '如您违反本条款、存在安全风险或经合理通知后仍未处理违规内容，我们有权限制功能、暂停或终止相关账号或工作区。',
            '在适用法律允许的最大范围内，我们对间接损失、利润损失或因用户未审查 AI 输出/未妥善备份引发的损失不承担责任。',
          ],
        },
        {
          id: 'updates',
          heading: '8. 条款更新与联系我们',
          paragraphs: [
            '我们可能随产品演进不时更新本服务条款，重大变更将通过官网页面、产品公告或邮箱通知。继续使用本服务即视为接受更新后的条款。',
            `如对本条款有任何疑问、举报违规或需要协助，请联系：${CONTACT_EMAIL}。`,
          ],
        },
      ],
    },
    en: {
      title: 'Terms of Service',
      subtitle: 'Applies to Lincube Account, TinadecDenv Official Cloud, TinadecOffice Desktop, and the Tinadec website.',
      updatedLabel: 'Last updated',
      effectiveDate: EFFECTIVE_DATE,
      intro:
        'Welcome to the software and cloud services provided by Tinadec and Lincube (collectively, the “Service”). By creating an account, signing in, accessing, or using https://ai.lincube.top, https://denv.lincube.top, https://auth.lincube.top, or TinadecOffice, you agree to these Terms of Service.',
      sections: [
        {
          id: 'scope',
          heading: '1. Scope of Service',
          paragraphs: [
            'The Service includes Lincube unified authentication and Account Center (auth.lincube.top), TinadecDenv Official Cloud (denv.lincube.top), the Tinadec website (ai.lincube.top), and companion desktop applications such as TinadecOffice.',
            'Self-hosted or source-available repositories (such as TinadecDenv, TinadecCore, TinadecTerminal, and TinadecUI) are additionally governed by the license files shipped in their respective repositories.',
          ],
        },
        {
          id: 'account',
          heading: '2. Accounts & Security',
          paragraphs: [
            'You must sign up with a valid email address, a supported third-party identity provider (GitHub, Feishu, Discord, or personal Microsoft account), or Passkey.',
            'Registering in bulk using disposable email domains or abusing `+` subaddress aliases is prohibited.',
          ],
          bullets: [
            'Keep your passwords, Passkeys, personal access tokens (PATs), and bound node credentials secure;',
            'You are responsible for activity under your account. Rotate credentials, revoke sessions, and notify us promptly if you suspect unauthorized access;',
            'For security, we enforce automated human verification (Cap) and temporary lockout after repeated failed sign-in attempts.',
          ],
        },
        {
          id: 'acceptable-use',
          heading: '3. Acceptable Use',
          paragraphs: ['You agree not to use the Service to:'],
          bullets: [
            'Violate applicable laws or publish illegal, violent, fraudulent, harassing, or infringing content;',
            'Farm free quotas, promotional redemption codes, or community perks using scripts, multiple accounts, or temporary emails;',
            'Probe, brute-force, launch denial-of-service attacks against, bypass limits of, or disrupt the Service or other users;',
            'Distribute spam, malware, or unauthorized automated bulk traffic.',
          ],
        },
        {
          id: 'billing',
          heading: '4. Plans, Redemption Codes & Enterprise',
          paragraphs: [
            'TinadecDenv Official Cloud offers workspace-scoped Free starter access and paid plans (Lite $10/mo, Pro 5x $50/mo, Max $200/mo; exact member and worker limits are listed at https://denv.lincube.top/pricing).',
            'Payments are processed securely by Stripe. Subscription renewal, cancellation, and billing management are available via your workspace console or the Stripe billing portal. For billing inquiries or enterprise plans, email tinadec@lincube.top.',
            'Promotional redemption codes are strictly for intended personal use and may not be resold, traded, or abused. We may revoke entitlements obtained in violation of these Terms.',
          ],
        },
        {
          id: 'ai-output',
          heading: '5. AI Agent Output & Review Responsibility',
          paragraphs: [
            'TinadecOffice and TinadecDenv help humans collaborate with AI agents. AI-generated code, text, plans, or commands may contain errors or omissions.',
            'Always review changes via approval gates and checkpoints before applying file edits, running shell commands, or deploying systems. AI output does not constitute legal, medical, financial, or professional advice.',
          ],
        },
        {
          id: 'content-ip',
          heading: '6. User Content & Intellectual Property',
          paragraphs: [
            'You retain ownership of the messages, code, canvases, and files you create or upload. You grant us a limited, non-exclusive license to host, process, sync, and back up your content solely to operate the Service.',
            'Tinadec and Lincube trademarks, visual design, site copy, and proprietary hosted services remain our property. Open-source components remain licensed under the LICENSE files in their respective repositories.',
          ],
        },
        {
          id: 'availability',
          heading: '7. Availability, Suspension & Disclaimers',
          paragraphs: [
            'We strive to maintain reliable and secure operations, but the Service is provided “as is” and “as available” without warranties of uninterrupted availability.',
            'We may limit, suspend, or terminate accounts or workspaces that violate these Terms, pose security risks, or remain unresolved after reasonable notice.',
            'To the maximum extent permitted by law, we are not liable for indirect or consequential damages, loss of profits, or losses resulting from unreviewed AI output or missing user backups.',
          ],
        },
        {
          id: 'updates',
          heading: '8. Changes & Contact',
          paragraphs: [
            'We may update these Terms as our products evolve. Material changes will be posted on this page, announced in-app, or sent by email. Continued use constitutes acceptance.',
            `Questions, abuse reports, or requests can be sent to ${CONTACT_EMAIL}.`,
          ],
        },
      ],
    },
  },
  privacy: {
    'zh-CN': {
      title: '隐私政策',
      subtitle: '说明 Tinadec 与 Lincube 如何收集、使用、保护与删除您的个人信息。',
      updatedLabel: '最后更新日期',
      effectiveDate: EFFECTIVE_DATE,
      intro:
        '我们重视您的隐私。本隐私政策说明您在访问或使用 Tinadec 官网（https://ai.lincube.top）、Lincube 统一账号系统（https://auth.lincube.top）、TinadecDenv 官方云（https://denv.lincube.top）及 TinadecOffice 桌面端时，我们如何处理相关信息。我们承诺绝不出售您的个人数据。',
      sections: [
        {
          id: 'collect',
          heading: '1. 我们收集哪些信息',
          paragraphs: ['我们仅收集提供与保护本服务所必需的信息：'],
          bullets: [
            '账号基础信息：您提供的邮箱地址、用户名、昵称、头像，以及加密哈希后的密码（我们不存储密码明文）；',
            '第三方登录信息：如您选择 GitHub、飞书、Discord 或 Microsoft 个人账号登录，我们仅获取用于身份识别与资料展示的基础字段（如用户标识、邮箱、用户名、头像），不会索取您的第三方账号密码；',
            'Passkey 与 MFA 信息：WebAuthn 公钥凭据、验证器密钥哈希及备用恢复码哈希；',
            '协作与工作区数据：您在 TinadecDenv 官方云创建的工作区、频道消息、任务看板、画布及绑定的节点设备元数据（设备名称、平台类型、心跳状态）；',
            '安全与运维日志：IP 地址、浏览器/客户端 User-Agent、登录时间、人机校验与错误排查日志，用于防爆破锁定、会话管理与故障定位。',
          ],
        },
        {
          id: 'use',
          heading: '2. 我们如何使用信息',
          paragraphs: ['收集的信息仅用于以下目的：'],
          bullets: [
            '提供登录认证、多应用统一账号互通、实时协作与跨设备节点连接；',
            '发送邮箱验证码、密码重置通知、重要安全提醒与服务更新；',
            '防范撞库爆破、批量刷号、恶意攻击与滥用行为（包括 Cap 工作量证明校验与失败锁定）；',
            '处理订阅计费、兑换码核销及配额管理；',
            '排查漏洞、提升性能并履行适用的法律合规义务。',
          ],
        },
        {
          id: 'third-parties',
          heading: '3. 第三方服务与数据共享',
          paragraphs: [
            '我们不向广告商或数据经纪商出售或出租个人信息。仅在提供核心功能所必需的范围内，以下基础设施或合作方可能处理对应数据：',
          ],
          bullets: [
            'Cloudflare：提供 DNS、CDN、DDoS 防护及官网静态资源托管；',
            'Stripe：处理官方云付费订阅与账单支付（您的完整银行卡号由 Stripe 直接安全处理，本站不保存）；',
            '飞书 SMTP 邮件服务：仅用于投递验证码、密码重置及账号安全邮件；',
            '第三方身份提供方（GitHub、飞书、Discord、Microsoft）：仅在您主动点击对应登录或绑定按钮时发生认证交互；',
            '自托管组件：Lincube 身份认证（基于 Logto）与 Cap 人机校验均部署于自有服务器，无第三方广告追踪脚本。',
          ],
        },
        {
          id: 'cookies',
          heading: '4. Cookie 与本地存储',
          paragraphs: ['我们仅使用必要的功能性存储，不接入跨站广告追踪 Cookie：'],
          bullets: [
            '会话 Cookie / Token：维持您在统一账号及工作区内的安全登录状态；',
            'localStorage / sessionStorage：仅用于保存界面主题（浅色/深色）、语言偏好、登录页背景随机轮换状态与临时表单交接。',
          ],
        },
        {
          id: 'security',
          heading: '5. 数据安全与自部署选择',
          paragraphs: [
            '全站传输采用 HTTPS / TLS 加密，密码与敏感令牌经过单向哈希或加密保护，并实施登录失败锁定、基于角色的访问控制（RBAC）与操作审计。',
            '如您对数据主权有极高要求，可选择使用开源/单二进制方式将 TinadecDenv 私有化部署到您自己的服务器与数据库，完全脱离官方云托管。',
          ],
        },
        {
          id: 'retention-rights',
          heading: '6. 数据保留与您的权利',
          paragraphs: ['我们在您维持账号期间保留必要数据；安全与审计日志将在合理期限内轮转清理。您可以随时行使以下权利：'],
          bullets: [
            '在 Lincube 账号中心（https://auth.lincube.top/account）查看、修改昵称与头像、解绑第三方登录、管理 Passkey 与登录设备会话；',
            '在 TinadecDenv 控制台管理或删除您创建的云工作区；',
            `如需导出数据、永久注销账号或提出其他隐私请求，请发送邮件至 ${CONTACT_EMAIL}（我们会在核实身份后尽快处理）。`,
          ],
        },
        {
          id: 'minors',
          heading: '7. 未成年人保护',
          paragraphs: [
            '本服务主要面向开发者、研究人员与企业团队。如果您在所在司法辖区未达到独立签署协议的年龄，请在监护人同意与指导下使用本服务。',
          ],
        },
        {
          id: 'updates',
          heading: '8. 政策变更与联系方式',
          paragraphs: [
            '如本隐私政策发生重大变更，我们会在本页面更新“最后更新日期”，并通过产品内公告或邮件告知。',
            `如对本隐私政策有任何疑问或投诉，请通过邮箱联系我们：${CONTACT_EMAIL}。`,
          ],
        },
      ],
    },
    en: {
      title: 'Privacy Policy',
      subtitle: 'How Tinadec and Lincube collect, use, protect, and delete your personal information.',
      updatedLabel: 'Last updated',
      effectiveDate: EFFECTIVE_DATE,
      intro:
        'Your privacy matters to us. This Privacy Policy explains how we handle information when you visit or use the Tinadec website (https://ai.lincube.top), Lincube Account (https://auth.lincube.top), TinadecDenv Official Cloud (https://denv.lincube.top), and TinadecOffice Desktop. We never sell your personal data.',
      sections: [
        {
          id: 'collect',
          heading: '1. Information We Collect',
          paragraphs: ['We only collect information necessary to operate and secure the Service:'],
          bullets: [
            'Account basics: email address, username, nickname, avatar, and cryptographically hashed passwords (we never store plaintext passwords);',
            'Social sign-in profile: when you sign in or link GitHub, Feishu, Discord, or personal Microsoft accounts, we only request basic identity attributes (ID, email, username, avatar) and never receive your third-party password;',
            'Passkey & MFA credentials: WebAuthn public keys, authenticator secrets, and hashed backup codes;',
            'Workspace & collaboration data: workspaces, messages, boards, canvases, and bound node metadata (device label, platform, heartbeat status) stored on TinadecDenv Official Cloud;',
            'Security & operational logs: IP address, User-Agent, sign-in timestamps, human verification results, and error logs used for lockout protection, session management, and troubleshooting.',
          ],
        },
        {
          id: 'use',
          heading: '2. How We Use Information',
          paragraphs: ['We use collected information strictly to:'],
          bullets: [
            'Provide authentication, cross-app account sign-in, real-time collaboration, and node bus connectivity;',
            'Deliver verification codes, password reset emails, security alerts, and essential service notices;',
            'Prevent brute-force attacks, bulk abuse, and spam (including self-hosted Cap proof-of-work verification and temporary lockouts);',
            'Process subscriptions, redemption codes, and workspace quotas;',
            'Diagnose bugs, maintain reliability, and comply with applicable laws.',
          ],
        },
        {
          id: 'third-parties',
          heading: '3. Third-Party Services & Sharing',
          paragraphs: [
            'We do not sell or rent personal information to advertisers or data brokers. Only the infrastructure and providers needed to deliver core functionality process limited data:',
          ],
          bullets: [
            'Cloudflare: DNS, CDN, DDoS protection, and static site hosting;',
            'Stripe: payment processing and billing for paid Official Cloud subscriptions (full card details are handled directly by Stripe, not stored by us);',
            'Feishu SMTP: transactional email delivery for verification codes and security notices;',
            'OAuth identity providers (GitHub, Feishu, Discord, Microsoft): contacted only when you explicitly sign in with or link those providers;',
            'Self-hosted services: Lincube authentication (Logto) and Cap verification run on our own infrastructure without third-party ad trackers.',
          ],
        },
        {
          id: 'cookies',
          heading: '4. Cookies & Local Storage',
          paragraphs: ['We use strictly functional storage and zero cross-site advertising cookies:'],
          bullets: [
            'Session cookies/tokens: maintain your signed-in state securely across apps;',
            'localStorage / sessionStorage: store theme (light/dark), language preference, login artwork rotation, and temporary form handoffs.',
          ],
        },
        {
          id: 'security',
          heading: '5. Security & Self-Hosting Option',
          paragraphs: [
            'All traffic is encrypted over HTTPS/TLS. Passwords and tokens are hashed or encrypted, protected by failed-attempt lockout, role-based access control (RBAC), and audit logs.',
            'Teams with strict data sovereignty requirements can self-host TinadecDenv using the single binary and their own PostgreSQL database.',
          ],
        },
        {
          id: 'retention-rights',
          heading: '6. Data Retention & Your Rights',
          paragraphs: ['We retain data while your account remains active and rotate security logs on reasonable schedules. You can:'],
          bullets: [
            'View or update profile details, unlink social accounts, manage Passkeys, and revoke active sessions inside Lincube Account Center (https://auth.lincube.top/account);',
            'Manage or delete cloud workspaces you own in the TinadecDenv console;',
            `Request data export, permanent account deletion, or other privacy actions by emailing ${CONTACT_EMAIL}.`,
          ],
        },
        {
          id: 'minors',
          heading: '7. Children’s Privacy',
          paragraphs: [
            'The Service is intended for developers, researchers, and organizations. If you are below the age of consent in your jurisdiction, please use the Service only with parent or guardian permission.',
          ],
        },
        {
          id: 'updates',
          heading: '8. Updates & Contact',
          paragraphs: [
            'Material updates to this Privacy Policy will be reflected via the “Last updated” date on this page and announced in-app or via email.',
            `For privacy questions or complaints, contact us at ${CONTACT_EMAIL}.`,
          ],
        },
      ],
    },
  },
}
