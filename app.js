
/* ===== 防克隆防护：平铺水印 + 禁右键 + 禁拖拽 + 禁文本选择 ===== */
(function(){
  /* 水印：神机 · SHENJI 全屏平铺，克隆者照搬页面时水印一并被带走，用于溯源威慑 */
  var WM_TEXT='神机 · SHENJI';
  var wm=document.createElement('div');
  wm.className='tw-watermark';
  wm.setAttribute('aria-hidden','true');
  function paintWatermark(){
    wm.innerHTML='';
    var cols=Math.max(3,Math.ceil(innerWidth/230));
    var rows=Math.max(3,Math.ceil(innerHeight/230));
    for(var r=0;r<rows;r++){
      for(var c=0;c<cols;c++){
        var s=document.createElement('span');
        s.textContent=WM_TEXT;
        s.style.left=(c*230+(r%2?115:0))+'px';
        s.style.top=(r*230)+'px';
        wm.appendChild(s);
      }
    }
  }
  if(document.body){
    paintWatermark();
    document.body.appendChild(wm);
    var rt=null;
    addEventListener('resize',function(){if(rt)clearTimeout(rt);rt=setTimeout(paintWatermark,250);});
  }
  /* 禁右键菜单（输入框/文本域内放行，保留粘贴等操作） */
  document.addEventListener('contextmenu',function(e){
    var t=e.target;
    if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
    e.preventDefault();
  });
  /* 禁拖拽（阻止图片/链接拖拽保存、拖放） */
  document.addEventListener('dragstart',function(e){e.preventDefault();});
  /* 禁文本选择（输入框/文本域内放行；与 CSS user-select 双保险） */
  document.addEventListener('selectstart',function(e){
    var t=e.target;
    if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
    e.preventDefault();
  });
})();
/* ---------- 存储层 ---------- */
var K_FAVS='tw_favs_v1', K_VISIT='tw_last_visit_v1';
var K_PROFILE='tw_profile_v1', K_RECORDS='tw_records_v1', K_CUSTOM='tw_custom_v1', K_CUSTOM_RES='tw_custom_res_v1', K_CUSTOM_SK='tw_custom_sk_v1', K_CUSTOM_TU='tw_custom_tu_v1', K_PROJECTS='tw_projects_v1', K_CUSTOM_AD='tw_custom_airdrop_v1', K_FANCY='tw_fancy_v1';
function load(k,def){try{var v=localStorage.getItem(k);return v?JSON.parse(v):def;}catch(e){return def;}}
function save(k,v){localStorage.setItem(k,JSON.stringify(v));if(cloudReady&&loggedIn&&cloud){var kind=KIND_MAP[k];if(kind)cloudPush(kind,v);}}
/* P1：1MB 数据源以 text/plain 内嵌，首屏绘制后再解析；每晚自动更新仍按
   window.TOKEN_WORKBENCH_DATA 标记定位写回，兼容性不变。 */
var DATA={offers:[],airdrops:[],updateLog:[],lastUpdated:''};
function loadWorkbenchData(){
  if(window.TOKEN_WORKBENCH_DATA)return;
  var el=document.getElementById('tw-data-src');
  if(!el)return;
  var txt=String(el.textContent||'').trim();
  var k=txt.indexOf('window.TOKEN_WORKBENCH_DATA');
  if(k<0)return;
  var s=txt.indexOf('{',k), e=txt.lastIndexOf('}');
  if(s<0||e<=s)return;
  var json=txt.slice(s,e+1);
  try{window.TOKEN_WORKBENCH_DATA=JSON.parse(json);}
  catch(err){try{(0,eval)(txt);}catch(err2){}}
  if(window.TOKEN_WORKBENCH_DATA)DATA=window.TOKEN_WORKBENCH_DATA;
  window.__newsIndexMap={};
  (DATA.news||[]).forEach(function(n,i){if(n.title)window.__newsIndexMap[n.title]=i;});
}
/* 注册区内置头像候选：青 / 紫 / 暖金 / 翡翠 / 神机 IP */
var BUILTIN_AVATARS=[
  {path:'assets/avatars/avatar-cyan.jpg',name:'Cyan'},
  {path:'assets/avatars/avatar-violet.jpg',name:'Violet'},
  {path:'assets/avatars/avatar-gold.jpg',name:'Warm Gold'},
  {path:'assets/avatars/avatar-jade.jpg',name:'Jade'},
  {path:'assets/avatars/avatar-shenji-ip.jpg',name:'SHENJI IP'}
];
var regAvatar='';
/* 新闻真实配图映射：标题 -> 原始数组索引（对应 assets/real/news__N.webp） */
window.__newsIndexMap={};/* 实际索引在 loadWorkbenchData() 中重建 */
/* 实际已抓到真实配图的新闻索引（其余用 AI 主题图兜底，避免破图） */
var NEWS_PHOTO_IDX={3:1,4:1,5:1,6:1,7:1,8:1,12:1,13:1,18:1,19:1,20:1,21:1,22:1,24:1,25:1,26:1,27:1,28:1,35:1,36:1,37:1,39:1};

/* ---------- 多语言（中/英/泰/日/韩/德/意） ---------- */
var I18N={
zh:{
doc_title:'神机 · SHENJI — 以神之眼，观万物之机',
meta_desc:'神机 SHENJI 资源工作台，汇集全网免费 Token 额度、免费服务器与域名、GitHub 热门榜、AI 教程与 Skill、空投项目与每日资讯，每日自动更新。',
brand_name:'神机 · SHENJI',brand_en:'SHENJI · GOD AI',brand_slo:'以神之眼，观万物之机',
slogan:'以神之眼，观万物之机',
nav_offers:'全网免费Token资源',nav_xiaodou:'小豆码池',nav_resources:'服务器 / 域名',nav_github:'GitHub 排行榜',nav_skills:'Skill 大集合',
nav_tutorials:'AI 教程大全',nav_monetization:'AI 变现全景图',nav_profile:'注册资料',nav_records:'注册记录',nav_patrol:'巡检中心',nav_log:'更新日志',
side_update:'每日 09:00 自动更新',side_saved:'数据本地保存 · 不上传云端',side_lastupdate:'最近更新',upd_tip_tpl:'本次更新 {n} 条 · {date}',
side_contact:'联系方式 · 点击复制',side_wechat:'微信',side_qq:'QQ',side_copy:'复制',
btn_login:'☁ 登录同步',admin_on:'管理模式已开启',admin_off:'管理模式已关闭',emoji_title:'表情',emoji_hint:'点击表情插入到昵称末尾，可继续输入文字',pf_nickname_hint:'支持添加表情，最多 32 个字符',pf_nickname_max:'昵称最多 32 个字符（含表情）',emoji_close:'关闭',emoji_cat_common:'常用',emoji_cat_symbols:'符号',btn_logout:'退出登录',btn_contact:'✆ 联系我',btn_export:'⬇ 导出备份',btn_share:'分享',share_btn_tip:'分享工作台给朋友',share_title:'分享 · 扫码打开工作台',share_desc:'扫码或点击下方按钮复制链接，把神机工作台分享给朋友，手机扫码即可直接打开。',share_copy:'复制链接',share_download:'下载二维码',
btn_import:'⬆ 导入备份',btn_add_offer:'＋ 添加活动',btn_add_resource:'＋ 添加资源',
btn_add_skill:'＋ 添加 Skill',btn_add_tutorial:'＋ 添加教程',
title_offers:'免费 Token 额度',sub_offers:'全网渠道汇集 · 一键注册辅助 · 资料自动保存',
title_resources:'免费服务器 / VPS / 域名',sub_resources:'永久免费层、试用额度与免费域名一站归档',
title_github:'GitHub 热门排行榜',sub_github:'今日与本周 Trending 开源项目，每日自动更新',
title_skills:'Skill 大集合',sub_skills:'十大领域精选 Agent Skills · 每日发现与淘汰',
title_tutorials:'AI 教程大全',sub_tutorials:'六大领域学习地图 · 全球优质教程每日更新',
title_monetization:'AI 变现方式与赛道分类全景图',sub_monetization:'四大板块 · 15 条赛道 · 全球工具资源与实战教程',
title_profile:'个人中心',sub_profile:'一次填写，全平台复用',
title_records:'注册记录',sub_records:'账号、API Key 与资料归档',
title_log:'更新日志',sub_log:'每日自动发现与合并新活动',
notice_offers:'<b>关于自动注册：</b>短信验证码、实名认证和人机验证必须由本人完成，工作台无法代替。它会自动填充能填的字段、记住每个平台的账号与 Key、并一键生成协助注册指令。过期活动会自动标注红色「已失效/截止」并沉到底部，每日任务会补入新活动替代；已填的注册记录不会被清除。资料只保存在本机浏览器，不会上传。',
notice_resources:'<b>免费资源避坑：</b>「永久免费」通常附带条件——需信用卡验证、区域库存限制、闲置回收或到期自动转付费。开通后第一件事是设置预算告警；免费机器不要放唯一数据。Freenom 免费 .tk 域名已于 2024 年停服，遇到宣称还能领的直接避开。',
notice_github:'<b>每日榜单快照：</b>数据抓取自 GitHub Trending 今日榜与本周榜，每天 09:00 自动更新。「今日 +N / 本周 +N」是榜单周期内的新增 Star，不是总 Star。点在卡片上可直接跳到仓库，或用「AI 读懂项目」生成一份中文速览指令。',
notice_skills:'<b>安装前先看一眼：</b>Skill 是可以执行脚本的能力包，安装前务必打开仓库读 SKILL.md 和依赖；优先选官方仓库和 skills.sh 上真实安装量高的项目。每条都给了安装命令，点一下即可复制。每日任务会按口碑、维护状态和安装量筛选：优质的新技能自动加入，蹭名克隆、长期不维护或明显低质的会被移除并写进更新日志。',
notice_tutorials:'<b>按六大领域整理的 AI 学习地图：</b>优先收录官方课程、高校慕课、开源项目和可直接上手的中文实战资料，每条都标了机构、难度、形式与语言。部分课程「免费旁听」但证书要付费，代码练习可能调用按量计费的 API——开始前先设好额度上限。每日任务会继续从全球网络按这六类补充新教程。',
notice_monetization:'<b>AI 变现方式与赛道分类全景图：</b>按「C端轻资产 / B端重服务 / 收费模式 / 破局建议」四大板块梳理 15 条赛道，每条附变现方式、核心逻辑、全球可落地的工具资源与实战教程，并单独列出<b>所用免费工具 / 软件的官方下载链接</b>（仅收录官网下载页、官方入口或开源仓库；免费版范围以官网说明为准）。赛道框架来自你提供的原文，配套资源来自全球公开优质资料，每日自动更新补充。变现收入因人而异，请理性判断、合规经营。',
notice_records:'点击活动卡片的「打开官网」会自动创建一条进行中的记录；注册完成后点「填写注册结果」保存账号、API Key 和资料链接。所有记录可导出备份。',
stat_tokens:'收录免费 Token 渠道',stat_ending:'7 天内截止',stat_expired:'已过期（自动标注）',stat_done:'已完成注册',
stat_resources:'收录免费资源',stat_forever:'长期 / 终身免费',stat_res_expired:'已失效资源',stat_updates:'数据更新次数',
stat_gh:'收录热门项目',stat_gh_today:'今日榜项目',stat_gh_week:'本周榜项目',stat_stars:'累计 Star',
stat_skills:'收录 Skill',stat_cats:'覆盖领域',stat_pick:'官方 / 头部精选',stat_community:'社区高口碑',
stat_tutorials:'收录教程',stat_tu_zh:'中文教程',stat_tu_authority:'权威首选',
stat_tracks:'变现赛道',stat_groups:'分类板块',stat_tools:'免费工具下载',stat_res:'资源与教程',
search_offers:'搜索平台、活动、标签…',search_res:'搜索平台、配置、域名后缀…',search_gh:'搜索项目名、描述、标签…',
search_sk:'搜索技能名、仓库、功能、标签…',search_tu:'搜索教程、机构、标签…',search_mo:'搜索赛道、变现方式、标签…',
region_all:'全部地区',region_domestic:'国内',region_overseas:'海外',region_dom_int:'国内/国际',region_overseas_dom:'海外/国内可用',
cadence_all:'全部频次',cadence_daily:'每日',cadence_monthly:'每月',cadence_once:'一次性',cadence_forever:'永久',cadence_usage:'按量',
status_all:'全部状态',status_ending:'即将过期',status_active:'正常',status_registered:'已注册',status_unregistered:'未注册',
res_status_available:'可用',res_status_expired:'已失效',
type_all:'全部类型',type_cloud:'云服务器',type_host:'云主机',type_serverless:'Serverless',type_hosting:'托管平台',type_domain:'域名',
period_all:'全部周期',period_today:'今日榜',period_week:'本周榜',
lang_all:'全部语言',level_all:'全部难度',level_beginner:'入门',level_intermediate:'进阶',level_advanced:'高级',level_high:'高阶',
tu_lang_zh:'中文',tu_lang_en:'英文',format_all:'全部形式',
tier_all:'全部推荐级别',tier_100:'★ 官方精选',tier_50:'推荐',tier_20:'实用',tier_10:'待观察',tu_tier_100:'★ 权威首选',
sort_quota:'按额度排序',sort_deadline:'按截止时间',sort_name:'按平台名称',sort_config:'按配置排序',
sort_rank:'按榜单排名',sort_stars:'按总 Star',sort_gain:'按周期增长',sort_tier:'按推荐级别',sort_cat:'按分类',
sort_tu_name:'按教程名称',sort_tu_org:'按机构',sort_mo_group:'按分类板块',sort_mo_name:'按赛道名称',
all_fields:'全部领域',all_groups:'全部板块',
meta_cycle:'周期',meta_cadence:'频次',meta_region:'地区',meta_deadline:'截止',meta_sync:'同步',meta_claim:'领取方式',
meta_installs:'安装量：',meta_discovered:'收录：',meta_difficulty:'难度：',meta_format:'形式：',meta_tutorial_lang:'语言：',meta_duration:'篇幅：',
meta_mo_difficulty:'难度：',meta_mo_source:'来源：',mo_way:'变现方式：',mo_logic:'核心逻辑：',
mo_tools:'免费工具 / 软件下载（',mo_res:'资源 · 实战教程（',mo_tracks:'条赛道',mo_open:'打开 ↗',mo_download:'下载 ↗',
mo_group_1:'适合个人 / 自由职业者 / 小团队',mo_group_2:'适合创业者 / 技术团队 / 企业',mo_group_3:'如何定价与收费',mo_group_4:'避坑与长期主义',
mo_group_name_1:'一、C端轻资产变现',mo_group_name_2:'二、B端重服务与解决方案',mo_group_name_3:'三、主流商业化收费模式',mo_group_name_4:'四、核心破局建议',
unit_wan:'万',see_readme:'见仓库 README',manual_add:'手动添加',see_page:'详见活动页',official_deadline:'以官方为准',source_custom:'自定义',
chip_expired:'✕ 已失效/截止',chip_ending:'即将截止',chip_done:'✓ 已注册',gh_today:'今日榜',gh_week:'本周榜',
label_star:'★',label_forks:'⑂',label_gain:'↑',label_lang:'语言：',label_install_hint:'点击复制安装命令',
open_site:'打开官网 ↗',view_record:'查看记录',fill_record:'填写注册结果',ai_register:'AI 协助注册',del:'删除',
gh_open:'打开仓库 ↗',gh_ai:'AI 读懂项目',sk_open:'打开仓库 ↗',sk_install:'复制安装命令',sk_ai:'AI 帮我用',
tu_open:'打开教程 ↗',tu_ai:'AI 带我学',
empty_offers:'没有符合条件的项目，换个筛选条件试试。',empty_res:'没有符合条件的资源，换个筛选条件试试。',
empty_gh:'没有符合条件的项目，换个筛选条件试试。',empty_sk:'没有符合条件的 Skill，换个筛选条件试试。',
empty_tu:'没有符合条件的教程，换个筛选条件试试。',empty_mo:'没有符合条件的赛道，换个筛选条件试试。',
profile_title:'个人注册资料',profile_sub:'填写一次，自动填充书签和 AI 协助注册都会使用这些信息。仅存于本机浏览器。',
save_profile:'保存资料',copy_profile:'复制全部资料',
bookmark_title:'自动填充书签',bookmark_sub:'把下面的按钮拖到浏览器书签栏。以后在任意注册页点一下，即可自动填入已保存的邮箱、手机、用户名等资料（密码不会被写入，需手动输入）。',
bookmark_link:'✦ 拖我到书签栏 · 自动填表',copy_bookmarklet:'复制书签代码',bookmark_compat:'兼容 Chrome / Edge / QQ 浏览器',
hint_password:'密码不会写入自动填充书签，请在注册页手动输入。',
profile_name:'姓名 / 称呼',profile_name_ph:'张三',profile_email:'常用邮箱',profile_email_ph:'name@example.com',
profile_backupEmail:'备用邮箱',profile_backupEmail_ph:'backup@example.com',profile_phone:'手机号',profile_phone_ph:'13800000000',
profile_username:'常用用户名',profile_username_ph:'myname',profile_github:'GitHub 用户名',profile_github_ph:'octocat',
profile_region:'常用地区',profile_region_ph:'中国 / 美国',profile_inviteCode:'常用邀请码 / 备注',profile_inviteCode_ph:'可选，多个平台复用',
records_title:'注册记录',table_platform:'平台',table_status:'状态',table_account:'注册账号',table_apikey:'API Key',
table_baseurl:'Base URL',table_quota:'领取额度',table_doc:'资料链接 / 备注',table_action:'操作',
no_records:'还没有注册记录。点击活动卡片的「打开官网」即可自动创建一条。',
st_pending:'待注册',st_progress:'进行中',st_registered:'已注册',st_failed:'失败',edit:'编辑',doc_link:'资料链接 ↗',custom_activity:'自定义活动',
log_title:'数据更新日志',log_sub:'每日自动搜索全网免费 Token 活动、免费服务器/域名资源、GitHub 热门项目、Agent Skill、全球 AI 教程与 AI 变现赛道资源，并按各自分类合并更新；过期项自动标注补替，低质 Skill 会被清理。历史记录保留在下方，个人注册资料不受更新影响。',log_source:'来源：',uncategorized:'未分类',free_tool:'免费工具',custom_repo:'自定义',
modal_edit:'编辑',modal_cancel:'取消',modal_contact:'联系我',contact_wechat:'微信',contact_qq:'QQ',contact_close:'关闭',qr_link_title:'我的二维码',qr_link_sub:'好友 · 赞赏 · 免费资源群 · 点开可放大',qr_link_go:'查看 ›',qr_link_tip:'点击查看二维码，扫码即可添加',qr_modal_title:'我的二维码',qr_wx_title:'个人名片码',qr_wx_sub:'微信扫一扫，添加好友',qr_pr_title:'赞赏码',qr_pr_sub:'扫码赞赏支持',qr_qq_title:'免费资源 QQ 群',qr_qq_sub:'神机-SHENJI 免费资源 QQ 群：532897887',qr_tip:'手机截图或长按保存二维码，微信扫一扫即可添加好友、赞赏，或扫码加入免费资源 QQ 群。',
record_title:'注册记录',rec_status:'状态',rec_account:'注册账号',rec_account_ph:'邮箱 / 手机号',rec_apikey:'API Key',rec_apikey_ph:'创建后粘贴',
rec_baseurl:'Base URL',rec_baseurl_ph:'https://api.xxx.com/v1',rec_quota:'领取额度',rec_quota_ph:'如 1亿 Token/天',
rec_date:'注册日期',rec_doc:'资料链接 / 本地路径',rec_doc_ph:'截图、文档或凭证的链接/路径',rec_notes:'备注',rec_notes_ph:'遇到的问题、验证码、邀请码等',save_record:'保存记录',
tutorial_modal_title:'添加自定义教程',t_title:'教程名称 *',t_title_ph:'如 XXX 官方入门课',t_cat:'所属领域',t_org:'机构 / 作者',t_org_ph:'如 Hugging Face',
t_level:'难度',t_level_1:'入门',t_level_2:'入门→进阶',t_level_3:'进阶',t_level_4:'高级',
t_format:'形式',t_format_doc:'文档课程',t_format_video:'视频课程',t_format_doc2:'官方文档',t_format_oss:'开源教程',t_format_article:'实战文章',t_format_book:'在线书',t_format_course:'高校课程',
t_lang:'语言',t_duration:'篇幅 / 时长',t_duration_ph:'如 约 6 小时',t_url:'教程链接 *',t_url_ph:'https://',t_desc:'一句话简介 *',t_desc_ph:'这个教程讲什么',
t_tags:'标签（逗号分隔）',t_tags_ph:'提示词, 实战',t_tier:'推荐级别',t_notes:'备注',add_tutorial:'添加教程',
skill_modal_title:'添加自定义 Skill',s_name:'技能名称 *',s_name_ph:'如 my-skill',s_cat:'所属领域',s_cat_other:'其他',s_desc:'功能描述 *',s_desc_ph:'一句话说明这个 Skill 做什么',
s_repo:'来源仓库',s_repo_ph:'owner/repo',s_install:'安装命令',s_install_ph:'npx skills add owner/repo',s_url:'仓库 / 文档链接 *',s_url_ph:'https://',
s_tags:'标签（逗号分隔）',s_tags_ph:'效率, 开发工具',s_tier:'推荐级别',s_notes:'备注',add_skill:'添加 Skill',
custom_modal_res:'添加自定义资源',custom_modal_act:'添加自定义活动',c_provider:'平台名称 *',c_provider_ph:'如 XX 云',c_title:'活动标题 *',
c_title_res_ph:'如 永久免费 1核1G 主机',c_title_act_ph:'如 新用户送 1000 万 Token',c_type:'资源类型',c_type_cloud:'云服务器',c_type_host:'云主机',c_type_serverless:'Serverless',c_type_hosting:'托管平台',c_type_domain:'域名',
c_quota_res:'免费配置 / 额度',c_quota_act:'免费额度',c_quota_ph:'额度描述',c_cadence:'周期',c_cadence_1:'永久',c_cadence_12:'12个月',c_cadence_6:'6个月',c_cadence_3:'1-3个月',c_cadence_once:'一次性',c_cadence_daily:'每日',c_cadence_monthly:'每月',c_cadence_usage:'按量',
c_url:'注册 / 活动链接 *',c_url_ph:'https://',c_deadline:'截止日期',c_method:'领取方式',c_method_ph:'如 邮箱注册即可',c_notes:'备注',add_resource:'添加资源',add_activity:'添加活动',
login_title:'登录 · 云端同步',login_app:'神机资源工作台',login_sub:'登录后，个人资料、注册记录、自定义内容将自动同步云端，多端互通不丢失。',reg_title:"注册 / 登录 · 云端同步",tab_email:"邮箱注册",tab_wechat:"微信登录",tab_phone:"手机号",login_email_ph:"邮箱地址（支持 QQ 邮箱）",email_login:"注册 / 登录",login_email_tip:"无需手机。首次用邮箱验证码即自动注册，可顺手设置密码（之后可用账号密码方式登录）；之后用同一邮箱收码即可登录。系统对发送频率与失败次数有限制，防止批量注册。",login_email_pass_ph:"密码（注册时设置，可选）",login_wechat_tip:"在微信中打开可一键授权；电脑上打开会显示二维码，用微信扫码即可。授权后自动完成注册与登录。",login_phone_tip:"手机号登录为可选项，推荐优先使用邮箱或微信，更方便且无需手机验证。",login_err_email:"请输入正确的邮箱地址",login_locked:"尝试次数过多，请 {n} 分钟后再试",login_throttle:"发送过于频繁，请 {n} 秒后重试",login_no_cloud:"当前域名不支持云端登录，请使用本地账号或应用同源站点",nav_center:"个人中心",pf_nickname:"昵称",pf_nickname_ph:"你的昵称",pf_group_identity:"基本身份",pf_group_contact:"联系方式",pf_group_accounts:"平台账号",pf_group_region:"所在地区",pf_avatar:"头像图片地址",pf_avatar_ph:"https://example.com/avatar.png（可选）",pf_bio:"个人简介",pf_bio_ph:"简单介绍一下自己（可选）",acct_guest_title:"尚未登录",acct_guest_sub:"登录后在这里查看账号信息、登录方式、云端同步状态。",acct_btn_login:"登录 / 注册",acct_unnamed:"未设置昵称",acct_signed_in:"已登录",acct_provider:"登录方式",acct_uid:"账号 ID",acct_cloud_on:"云端同步已开启",acct_cloud_off:"云端同步未开启",avatar_edit:"点击上传",avatar_err_type:"请选择图片文件",avatar_err_size:"图片不能超过 {n}MB",avatar_ok:"头像已更新",id_allocating:"分配中…",fancy_pool_title:"靓号池",fancy_pool_desc:"以下号码不自动分配，保留给后期靓号系统：短号（1-5 位）与规律号（豹子、连号、ABAB 等）。",fancy_pool_intro:"靓号池收录不自动分配的号码。你的账号会按顺序获得 100000 起的普通号，规律号会被自动跳过。",fancy_pool_note:"后期可上线靓号系统，用这些号码做自选、兑换或会员权益。当前号码仅作展示，暂不支持选购。",region_prov_ph:"选择省份",region_city_ph:"选择城市",region_dist_ph:"选择区县",
login_phone:'手机号',send_code:'获取验证码',login_code:'短信验证码',phone_login:'登录',login_err_phone:'请输入正确的 11 位手机号',login_err_code:'请输入验证码',login_err_otp:'请先获取验证码',toast_auth_cb:'授权回调缺少有效的登录方式',tab_pwd:'账号密码',login_pwd_email_ph:'邮箱地址',login_pwd_pass_ph:'密码（至少 6 位）',login_pwd_nick_ph:'昵称（注册必填）',login_pwd_submit:'注册 / 登录',login_pwd_tip:'本地账号体系：账号与密码只保存在本机浏览器（localStorage），不上传云端、无需验证码。密码经 Base64 编码存储（非加密），注册时需填写昵称，邮箱查重后自动登录。',login_pwd_err_email:'请输入正确的邮箱地址',login_pwd_err_pass:'密码至少 6 位',login_pwd_err_wrong:'邮箱或密码不正确',login_pwd_err_nick:'请填写昵称（注册必填）',login_pwd_ok_login:'登录成功（本地账号）',login_pwd_ok_register:'注册成功，欢迎加入（本地账号）',
title_xiaodou:'神机·SHENJI·小豆码池',sub_xiaodou:'社区公开邀请码聚合 · 自动刷新 · 一键复制 · 本机记录',
xd_notice:'<b>关于小豆码池：</b>数据聚合自社区公开分享的小豆邀请码（X / 微博 / 知乎 / LINUX DO），每 5 秒自动同步，非官方页面。「可能可用」仅代表原帖未被社区反馈失效，一码仅限一次、先到先得；「我试过了」标记只保存在本机浏览器，不会上传。请遵守各平台规则，切勿用于违规用途。',
xd_badge:'社区抓码 · 非官方',xd_slogan:'以神之眼，窥万物之机。',xd_hero_desc:'聚合社区公开分享的小豆邀请码，自动刷新、一键复制，并在本机记录已试状态。',
xd_refresh_now:'立即刷新',xd_open_source:'打开原站',xd_live:'实时同步',xd_loading:'加载中…',xd_synced:'已同步：',xd_fetch_fail:'加载失败，请稍后重试',
xd_stat_total:'当前收录',xd_stat_avail:'可能可用',xd_stat_used:'已用/存疑',xd_stat_tried:'本机已试',
xd_search_ph:'搜索邀请码、作者…',xd_status_all:'全部状态',xd_status_avail:'可能可用',xd_status_used:'已用/存疑',xd_status_tried:'本机已试',xd_status_confirmed:'确认已用',
xd_sort_new:'按发帖时间',xd_sort_expiry:'按有效期',xd_sort_replies:'按回复数',
xd_copy:'复制邀请码',xd_mark_tried:'我试过了',xd_undo_tried:'取消标记',xd_tried:'已标记为本机已试',xd_untried:'已取消标记',xd_refreshed:'码池已刷新',
xd_expiry:'有效至',xd_replies:' 回复',xd_min_ago:' 分钟前',xd_hour_ago:' 小时前',xd_day_ago:' 天前',xd_empty:'没有符合条件的邀请码，换个筛选试试',
title_patrol:'巡检中心',sub_patrol:'同步 · 链接 · 数据，三大巡检一目了然',
patrol_notice:'<b>巡检中心说明：</b>本工作台是纯本地静态页面，git 推送与全网搜索由 WorkBuddy 定时任务在后台执行，浏览器无法直接触发。下方「状态」来自数据文件与本机记录；「生成指令」可一键复制，粘贴给 WorkBuddy 即可立即执行一次巡检。链接可达性检测在浏览器内真实运行，结果仅存本机。',
patrol_stat_total:'收录条目',patrol_stat_offers:'免费额度',patrol_stat_resources:'服务器 / 域名',patrol_stat_bad:'链接异常',
patrol_sync_title:'① 定时自动同步巡检',patrol_sync_sub:'检查本地改动并自动提交、推送到 GitHub；由后台每小时第 0/15/30/45 分执行。',
patrol_sync_repo:'仓库',patrol_sync_branch:'分支',patrol_sync_freq:'频率',patrol_sync_freq_val:'每小时 :00/:15/:30/:45',patrol_sync_last:'最近同步',
patrol_btn_sync:'生成同步巡检指令',patrol_btn_history:'本机执行记录',
patrol_link_title:'② 链接可用性巡检',patrol_link_sub:'在浏览器内真实探测各平台官网是否可达（受目标站点跨域策略影响，仅作参考），结果仅存本机。',
patrol_btn_link_run:'开始检测链接',patrol_btn_stop:'停止',patrol_scope_offers:'免费额度',patrol_scope_resources:'服务器 / 域名',patrol_scope_all:'全部',
patrol_link_empty:'尚未检测。点击「开始检测链接」运行巡检，结果会保存在本机。',patrol_link_checked:'检测时间',
patrol_state_ok:'可达',patrol_state_bad:'不可达',patrol_state_wait:'检测中',
patrol_badge_auto:'后台自动',patrol_badge_ok:'全部正常',patrol_badge_issue:'{n} 项异常',patrol_badge_none:'未检测',
patrol_no_targets:'该分类下没有可检测的链接',patrol_stopped:'已停止',patrol_link_done:'检测完成：共 {n} 项，异常 {b} 项',patrol_no_records:'暂无本机执行记录',
patrol_update_title:'③ 每日数据更新巡检',patrol_update_sub:'全网搜索新增的免费 Token、资源、榜单与资讯，合并去重并清理过期项；由后台每日 09:00 执行。',
patrol_update_next:'计划',patrol_update_last:'最近更新',patrol_update_daily:'每日 09:00',patrol_update_none:'暂无更新日志',
patrol_btn_update:'生成更新巡检指令',patrol_btn_goto_log:'查看完整日志',
login_or:'或使用其他方式',wechat_login:'微信一键登录',login_tip:'未登录也能正常使用工作台，数据保存在本机浏览器；登录后数据将同步至云端，换设备登录即可继续。',login_user:'已登录用户',
deadline_expired:'✕ 已截止',deadline_today:'今天截止',deadline_tomorrow:'明天截止',deadline_left:'（剩 ',deadline_days:' 天）',deadline_long:'长期有效',
toast_record_created:'已创建进行中记录，注册完记得回来填结果',toast_gh_ai:'项目解读指令已复制，粘贴到 WorkBuddy 对话即可',
toast_sk_install:'安装命令已复制，执行前请先读 SKILL.md',toast_sk_ai:'Skill 评估指令已复制，粘贴到 WorkBuddy 对话即可',
toast_tu_ai:'学习指令已复制，粘贴到 WorkBuddy 对话即可',toast_deleted:'已删除',toast_record_saved:'注册记录已保存到本机',toast_login_required:"请先登录后再管理自定义项目",
toast_ai:'协助指令已复制，粘贴到 WorkBuddy 对话即可',toast_profile_saved:'资料已保存到本机，书签已同步更新',
toast_copied:'已复制到剪贴板',toast_copy_fail:'复制失败，请手动选择',toast_bookmarklet:'请把这个按钮拖到浏览器书签栏后再使用',
toast_contact:'点击复制后，粘贴到微信 / QQ 添加好友即可联系。也可以直接截图保存。',toast_tutorial_added:'教程已添加',toast_skill_added:'Skill 已添加',toast_custom_added:'已添加',
toast_export:'备份已下载',toast_import_ok:'备份导入成功',toast_import_fail:'文件格式不正确',toast_login_ok:'登录成功，云端数据已同步',
toast_logout:'已退出登录',toast_code_sent:'验证码已发送',toast_tutorial_fields:'请填写教程名称、简介和链接',toast_skill_fields:'请填写技能名称、功能描述和链接',toast_custom_fields:'请填写平台名称、标题和链接',
confirm_del_skill:'确定删除这个自定义 Skill 吗？',confirm_del_tutorial:'确定删除这个自定义教程吗？',confirm_del_record:'确定删除这条注册记录吗？',confirm_del_custom:'确定删除这一条吗？',
boot_skip:'跳过 SKIP ›',boot_enter:'进入神机 →',boot_brand:'神机',boot_slogan:'以神之眼，观万物之机',boot_init:'初始化神机内核',lang_title:'界面语言',
nav_news:'AI 新闻资讯',nav_projects:'项目展示',title_news:'AI 新闻资讯',sub_news:'每日全网搜索当天 AI 资讯动态，自动去重追加',title_projects:'项目展示',sub_projects:'汇集已上线的 AI 项目作品，一键直达',notice_news:'AI 新闻资讯：每日全网搜索当天相关的 AI 资讯与新闻动态，自动去重后追加到本板块，按时间倒序排列。只要有新的 AI 资讯或新闻，都会自动更新到这里。',notice_projects:'项目展示：汇集已上线的 AI 项目作品，一键直达。点击「添加项目」可随时把新的项目收录进来，添加的项目会自动同步到云端，多端可见。',stat_news:'新闻总数',stat_news_today:'今日新增',stat_news_sources:'资讯来源',stat_projects:'项目总数',stat_projects_custom:'自定义项目',search_news:'搜索新闻标题、摘要…',search_projects:'搜索项目名称、标签…',news_range_all:'全部时间',news_range_today:'今天',news_range_7d:'近 7 天',news_source:'来源',news_view:'查看原文',news_empty:'暂无新闻，每日更新后将自动出现。',projects_empty:'暂无项目，点击「添加项目」开始收录。',btn_add_project:'添加项目',project_modal_title:'添加项目',p_name:'项目名称',p_name_ph:'请输入项目名称',p_desc:'项目简介',p_desc_ph:'一句话描述项目',p_url:'项目链接',p_url_ph:'请输入项目访问链接',p_tags:'标签（逗号分隔）',p_tags_ph:'用逗号分隔多个标签',project_open:'打开项目',custom_tag:'自定义',toast_project_fields:'请填写项目名称、简介与链接',toast_project_added:'项目已添加',src_orig:'原文',src_web:'网络补充',src_webupd:'网络更新',src_user:'用户原文',type_cloud:'云服务器',type_vm:'云主机',type_serverless:'Serverless',type_hosting:'托管平台',type_domain:'域名',type_vhost:'虚拟主机',type_db:'数据库',cd_daily:'每日',cd_monthly:'每月',cd_once:'一次性',cd_perm:'永久',cd_usage:'按量',cd_weekly:'每周',cd_year:'一年',cd_12m:'12个月',cd_6m:'6个月',cd_12mperm:'12个月 + 永久',cd_permonce:'永久 + 一次性',cd_45d:'每45天续期',cd_renewyear:'每年续期',cd_13m:'1-3个月',reg_domestic:'国内',reg_overseas:'海外',reg_domintl:'国内/国际',reg_ovdom:'海外/国内可用',lv_beginner:'入门',lv_intermediate:'进阶',lv_advanced:'高级',lv_high:'高阶',lv_b2i:'入门→进阶',lv_b2a:'入门→高级',lg_zh:'中文',lg_en:'英文',tk_download:'下载安装',tk_web:'网页入口',tk_selfhost:'开源自托管',nav_airdrop:'零撸空投项目',title_airdrop:'零撸空投项目',sub_airdrop:'零本金参与 · 规则透明 · 附领取教程与安全提示',notice_airdrop:'<b>零撸空投项目：</b>只收录零本金可参与、规则透明可验证的空投项目，附领取教程与安全提示。每日 00:00 自动搜索全网新增空投，去重后追加，自检通过才同步。<b>添加项目仅限管理员</b>（点击导航栏「管理系统」开启管理模式）；普通访客仅可浏览。空投有风险，参与前请务必阅读官方规则，谨防假冒页面。',stat_airdrop:'收录空投项目',stat_airdrop_claim:'领取进行中',stat_airdrop_custom:'自定义项目',search_airdrop:'搜索项目名称、链、标签…',airdrop_empty:'暂无空投项目，每日自动搜索后将出现。',btn_add_airdrop:'＋ 添加空投项目',airdrop_modal_title:'添加空投项目',a_name:'项目名称 *',a_name_ph:'如 AS Aster 第六阶段',a_desc:'项目简介 *',a_desc_ph:'一句话说明项目做什么、凭什么零撸',a_url:'官网 / 领取页链接 *',a_url_ph:'请输入官方链接',a_chain:'所在链 / 网络',a_chain_ph:'如 BSDC / ETH / SOL',a_reward:'奖励内容',a_reward_ph:'如 64,000,000 ASTER',a_claim:'领取方式',a_claim_ph:'如 连接钱包一键领取',a_deadline:'领取截止',a_steps_t:'领取教程',a_safety_t:'安全提示',a_tags:'标签（逗号分隔）',a_tags_ph:'空投, 零撸, 进行中',toast_airdrop_fields:'请填写项目名称、简介与链接',toast_airdrop_added:'空投项目已添加',confirm_del_airdrop:'确定删除这个自定义空投项目吗？',toast_admin_only:'仅管理员可操作，请先开启管理模式',
skcat_agent:'Agent 开发 / 工作流',skcat_cloud:'云服务 / 运维',skcat_fe:'前端设计',skcat_fe_ds:'前端设计 / 设计系统',skcat_be:'后端开发 / Rust',skcat_mm:'多媒体创作',skcat_sec:'安全审计',skcat_dev:'开发工程',skcat_opt:'技能优化 / Agent',skcat_eff_cloud:'效率 / 云盘',skcat_eff_collab:'效率 / 协作',skcat_mem:'效率记忆',skcat_data:'数据科研',skcat_office:'文档办公',skcat_browser:'浏览器自动化',skcat_game:'游戏开发 / 游戏特效',skcat_mkt:'营销增长',skcat_video_agent:'视频制作 / Agent',skcat_video_cam:'视频制作 / 运镜',skcat_res:'资源目录',tucat_aigc:'AIGC创意与视觉设计',tucat_biz:'AI商业战略与产品',tucat_gov:'AI安全、治理与伦理',tucat_wf:'AI工作流与自动化',tucat_agent:'Agent 开发',tucat_agent_gc:'Agent 开发 / Google Cloud',tucat_agent_mcp:'Agent 开发与 MCP',tucat_agent_pat:'Agent 开发与设计模式',tucat_emb:'具身智能与硬件AI',tucat_llm:'大模型应用与开发',tucat_ml:'机器学习基础',tucat_gpu:'深度学习 / GPU 计算',
fmt_nb_mini:'Notebook 微课程',fmt_nb:'Notebook 课程',fmt_yt:'YouTube 视频',fmt_col:'专栏',fmt_col_pod:'专栏 / 播客',fmt_zhrepo:'中文课程 + 代码仓库',fmt_gpulab:'云 GPU Lab',fmt_lab:'交互实验室',fmt_recipe:'代码食谱',fmt_spec:'在线专项课',fmt_book:'在线书',fmt_manual:'在线手册',fmt_course:'在线课程',fmt_courselab:'在线课程 + Lab',fmt_sec:'安全指南',fmt_doc:'官方文档',fmt_fw:'官方框架',fmt_guide:'实战指南',fmt_article:'实战文章',fmt_oszh:'开源中文课程',fmt_os:'开源教程',fmt_oslib:'开源教程库',fmt_osdoc:'开源文档',fmt_oscourse:'开源课程',fmt_osproj:'开源项目',fmt_doct:'文档教程',fmt_docc:'文档课程',fmt_law:'法规解读',fmt_series:'视频系列',fmt_video:'视频课程',fmt_res:'资源指南',fmt_uni:'高校课程',mg_c_light:'一、C端轻资产变现',mg_b_service:'二、B端重服务与解决方案',mg_b_content:'二、内容与流量变现',mg_model:'三、主流商业化收费模式',mg_b_svc2:'三、B 端服务变现',mg_brand:'四、个人品牌变现',mg_advice:'四、核心破局建议',
btn_admin_panel:'⚙ 管理系统',admin_panel_title:'管理系统',admin_panel_sub:'统一管理管理模式、自定义空投项目与数据备份',admin_mode_toggle:'管理员模式',admin_mode_desc:'开启后可在各板块添加自定义项目并管理数据；关闭后仅可浏览',btn_admin_close:'退出管理',btn_admin_go_airdrop:'去空投板块添加',admin_panel_stats:'数据概览',admin_panel_stats_desc:'各板块自定义项目数量统计',admin_panel_custom:'自定义内容管理',admin_panel_custom_desc:'快速跳转到对应板块管理自定义项目',admin_panel_airdrop:'空投自定义项目',admin_panel_airdrop_empty:'暂无自定义空投项目，到空投板块添加第一个吧',admin_panel_import:'数据备份',admin_panel_import_desc:'导出全部数据备份，或从备份文件恢复',btn_export:'导出备份',btn_import:'导入备份',toast_airdrop_updated:'空投项目已更新',toast_airdrop_bad_url:'链接格式不正确，请输入以 http:// 或 https:// 开头的完整网址',toast_airdrop_dup:'已存在名称或链接相同的空投项目',toast_airdrop_no_change:'内容没有变化',airdrop_edit:'编辑空投项目',airdrop_edit_btn:'编辑',btn_add_airdrop:'＋ 添加空投项目',a_url_hint:'必须以 http:// 或 https:// 开头，且为完整可访问的网址',a_steps_ph:'每行一个操作步骤，如：1. 打开官网',a_safety_ph:'如：不输入助记词、不转保证金、认准官方合约地址',nav_admin:'管理系统',ps_registered:'已注册项目',ps_completeness:'资料完整度',ps_cloud:'云端同步',admin_entry_sub:'管理员入口 · 需验证',title_admin:'管理系统',sub_admin:'管理模式开关 · 自定义项目与数据备份统一管理',admin_panel_offers:'自定义活动',admin_panel_resources:'自定义资源',admin_panel_skills:'自定义 Skill',admin_panel_tutorials:'自定义教程',admin_panel_projects:'自定义项目',a_status_claiming:'领取中',a_status_ended:'已结束',
admin_builtin:'内置',admin_custom:'自定义',admin_total:'合计',admin_overview:'工作台总览',admin_overview_desc:'全部板块内置与自定义条目实时统计',admin_search:'全站检索',admin_search_desc:'跨板块搜索任意条目的名称、简介、标签与网址',admin_search_ph:'输入关键词检索全部板块…',admin_search_hint:'在上方输入关键词，可检索全部板块的条目',admin_search_none:'没有找到匹配的条目',admin_search_found:'找到',admin_locate:'定位',admin_manage:'自定义内容管理',admin_manage_desc:'管理全部板块的自定义条目，内置条目只读',admin_custom_empty:'还没有添加自定义条目。开启管理员模式后，可在各板块点击“＋ 添加”创建。',admin_health:'数据健康自检',admin_health_desc:'检查重复 ID、无效链接与关键字段缺失',admin_health_run:'开始自检',admin_health_running:'正在检查全部板块数据…',admin_health_ok:'未发现问题，数据状态良好',admin_health_found:'发现问题共',admin_health_dup:'重复 ID',admin_health_url:'无效链接',admin_health_missing:'关键字段缺失',admin_gate_title:'管理员验证',admin_gate_desc:'该区域仅限管理员访问，请输入管理密码',admin_gate_ph:'请输入管理密码',admin_gate_submit:'验证并进入',admin_gate_wrong:'密码错误，请重新输入',admin_gate_ok:'验证通过，已进入管理模式',reg_avatar:'头像',reg_avatar_tip:'选择下方内置头像，或点击左侧头像上传自定义图片（可选）',adm_title:'管理控制台',adm_nav_cap:'管理模块',adm_tab_overview:'总览',adm_tab_content:'内容管理',adm_tab_search:'全站检索',adm_tab_fancy:'靓号设置',adm_tab_health:'健康自检',adm_tab_users:'用户注册',adm_users_title:'用户注册管理',adm_users_desc:'查看本机已注册用户的昵称、邮箱与注册时间，支持搜索与删除',adm_users_count:'注册用户',adm_users_latest:'最近注册',adm_users_col_name:'昵称',adm_users_col_email:'邮箱',adm_users_col_time:'注册时间',adm_users_col_ops:'操作',adm_users_search:'搜索昵称或邮箱',adm_users_empty:'暂无注册用户',adm_users_del:'删除',adm_users_del_confirm:'确定删除该用户？删除后该账号将无法登录。',adm_users_del_done:'已删除用户',adm_users_note:'本机注册信息仅保存在当前浏览器，清除浏览器数据后将丢失；如需跨设备管理，请开通云服务。',adm_tab_backup:'数据备份',adm_console_ver:'控制台 v2',adm_state_on:'已启用',adm_state_off:'已停用',adm_state_all:'全部状态',adm_filter_all:'全部板块',adm_add:'新增条目',adm_batch_del:'批量删除',adm_col_name:'名称',adm_col_section:'板块',adm_col_state:'状态',adm_col_link:'链接',adm_col_ops:'操作',adm_no_items:'没有匹配的条目',adm_edit:'编辑',adm_enable:'启用',adm_disable:'停用',adm_save:'保存',adm_saved:'修改已保存',adm_toggled:'状态已切换',adm_select_first:'请先勾选要删除的条目',adm_confirm_batch:'确定删除选中的 {n} 条自定义内容？此操作不可撤销。',adm_content_desc:'筛选、编辑、启停、批量删除全部自定义条目',adm_backup_hint:'备份包含个人资料、注册记录与全部自定义内容；导入会覆盖当前数据，请先导出留存。',admin_state_on:'管理模式已开启',admin_state_off:'管理模式已关闭',admin_state_desc_on:'可编辑与删除自定义条目',admin_state_desc_off:'只读模式 · 开启右上角开关以管理',admin_fancy_title:'靓号系统设置',admin_fancy_desc:'设置靓号池的号码、说明与备注，保存后立即在前台生效（仅存本机浏览器）',admin_fancy_numbers:'号码列表（每行一个，也可用逗号分隔）',admin_fancy_intro:'靓号池说明',admin_fancy_note:'备注提示',admin_fancy_save:'保存靓号设置',admin_fancy_saved:'靓号设置已保存',admin_fancy_empty:'请先填写至少一个号码',admin_fancy_ph:'例如：100000',admin_fancy_preview:'当前预览',reg_age:'年龄',reg_age_ph:'请输入年龄',reg_qq:'QQ 号',reg_qq_ph:'你的 QQ 号',reg_wechat:'你的微信号',reg_wechat_ph:'你的微信号',
ret_nav_fav:'我的清单',ret_title_fav:'我的清单',ret_sub_fav:'把感兴趣的资源攒起来，按状态管理领取进度',
ret_notice_fav:'收藏后可在「我的清单」集中管理领取状态（待领 / 在用 / 已领）。数据保存在本机浏览器，登录后自动同步至云端，换设备也能继续。',
ret_banner_new:'自你上次来访，<b>{n}</b> 条资源已更新',
ret_banner_first:'今日已更新 <b>{n}</b> 条资源',
ret_banner_ending:'<b>{n}</b> 条资源将在 7 天内截止',
ret_btn_updated:'查看更新',ret_btn_ending:'去处理',
ret_preset_label:'快捷场景',ret_preset_all:'全部',ret_preset_fast:'3 分钟起步',ret_preset_nocard:'免信用卡',ret_preset_cn:'国内直连',ret_preset_daily:'每日可刷',ret_preset_new:'近期更新',
ret_fav_add:'收藏',ret_fav_del:'取消收藏',ret_fav_todo:'待领',ret_fav_using:'在用',ret_fav_done:'已领',ret_fav_empty:'清单还是空的，点卡片上的 ☆ 收藏感兴趣的资源',ret_fav_clear:'清空清单',ret_fav_clear_confirm:'确定清空我的清单？',
ret_share_item:'分享本条',ret_share_view:'复制当前页链接',
ret_toast_fav:'已加入我的清单',ret_toast_unfav:'已移出清单',ret_toast_link:'链接已复制',
ret_sub_nav:'订阅每日更新',audit_nav:'资源体检',audit_title:'资源体检',audit_desc:'检查过期、临近截止、缺截图与缺官网链接的条目，每日更新后自查',audit_empty:'没有需要关注的条目，数据保持健康',audit_expired:'已过期',audit_soon:'7 天内截止',audit_no_img:'缺截图',audit_no_link:'缺官网链接',audit_total:'共检查',audit_refresh:'刷新体检',ret_sub_btn:'订阅更新',ret_sub_title:'订阅神机每日更新',ret_sub_done:'已订阅',ret_sub_mark:'订阅状态',ret_sub_confirm_btn:'我已订阅（RSS / 日历）',ret_sub_confirmed_hint:'已记录订阅：每日 00:00 的新增与截止提醒会通过你订阅的入口提醒。',ret_sub_re_hint:'尚未确认订阅，点「我已订阅」记录，随时可重新确认。',
ret_sub_desc:'每日 00:00 自动补新，RSS / 日历提醒不错过新增额度与即将截止的资源',
ret_sub_rss:'复制 RSS 地址',ret_sub_ics:'下载日历提醒',ret_sub_ics_link:'复制日历订阅链接',
ret_sub_hint:'RSS 阅读器可看每日新增条目；将日历订阅链接加入手机或电脑日历，每天 09:00 收到提醒。'

},
en:{
doc_title:'SHENJI · GOD AI — The Eye of God, Seeing All Mechanisms',
meta_desc:'SHENJI Resource Workbench: free Token quotas, free servers and domains, GitHub trending, AI tutorials and skills, airdrop projects and daily AI news, updated every day.',
brand_name:'SHENJI · GOD AI',brand_en:'SHENJI · GOD AI',brand_slo:'The Eye of God, Seeing All Mechanisms',
slogan:'The Eye of God, Seeing All Mechanisms',
nav_offers:'All Free Token Resources',nav_xiaodou:'Bean Code Pool',nav_resources:'Servers / Domains',nav_github:'GitHub Trending',nav_skills:'Skill Collection',
nav_tutorials:'AI Tutorials',nav_monetization:'AI Monetization',nav_profile:'Profile',nav_records:'Records',nav_patrol:'Patrol Center',nav_log:'Update Log',
side_update:'Auto-updated daily at 09:00',side_saved:'Data saved locally · Not uploaded',side_lastupdate:'Last updated',upd_tip_tpl:'Updated {n} items · {date}',
side_contact:'Contact · Click to copy',side_wechat:'WeChat',side_qq:'QQ',side_copy:'Copy',
btn_login:'☁ Login Sync',admin_on:'Admin mode on',admin_off:'Admin mode off',emoji_title:'Emoji',emoji_hint:'Click an emoji to append it to the nickname; you can keep typing text after',pf_nickname_hint:'Emoji supported, up to 32 characters',pf_nickname_max:'Nickname allows up to 32 characters (including emoji)',emoji_close:'Close',emoji_cat_common:'Common',emoji_cat_symbols:'Symbols',btn_logout:'Sign Out',btn_contact:'✆ Contact',btn_export:'⬇ Export Backup',btn_share:'Share',share_btn_tip:'Share this workbench with friends',share_title:'Share · Scan to open',share_desc:'Scan the QR code or copy the link below to share the SHENJI workbench — friends can open it on mobile instantly.',share_copy:'Copy link',share_download:'Download QR',
btn_import:'⬆ Import Backup',btn_add_offer:'＋ Add Offer',btn_add_resource:'＋ Add Resource',
btn_add_skill:'＋ Add Skill',btn_add_tutorial:'＋ Add Tutorial',
title_offers:'Free Token Quota',sub_offers:'Curated from all channels · Assisted registration · Auto-saved',
title_resources:'Free Servers / VPS / Domains',sub_resources:'Perpetual free tiers, trial credits and free domains in one place',
title_github:'GitHub Trending Ranking',sub_github:'Today & weekly Trending open-source projects, auto-updated daily',
title_skills:'Skill Collection',sub_skills:'Top Agent Skills across ten domains · Daily discovery & curation',
title_tutorials:'AI Tutorials',sub_tutorials:'Learning maps across six domains · Global quality tutorials, updated daily',
title_monetization:'AI Monetization & Track Overview',sub_monetization:'Four boards · 15 tracks · Global tools & practical tutorials',
title_profile:'Profile',sub_profile:'Fill once, reuse everywhere',
title_records:'Registration Records',sub_records:'Accounts, API keys and documentation archive',
title_log:'Update Log',sub_log:'Daily auto-discovery and merging of new offers',
notice_offers:'<b>About auto-registration:</b> SMS codes, real-name verification and human checks must be done by you — the workbench cannot replace you. It auto-fills what it can, remembers each platform account and key, and generates assisted-registration commands. Expired offers are marked red 「Expired/Deadline」 and moved to the bottom; daily tasks add replacements. Saved records are never cleared. Data stays in your local browser and is never uploaded.',
notice_resources:'<b>Free-resource pitfalls:</b>「Perpetually free」usually comes with conditions — credit-card verification, regional stock limits, idle reclamation, or auto-billing after expiry. Set budget alerts first; never store unique data on free machines. Freenom free .tk domains shut down in 2024 — skip anything claiming they still work.',
notice_github:'<b>Daily ranking snapshot:</b>Data is scraped from GitHub Trending today & weekly lists, auto-updated at 09:00 daily.「Today +N / Week +N」is new stars within the ranking period, not total stars. Click a card to open the repo, or use「AI Read Project」to generate a Chinese summary command.',
notice_skills:'<b>Check before installing:</b>A Skill is an executable capability package — always read SKILL.md and dependencies before installing; prefer official repos and high real-install projects on skills.sh. Each entry provides an install command, click to copy. Daily tasks filter by reputation, maintenance and installs: quality new skills are added automatically, name-squatting clones, unmaintained or clearly low-quality entries are removed and logged.',
notice_tutorials:'<b>AI learning maps across six domains:</b>Prioritizes official courses, university MOOCs, open-source projects and hands-on Chinese materials, each tagged with institution, level, format and language. Some courses are「free to audit」but certificates cost money, and code exercises may call pay-per-use APIs — set a quota limit first. Daily tasks keep adding tutorials from around the world in these six categories.',
notice_monetization:'<b>AI monetization & track classification overview:</b>Organizes 15 tracks across four boards:「C-side light assets / B-side heavy services / pricing models / breakthrough advice」. Each track lists monetization methods, core logic, globally deployable tool resources and practical tutorials, plus a separate list of<b>official download links for the free tools/software used</b>(only official download pages, official entries or open-source repos; free-tier scope per official site). The track framework comes from your original text; supporting resources come from globally published quality materials, auto-updated daily. Monetization results vary by person — judge rationally and operate legally.',
notice_records:'Clicking「Open Site」on an offer card creates an in-progress record; after registering, click「Fill Registration Result」to save your account, API key and doc link. All records can be exported as backup.',
stat_tokens:'Free Token Channels',stat_ending:'Ending within 7 Days',stat_expired:'Expired (Auto-marked)',stat_done:'Registered',
stat_resources:'Free Resources',stat_forever:'Perpetual / Lifetime Free',stat_res_expired:'Expired Resources',stat_updates:'Data Updates',
stat_gh:'Trending Projects',stat_gh_today:'Today List',stat_gh_week:'Weekly List',stat_stars:'Total Stars',
stat_skills:'Skills',stat_cats:'Domains Covered',stat_pick:'Official / Top Picks',stat_community:'Community Favorites',
stat_tutorials:'Tutorials',stat_tu_zh:'Chinese Tutorials',stat_tu_authority:'Authoritative Picks',
stat_tracks:'Monetization Tracks',stat_groups:'Boards',stat_tools:'Free Tool Downloads',stat_res:'Resources & Tutorials',
search_offers:'Search platform, offer, tags…',search_res:'Search platform, config, domain suffix…',search_gh:'Search project, description, tags…',
search_sk:'Search skill, repo, feature, tags…',search_tu:'Search tutorial, org, tags…',search_mo:'Search track, method, tags…',
region_all:'All Regions',region_domestic:'Domestic',region_overseas:'Overseas',region_dom_int:'Domestic/Intl',region_overseas_dom:'Overseas/China-ready',
cadence_all:'All Frequencies',cadence_daily:'Daily',cadence_monthly:'Monthly',cadence_once:'One-time',cadence_forever:'Perpetual',cadence_usage:'Usage-based',
status_all:'All Status',status_ending:'Ending Soon',status_active:'Active',status_registered:'Registered',status_unregistered:'Unregistered',
res_status_available:'Available',res_status_expired:'Expired',
type_all:'All Types',type_cloud:'Cloud Server',type_host:'Cloud Host',type_serverless:'Serverless',type_hosting:'Hosting Platform',type_domain:'Domain',
period_all:'All Periods',period_today:'Today List',period_week:'Weekly List',
lang_all:'All Languages',level_all:'All Levels',level_beginner:'Beginner',level_intermediate:'Intermediate',level_advanced:'Advanced',level_high:'Expert',
tu_lang_zh:'Chinese',tu_lang_en:'English',format_all:'All Formats',
tier_all:'All Tiers',tier_100:'★ Official Pick',tier_50:'Recommended',tier_20:'Practical',tier_10:'Watch',tu_tier_100:'★ Authoritative',
sort_quota:'Sort by Quota',sort_deadline:'Sort by Deadline',sort_name:'Sort by Name',sort_config:'Sort by Config',
sort_rank:'Sort by Rank',sort_stars:'Sort by Stars',sort_gain:'Sort by Growth',sort_tier:'Sort by Tier',sort_cat:'Sort by Category',
sort_tu_name:'Sort by Title',sort_tu_org:'Sort by Org',sort_mo_group:'Sort by Board',sort_mo_name:'Sort by Track',
all_fields:'All Domains',all_groups:'All Boards',
meta_cycle:'Cycle',meta_cadence:'Frequency',meta_region:'Region',meta_deadline:'Deadline',meta_sync:'Synced',meta_claim:'Claim Method',
meta_installs:'Installs: ',meta_discovered:'Added: ',meta_difficulty:'Level: ',meta_format:'Format: ',meta_tutorial_lang:'Language: ',meta_duration:'Duration: ',
meta_mo_difficulty:'Level: ',meta_mo_source:'Source: ',mo_way:'Monetization: ',mo_logic:'Core Logic: ',
mo_tools:'Free Tools / Software Downloads (',mo_res:'Resources · Tutorials (',mo_tracks:' tracks',mo_open:'Open ↗',mo_download:'Download ↗',
mo_group_1:'For individuals / freelancers / small teams',mo_group_2:'For founders / tech teams / enterprises',mo_group_3:'How to price & charge',mo_group_4:'Pitfall avoidance & long-termism',
mo_group_name_1:'I. C-side Light-Asset Monetization',mo_group_name_2:'II. B-side Heavy Services & Solutions',mo_group_name_3:'III. Mainstream Monetization Models',mo_group_name_4:'IV. Core Breakthrough Advice',
unit_wan:'M',see_readme:'See repo README',manual_add:'Manually added',see_page:'See offer page',official_deadline:'Per official notice',source_custom:'Custom',
chip_expired:'✕ Expired/Deadline',chip_ending:'Ending Soon',chip_done:'✓ Registered',gh_today:'Today',gh_week:'Weekly',
label_star:'★',label_forks:'⑂',label_gain:'↑',label_lang:'Language: ',label_install_hint:'Click to copy install command',
open_site:'Open Site ↗',view_record:'View Record',fill_record:'Fill Registration Result',ai_register:'AI Assisted Registration',del:'Delete',
gh_open:'Open Repo ↗',gh_ai:'AI Read Project',sk_open:'Open Repo ↗',sk_install:'Copy Install Command',sk_ai:'AI Help Me Use',
tu_open:'Open Tutorial ↗',tu_ai:'AI Guide Me',
empty_offers:'No projects match your filters. Try a different filter.',empty_res:'No resources match your filters. Try a different filter.',
empty_gh:'No projects match your filters. Try a different filter.',empty_sk:'No Skills match your filters. Try a different filter.',
empty_tu:'No tutorials match your filters. Try a different filter.',empty_mo:'No tracks match your filters. Try a different filter.',
profile_title:'Registration Profile',profile_sub:'Fill once — auto-fill bookmarks and AI-assisted registration will use this info. Stored locally only.',
save_profile:'Save Profile',copy_profile:'Copy All Profile',
bookmark_title:'Auto-fill Bookmark',bookmark_sub:'Drag the button below to your browser bookmark bar. Then on any registration page, click it to auto-fill your saved email, phone, username and other details (passwords are never written — enter them manually).',
bookmark_link:'✦ Drag Me to Bookmarks · Auto-fill',copy_bookmarklet:'Copy Bookmark Code',bookmark_compat:'Works with Chrome / Edge / QQ Browser',
hint_password:'Passwords are not written into the auto-fill bookmark; enter them manually on the registration page.',
profile_name:'Name',profile_name_ph:'John Doe',profile_email:'Primary Email',profile_email_ph:'name@example.com',
profile_backupEmail:'Backup Email',profile_backupEmail_ph:'backup@example.com',profile_phone:'Phone Number',profile_phone_ph:'13800000000',
profile_username:'Username',profile_username_ph:'myname',profile_github:'GitHub Username',profile_github_ph:'octocat',
profile_region:'Region',profile_region_ph:'China / US',profile_inviteCode:'Invite Code / Notes',profile_inviteCode_ph:'Optional, reusable across platforms',
records_title:'Registration Records',table_platform:'Platform',table_status:'Status',table_account:'Account',table_apikey:'API Key',
table_baseurl:'Base URL',table_quota:'Quota Claimed',table_doc:'Doc Link / Notes',table_action:'Actions',
no_records:'No registration records yet. Click「Open Site」on an offer card to create one automatically.',
st_pending:'Pending',st_progress:'In Progress',st_registered:'Registered',st_failed:'Failed',edit:'Edit',doc_link:'Doc Link ↗',custom_activity:'Custom Offer',
log_title:'Data Update Log',log_sub:'Daily auto-search across the web for free Token offers, free server/domain resources, GitHub trending projects, Agent Skills, global AI tutorials and AI monetization track resources, merged and updated by category; expired items are auto-marked and replaced, low-quality Skills are cleaned up. History is kept below; personal registration profiles are unaffected by updates.',log_source:'Source: ',uncategorized:'Uncategorized',free_tool:'Free tool',custom_repo:'Custom',
modal_edit:'Edit',modal_cancel:'Cancel',modal_contact:'Contact',contact_wechat:'WeChat',contact_qq:'QQ',contact_close:'Close',qr_link_title:'My QR Codes',qr_link_sub:'Friend · Tip · Free group · tap to enlarge',qr_link_go:'View ›',qr_link_tip:'Tap to view the QR code and scan to add',qr_modal_title:'My QR Codes',qr_wx_title:'Personal Card QR',qr_wx_sub:'Scan to add as friend',qr_pr_title:'Reward QR',qr_pr_sub:'Scan to send a tip',qr_qq_title:'Free-Resource QQ Group',qr_qq_sub:'Shenji-SHENJI free-resource QQ group: 532897887',qr_tip:'Screenshot or long-press to save a QR code, then scan in WeChat to add me, send a tip, or join the free-resource QQ group.',
record_title:'Registration Record',rec_status:'Status',rec_account:'Account',rec_account_ph:'Email / Phone',rec_apikey:'API Key',rec_apikey_ph:'Paste after creating',
rec_baseurl:'Base URL',rec_baseurl_ph:'https://api.xxx.com/v1',rec_quota:'Quota Claimed',rec_quota_ph:'e.g. 100M tokens/day',
rec_date:'Registered Date',rec_doc:'Doc Link / Local Path',rec_doc_ph:'Link or path to screenshots, docs or credentials',rec_notes:'Notes',rec_notes_ph:'Issues, codes, invite codes etc.',save_record:'Save Record',
tutorial_modal_title:'Add Custom Tutorial',t_title:'Tutorial Title *',t_title_ph:'e.g. XXX Official Intro Course',t_cat:'Domain',t_org:'Org / Author',t_org_ph:'e.g. Hugging Face',
t_level:'Level',t_level_1:'Beginner',t_level_2:'Beginner→Intermediate',t_level_3:'Intermediate',t_level_4:'Advanced',
t_format:'Format',t_format_doc:'Document Course',t_format_video:'Video Course',t_format_doc2:'Official Docs',t_format_oss:'Open-source Tutorial',t_format_article:'Practical Article',t_format_book:'Online Book',t_format_course:'University Course',
t_lang:'Language',t_duration:'Duration',t_duration_ph:'e.g. ~6 hours',t_url:'Tutorial URL *',t_url_ph:'https://',t_desc:'One-line Summary *',t_desc_ph:'What this tutorial covers',
t_tags:'Tags (comma separated)',t_tags_ph:'prompts, hands-on',t_tier:'Tier',t_notes:'Notes',add_tutorial:'Add Tutorial',
skill_modal_title:'Add Custom Skill',s_name:'Skill Name *',s_name_ph:'e.g. my-skill',s_cat:'Domain',s_cat_other:'Other',s_desc:'Description *',s_desc_ph:'One line on what this Skill does',
s_repo:'Source Repo',s_repo_ph:'owner/repo',s_install:'Install Command',s_install_ph:'npx skills add owner/repo',s_url:'Repo / Doc URL *',s_url_ph:'https://',
s_tags:'Tags (comma separated)',s_tags_ph:'efficiency, devtools',s_tier:'Tier',s_notes:'Notes',add_skill:'Add Skill',
custom_modal_res:'Add Custom Resource',custom_modal_act:'Add Custom Offer',c_provider:'Platform *',c_provider_ph:'e.g. XX Cloud',c_title:'Offer Title *',
c_title_res_ph:'e.g. Perpetual free 1-core 1G host',c_title_act_ph:'e.g. New users get 10M tokens',c_type:'Resource Type',c_type_cloud:'Cloud Server',c_type_host:'Cloud Host',c_type_serverless:'Serverless',c_type_hosting:'Hosting Platform',c_type_domain:'Domain',
c_quota_res:'Free Config / Quota',c_quota_act:'Free Quota',c_quota_ph:'Quota description',c_cadence:'Cycle',c_cadence_1:'Perpetual',c_cadence_12:'12 Months',c_cadence_6:'6 Months',c_cadence_3:'1-3 Months',c_cadence_once:'One-time',c_cadence_daily:'Daily',c_cadence_monthly:'Monthly',c_cadence_usage:'Usage-based',
c_url:'Registration / Offer URL *',c_url_ph:'https://',c_deadline:'Deadline',c_method:'Claim Method',c_method_ph:'e.g. email registration',c_notes:'Notes',add_resource:'Add Resource',add_activity:'Add Offer',
login_title:'Login · Cloud Sync',login_app:'SHENJI Resource Workbench',login_sub:'After login, your profile, records and custom content sync to the cloud automatically — consistent across devices.',reg_title:"Sign up / Sign in · Cloud Sync",tab_email:"Email",tab_wechat:"WeChat",tab_phone:"Phone",login_email_ph:"Email address (QQ Mail supported)",email_login:"Sign up / Sign in",login_email_tip:"No phone needed. The first email verification creates your account automatically - you can set a password at the same time (then sign in with account & password); afterwards receive a code at the same email to log in. Rate limits and failure locks prevent bulk registration.",login_email_pass_ph:"Password (set at sign-up, optional)",login_wechat_tip:"Open in WeChat for one-tap authorization; on desktop a QR code appears for scanning. Authorization completes sign-up and sign-in automatically.",login_phone_tip:"Phone login is optional. Email or WeChat is recommended - faster and no phone verification needed.",login_err_email:"Please enter a valid email address",login_locked:"Too many attempts, try again in {n} minutes",login_throttle:"Too frequent, retry in {n} seconds",login_no_cloud:"Cloud service not ready, please try later",nav_center:"My Center",pf_nickname:"Nickname",pf_nickname_ph:"Your nickname",pf_group_identity:"Identity",pf_group_contact:"Contact",pf_group_accounts:"Platform accounts",pf_group_region:"Region",pf_avatar:"Avatar Image URL",pf_avatar_ph:"https://example.com/avatar.png (optional)",pf_bio:"Bio",pf_bio_ph:"A short introduction (optional)",acct_guest_title:"Not signed in",acct_guest_sub:"Sign in to see your account info, sign-in method and cloud sync status here.",acct_btn_login:"Sign up / Sign in",acct_unnamed:"No nickname set",acct_signed_in:"Signed in",acct_provider:"Method",acct_uid:"Account ID",acct_cloud_on:"Cloud sync on",acct_cloud_off:"Cloud sync off",avatar_edit:"Tap to upload",avatar_err_type:"Please choose an image file",avatar_err_size:"Image must not exceed {n}MB",avatar_ok:"Avatar updated",id_allocating:"Allocating...",fancy_pool_title:"Premium ID Pool",fancy_pool_desc:"These numbers are not auto-assigned and reserved for a future premium-ID system: short numbers (1-5 digits) and pattern numbers (repeating, sequential, ABAB, etc.).",fancy_pool_intro:"The premium-ID pool holds numbers excluded from auto-assignment. Your account gets a regular number from 100000 in order; pattern numbers are skipped automatically.",fancy_pool_note:"A future premium-ID system may offer these for selection, redemption or membership perks. Currently display-only; purchase is not available yet.",region_prov_ph:"Select province",region_city_ph:"Select city",region_dist_ph:"Select district",
login_phone:'Phone Number',send_code:'Get Code',login_code:'SMS Code',phone_login:'Login',login_err_phone:'Please enter a valid 11-digit phone number',login_err_code:'Please enter the code',login_err_otp:'Please get the code first',toast_auth_cb:'The authorization callback is missing a valid login method',tab_pwd:'Account & Password',login_pwd_email_ph:'Email address',login_pwd_pass_ph:'Password (at least 6 characters)',login_pwd_nick_ph:'Nickname (required for sign-up)',login_pwd_submit:'Sign Up / Log In',login_pwd_tip:'Local account system: accounts and passwords are stored only in this browser (localStorage), never uploaded to the cloud and no verification code needed. Passwords are Base64-encoded (not encrypted). A nickname is required at sign-up; the email is checked for duplicates and you are logged in automatically.',login_pwd_err_email:'Please enter a valid email address',login_pwd_err_pass:'Password must be at least 6 characters',login_pwd_err_wrong:'Incorrect email or password',login_pwd_err_nick:'Please enter a nickname (required for sign-up)',login_pwd_ok_login:'Logged in (local account)',login_pwd_ok_register:'Sign-up successful, welcome (local account)',
title_xiaodou:'SHENJI · Bean Code Pool',sub_xiaodou:'Community invite codes · Auto-refresh · One-tap copy · Local tracking',
xd_notice:'<b>About Bean Code Pool:</b> Codes are aggregated from publicly shared bean invites (X / Weibo / Zhihu / LINUX DO), synced every 5 seconds; unofficial page. "Maybe available" only means no community failure report yet - one code, one use, first come first served. "Tried" marks are stored only in this browser, never uploaded. Follow each platform rules.',
xd_badge:'Community-sourced · Unofficial',xd_slogan:'With the eye of God, see the machinery of all things.',xd_hero_desc:'Aggregates publicly shared bean invite codes, auto-refreshes, copies in one tap, and tracks tried codes locally.',
xd_refresh_now:'Refresh Now',xd_open_source:'Open Original',xd_live:'Live',xd_loading:'Loading…',xd_synced:'Synced: ',xd_fetch_fail:'Load failed, please retry later',
xd_stat_total:'Total Codes',xd_stat_avail:'Maybe Available',xd_stat_used:'Used / Doubtful',xd_stat_tried:'Tried Locally',
xd_search_ph:'Search code, author…',xd_status_all:'All Status',xd_status_avail:'Maybe Available',xd_status_used:'Used / Doubtful',xd_status_tried:'Tried Locally',xd_status_confirmed:'Confirmed Used',
xd_sort_new:'Newest First',xd_sort_expiry:'By Expiry',xd_sort_replies:'By Replies',
xd_copy:'Copy Code',xd_mark_tried:'Mark Tried',xd_undo_tried:'Undo Mark',xd_tried:'Marked as tried',xd_untried:'Mark removed',xd_refreshed:'Pool refreshed',
xd_expiry:'Valid until',xd_replies:' replies',xd_min_ago:' min ago',xd_hour_ago:' hr ago',xd_day_ago:' d ago',xd_empty:'No codes match the filter, try another',
title_patrol:'Patrol Center',sub_patrol:'Sync, links and data — three patrols at a glance',
patrol_notice:'<b>About Patrol Center:</b> This workbench is a local static page. Git pushes and web-wide searches run in the background via WorkBuddy scheduled tasks and cannot be triggered directly by the browser. The statuses below come from the data file and local records; "Generate instruction" copies a ready command — paste it into WorkBuddy to run a patrol immediately. Link availability checks really run in your browser, with results stored locally only.',
patrol_stat_total:'Total entries',patrol_stat_offers:'Free tokens',patrol_stat_resources:'Servers / Domains',patrol_stat_bad:'Link issues',
patrol_sync_title:'① Scheduled Sync Patrol',patrol_sync_sub:'Checks local changes and auto-commits/pushes to GitHub; runs in the background at :00/:15/:30/:45 every hour.',
patrol_sync_repo:'Repository',patrol_sync_branch:'Branch',patrol_sync_freq:'Frequency',patrol_sync_freq_val:'Hourly :00/:15/:30/:45',patrol_sync_last:'Last sync',
patrol_btn_sync:'Generate sync instruction',patrol_btn_history:'Local run history',
patrol_link_title:'② Link Availability Patrol',patrol_link_sub:'Really probes each platform website from your browser (subject to each site\'s CORS policy — for reference only); results stored locally only.',
patrol_btn_link_run:'Start link check',patrol_btn_stop:'Stop',patrol_scope_offers:'Free tokens',patrol_scope_resources:'Servers / Domains',patrol_scope_all:'All',
patrol_link_empty:'Not checked yet. Click "Start link check" to run a patrol; results are saved locally.',patrol_link_checked:'Checked at',
patrol_state_ok:'Reachable',patrol_state_bad:'Unreachable',patrol_state_wait:'Checking',
patrol_badge_auto:'Auto (background)',patrol_badge_ok:'All good',patrol_badge_issue:'{n} issues',patrol_badge_none:'Not checked',
patrol_no_targets:'No links in this category',patrol_stopped:'Stopped',patrol_link_done:'Check finished: {n} total, {b} unreachable',patrol_no_records:'No local run history yet',
patrol_update_title:'③ Daily Data Update Patrol',patrol_update_sub:'Searches the web for new free tokens, resources, trending repos and news, deduplicates and clears expired items; runs daily at 09:00 in the background.',
patrol_update_next:'Schedule',patrol_update_last:'Last updated',patrol_update_daily:'Daily 09:00',patrol_update_none:'No update logs yet',
patrol_btn_update:'Generate update instruction',patrol_btn_goto_log:'View full log',
login_or:'or use another method',wechat_login:'WeChat One-tap Login',login_tip:'You can use the workbench without login — data stays in your local browser. After login, data syncs to the cloud and follows you to any device.',login_user:'Signed-in user',
deadline_expired:'✕ Deadline passed',deadline_today:'Due today',deadline_tomorrow:'Due tomorrow',deadline_left:'( ',deadline_days:' days left)',deadline_long:'Valid long-term',
toast_record_created:'In-progress record created — come back to fill the result after registering',toast_gh_ai:'Project summary command copied, paste it into a WorkBuddy conversation',
toast_sk_install:'Install command copied — read SKILL.md before running',toast_sk_ai:'Skill evaluation command copied, paste it into a WorkBuddy conversation',
toast_tu_ai:'Learning command copied, paste it into a WorkBuddy conversation',toast_deleted:'Deleted',toast_record_saved:'Record saved locally',toast_login_required:"Please log in first to manage custom projects",
toast_ai:'Assist command copied, paste it into a WorkBuddy conversation',toast_profile_saved:'Profile saved locally, bookmark updated',
toast_copied:'Copied to clipboard',toast_copy_fail:'Copy failed, please select manually',toast_bookmarklet:'Drag this button to your browser bookmark bar first',
toast_contact:'After copying, paste into WeChat / QQ to add a friend. You can also screenshot to save.',toast_tutorial_added:'Tutorial added',toast_skill_added:'Skill added',toast_custom_added:'Added',
toast_export:'Backup downloaded',toast_import_ok:'Backup imported',toast_import_fail:'Invalid file format',toast_login_ok:'Login successful, cloud data synced',
toast_logout:'Signed out',toast_code_sent:'Verification code sent',toast_tutorial_fields:'Please fill in title, summary and URL',toast_skill_fields:'Please fill in name, description and URL',toast_custom_fields:'Please fill in platform name, title and URL',
confirm_del_skill:'Delete this custom Skill?',confirm_del_tutorial:'Delete this custom tutorial?',confirm_del_record:'Delete this record?',confirm_del_custom:'Delete this entry?',
boot_skip:'Skip SKIP ›',boot_enter:'Enter SHENJI →',boot_brand:'SHENJI',boot_slogan:'The Eye of God, Seeing All Mechanisms',boot_init:'Initializing SHENJI core',lang_title:'Interface Language',
nav_news:'AI News',nav_projects:'Projects',title_news:'AI News',sub_news:'Daily web search for the day AI news, auto-deduped',title_projects:'Projects',sub_projects:'Live AI projects, one click away',notice_news:'AI News: Every day we search the web for the day AI news and updates, auto-dedupe and add to this section, sorted by time descending. New AI news will appear here automatically.',notice_projects:'Projects: A collection of live AI project works, one click to open. Click "Add Project" to include new projects anytime; added projects sync to the cloud automatically.',stat_news:'Total News',stat_news_today:'New Today',stat_news_sources:'Sources',stat_projects:'Total Projects',stat_projects_custom:'Custom Projects',search_news:'Search news title, summary…',search_projects:'Search project name, tags…',news_range_all:'All Time',news_range_today:'Today',news_range_7d:'Last 7 Days',news_source:'Source',news_view:'View Original',news_empty:'No news yet. New items will appear automatically after daily updates.',projects_empty:'No projects yet. Click "Add Project" to start.',btn_add_project:'Add Project',project_modal_title:'Add Project',p_name:'Project Name',p_name_ph:'Enter project name',p_desc:'Description',p_desc_ph:'Briefly describe the project',p_url:'Project URL',p_url_ph:'Enter the project link',p_tags:'Tags (comma-separated)',p_tags_ph:'Separate multiple tags with commas',project_open:'Open Project',custom_tag:'Custom',toast_project_fields:'Please fill in project name, description and URL',toast_project_added:'Project added',src_orig:'Original',src_web:'Web supplement',src_webupd:'Web update',src_user:'User-provided',type_cloud:'Cloud server',type_vm:'Cloud VM',type_serverless:'Serverless',type_hosting:'Hosting platform',type_domain:'Domain',type_vhost:'Virtual host',type_db:'Database',cd_daily:'Daily',cd_monthly:'Monthly',cd_once:'One-time',cd_perm:'Permanent',cd_usage:'Usage-based',cd_weekly:'Weekly',cd_year:'Yearly',cd_12m:'12 months',cd_6m:'6 months',cd_12mperm:'12 months + permanent',cd_permonce:'Permanent + one-time',cd_45d:'Renews every 45 days',cd_renewyear:'Renews yearly',cd_13m:'1-3 months',reg_domestic:'Domestic',reg_overseas:'Overseas',reg_domintl:'Domestic / International',reg_ovdom:'Overseas / domestic',lv_beginner:'Beginner',lv_intermediate:'Intermediate',lv_advanced:'Advanced',lv_high:'High-level',lv_b2i:'Beginner → Intermediate',lv_b2a:'Beginner → Advanced',lg_zh:'Chinese',lg_en:'English',tk_download:'Download & install',tk_web:'Web entry',tk_selfhost:'Open-source self-hosted',nav_airdrop:'Free Airdrops',title_airdrop:'Free Airdrop Projects',sub_airdrop:'Zero capital to join · transparent rules · claim guide & safety tips',notice_airdrop:'<b>Free Airdrop Projects:</b> Only projects with zero-capital entry and verifiable, transparent rules are listed, with claim guides and safety tips. A daily 00:00 web search adds new airdrops after deduplication, synced only after self-checks pass. <b>Adding projects is admin-only</b> (tap the brand name 5 times to enable admin mode); visitors can only browse. Airdrops carry risk — always read the official rules and watch out for fake pages.',stat_airdrop:'Airdrops listed',stat_airdrop_claim:'Claiming now',stat_airdrop_custom:'Custom projects',search_airdrop:'Search project name, chain, tags…',airdrop_empty:'No airdrops yet. New items will appear automatically after daily updates.',btn_add_airdrop:'＋ Add Airdrop',airdrop_modal_title:'Add Airdrop Project',a_name:'Project Name *',a_name_ph:'e.g. AS Aster Stage 6',a_desc:'Description *',a_desc_ph:'What the project does and why it is free to join',a_url:'Official / Claim URL *',a_url_ph:'Enter the official link',a_chain:'Chain / Network',a_chain_ph:'e.g. BSDC / ETH / SOL',a_reward:'Reward',a_reward_ph:'e.g. 64,000,000 ASTER',a_claim:'Claim method',a_claim_ph:'e.g. connect wallet and claim',a_deadline:'Claim deadline',a_steps_t:'Claim Guide',a_safety_t:'Safety Tips',a_tags:'Tags (comma-separated)',a_tags_ph:'airdrop, free, active',toast_airdrop_fields:'Please fill in project name, description and URL',toast_airdrop_added:'Airdrop project added',confirm_del_airdrop:'Delete this custom airdrop project?',toast_admin_only:'Admin-only action. Enable admin mode first',
skcat_agent:'Agent Dev / Workflow',skcat_cloud:'Cloud Services / Ops',skcat_fe:'Frontend Design',skcat_fe_ds:'Frontend Design / Design System',skcat_be:'Backend Dev / Rust',skcat_mm:'Multimedia Creation',skcat_sec:'Security Audit',skcat_dev:'Dev Engineering',skcat_opt:'Skill Optimization / Agent',skcat_eff_cloud:'Efficiency / Cloud Drive',skcat_eff_collab:'Efficiency / Collaboration',skcat_mem:'Efficiency Memory',skcat_data:'Data Research',skcat_office:'Documents & Office',skcat_browser:'Browser Automation',skcat_game:'Game Dev / Effects',skcat_mkt:'Marketing Growth',skcat_video_agent:'Video Production / Agent',skcat_video_cam:'Video Production / Camera Work',skcat_res:'Resource Catalog',tucat_aigc:'AIGC Creative & Visual Design',tucat_biz:'AI Business Strategy & Product',tucat_gov:'AI Safety, Governance & Ethics',tucat_wf:'AI Workflow & Automation',tucat_agent:'Agent Development',tucat_agent_gc:'Agent Development / Google Cloud',tucat_agent_mcp:'Agent Development & MCP',tucat_agent_pat:'Agent Development & Design Patterns',tucat_emb:'Embodied AI & Hardware AI',tucat_llm:'LLM Application & Development',tucat_ml:'Machine Learning Basics',tucat_gpu:'Deep Learning / GPU Computing',
fmt_nb_mini:'Notebook Mini-course',fmt_nb:'Notebook Course',fmt_yt:'YouTube Video',fmt_col:'Column',fmt_col_pod:'Column / Podcast',fmt_zhrepo:'Chinese Course + Repo',fmt_gpulab:'Cloud GPU Lab',fmt_lab:'Interactive Lab',fmt_recipe:'Code Recipes',fmt_spec:'Online Special Course',fmt_book:'Online Book',fmt_manual:'Online Manual',fmt_course:'Online Course',fmt_courselab:'Online Course + Lab',fmt_sec:'Security Guide',fmt_doc:'Official Docs',fmt_fw:'Official Framework',fmt_guide:'Practical Guide',fmt_article:'Practical Articles',fmt_oszh:'Open-source Chinese Course',fmt_os:'Open-source Tutorial',fmt_oslib:'Open-source Tutorial Library',fmt_osdoc:'Open-source Docs',fmt_oscourse:'Open-source Course',fmt_osproj:'Open-source Project',fmt_doct:'Doc Tutorial',fmt_docc:'Doc Course',fmt_law:'Regulation Explained',fmt_series:'Video Series',fmt_video:'Video Course',fmt_res:'Resource Guide',fmt_uni:'University Course',mg_c_light:'1. C-side Light-asset Monetization',mg_b_service:'2. B-side Heavy Services & Solutions',mg_b_content:'2. Content & Traffic Monetization',mg_model:'3. Mainstream Commercial Models',mg_b_svc2:'3. B-side Service Monetization',mg_brand:'4. Personal Brand Monetization',mg_advice:'4. Core Breakthrough Advice',
admin_builtin:'Built-in',admin_custom:'Custom',admin_total:'Total',admin_overview:'Workbench Overview',admin_overview_desc:'Live counts of built-in and custom entries across all sections',admin_search:'Global Search',admin_search_desc:'Search names, summaries, tags and URLs across all sections',admin_search_ph:'Type a keyword to search all sections…',admin_search_hint:'Enter a keyword above to search entries across all sections',admin_search_none:'No matching entries found',admin_search_found:'Found',admin_locate:'Locate',admin_manage:'Custom Content Manager',admin_manage_desc:'Manage custom entries in every section; built-in entries are read-only',admin_custom_empty:'No custom entries yet. Turn on admin mode and use the + Add button in each section.',admin_health:'Data Health Check',admin_health_desc:'Scan for duplicate IDs, invalid URLs and missing key fields',admin_health_run:'Run Check',admin_health_running:'Checking all sections…',admin_health_ok:'No issues found. Data looks healthy.',admin_health_found:'Issues found:',admin_health_dup:'Duplicate ID',admin_health_url:'Invalid URL',admin_health_missing:'Missing key field',admin_gate_title:'Administrator Verification',admin_gate_desc:'This area is restricted to administrators. Please enter the admin password.',admin_gate_ph:'Enter admin password',admin_gate_submit:'Verify & Enter',admin_gate_wrong:'Incorrect password, please try again',admin_gate_ok:'Verified. Admin mode enabled.',
nav_admin:'Management',ps_registered:'Registered',ps_completeness:'Profile Completeness',ps_cloud:'Cloud Sync',admin_entry_sub:'Admin access · verification required',reg_avatar:'Avatar',reg_avatar_tip:'Pick a built-in avatar below, or click the avatar on the left to upload your own (optional)',adm_title:'Admin console',adm_nav_cap:'Modules',adm_tab_overview:'Overview',adm_tab_content:'Content',adm_tab_search:'Search',adm_tab_fancy:'Fancy numbers',adm_tab_health:'Health check',adm_tab_users:'User sign-ups',adm_users_title:'User sign-ups',adm_users_desc:'View nicknames, emails and sign-up times of registered users on this device, with search and delete',adm_users_count:'Registered',adm_users_latest:'Latest sign-up',adm_users_col_name:'Nickname',adm_users_col_email:'Email',adm_users_col_time:'Sign-up time',adm_users_col_ops:'Actions',adm_users_search:'Search nickname or email',adm_users_empty:'No registered users yet',adm_users_del:'Delete',adm_users_del_confirm:'Delete this user? The account will no longer be able to sign in.',adm_users_del_done:'User deleted',adm_users_note:'Sign-up data is stored only in this browser; clearing browser data will remove it. Enable cloud service for cross-device management.',adm_tab_backup:'Backup',adm_console_ver:'Console v2',adm_state_on:'Enabled',adm_state_off:'Disabled',adm_state_all:'All states',adm_filter_all:'All sections',adm_add:'Add item',adm_batch_del:'Batch delete',adm_col_name:'Name',adm_col_section:'Section',adm_col_state:'Status',adm_col_link:'Link',adm_col_ops:'Actions',adm_no_items:'No matching items',adm_edit:'Edit',adm_enable:'Enable',adm_disable:'Disable',adm_save:'Save',adm_saved:'Changes saved',adm_toggled:'Status updated',adm_select_first:'Select items to delete first',adm_confirm_batch:'Delete {n} selected custom items? This cannot be undone.',adm_content_desc:'Filter, edit, enable or disable, and batch-delete custom items',adm_backup_hint:'Backup includes your profile, registration records and all custom items. Import overwrites current data - export first.',admin_state_on:'Admin mode on',admin_state_off:'Admin mode off',admin_state_desc_on:'You can edit and delete custom items',admin_state_desc_off:'Read only - turn on the switch to manage',admin_fancy_title:'Fancy Number Settings',admin_fancy_desc:'Configure numbers, description and note for the fancy pool. Changes take effect immediately (stored in this browser only).',admin_fancy_numbers:'Number list (one per line, commas also work)',admin_fancy_intro:'Pool description',admin_fancy_note:'Note',admin_fancy_save:'Save fancy settings',admin_fancy_saved:'Fancy settings saved',admin_fancy_empty:'Enter at least one number first',admin_fancy_ph:'e.g. 100000',admin_fancy_preview:'Current preview',reg_age:'Age',reg_age_ph:'Your age',reg_qq:'QQ Number',reg_qq_ph:'Your QQ number',admin_gate_ok:'Verified. Administrator mode active.',
ret_nav_fav:'My List',ret_title_fav:'My List',ret_sub_fav:'Save resources and track your claim progress',
ret_notice_fav:'Saved items appear here with status tracking (To claim / In use / Claimed). Stored locally and synced to the cloud after sign-in.',
ret_banner_new:'<b>{n}</b> resources updated since your last visit',
ret_banner_first:'<b>{n}</b> resources updated today',
ret_banner_ending:'<b>{n}</b> resources expire within 7 days',
ret_btn_updated:'View updates',ret_btn_ending:'Take action',
ret_preset_label:'Quick filters',ret_preset_all:'All',ret_preset_fast:'3-min start',ret_preset_nocard:'No credit card',ret_preset_cn:'Direct CN access',ret_preset_daily:'Daily reset',ret_preset_new:'Recently updated',
ret_fav_add:'Save',ret_fav_del:'Remove',ret_fav_todo:'To claim',ret_fav_using:'In use',ret_fav_done:'Claimed',ret_fav_empty:'Your list is empty. Click ☆ on any card to save it.',ret_fav_clear:'Clear list',ret_fav_clear_confirm:'Clear your entire list?',
ret_share_item:'Share item',ret_share_view:'Copy current page link',
ret_toast_fav:'Saved to My List',ret_toast_unfav:'Removed from My List',ret_toast_link:'Link copied',
ret_sub_nav:'Subscribe to Updates',audit_nav:'Resource Audit',audit_title:'Resource Audit',audit_desc:'Check expired, soon-deadline, missing-cover or missing-link entries',audit_empty:'Nothing to flag. The dataset stays healthy.',audit_expired:'Expired',audit_soon:'Deadline within 7 days',audit_no_img:'No cover',audit_no_link:'No link',audit_total:'Checked',audit_refresh:'Refresh audit',ret_sub_btn:'Subscribe',ret_sub_title:'Subscribe to Daily Updates',ret_sub_done:'Subscribed',ret_sub_mark:'Subscription',ret_sub_confirm_btn:'I subscribed (RSS / Calendar)',ret_sub_confirmed_hint:'Subscription recorded: daily 00:00 additions and deadline reminders will reach your subscribed feed.',ret_sub_re_hint:'Subscription not confirmed yet. Tap it to record, and confirm again anytime.',
ret_sub_desc:'Fresh resources added daily at 00:00. Use RSS or calendar reminders to never miss new quotas.',
ret_sub_rss:'Copy RSS URL',ret_sub_ics:'Download Reminder',ret_sub_ics_link:'Copy Calendar URL',
ret_sub_hint:'Read daily additions in any RSS reader, or add the calendar subscription URL for a 09:00 daily reminder.'

},
th:{
doc_title:'SHENJI · GOD AI — ดวงตาแห่งทวยเทพ หยั่งรู้ทุกสรรพสิ่ง',
meta_desc:'เวิร์กเบนช์ทรัพยากร SHENJI รวบรวมโควต้า Token ฟรี เซิร์ฟเวอร์และโดเมนฟรี อันดับ GitHub ยอดนิยม บทเรียน AI และ Skill โปรเจกต์แอร์ดรอป และข่าว AI ประจำวัน อัปเดตทุกวัน',
brand_name:'SHENJI · GOD AI',brand_en:'SHENJI · GOD AI',brand_slo:'ดวงตาแห่งทวยเทพ หยั่งรู้ทุกสรรพสิ่ง',
slogan:'ดวงตาแห่งทวยเทพ หยั่งรู้ทุกสรรพสิ่ง',
nav_offers:'ทรัพยากร Token ฟรีทั้งหมด',nav_xiaodou:'พูลโค้ดถั่ว',nav_resources:'เซิร์ฟเวอร์ / โดเมน',nav_github:'GitHub Trending',nav_skills:'ชุด Skill',
nav_tutorials:'สอน AI',nav_monetization:'สร้างรายได้ AI',nav_profile:'โปรไฟล์',nav_records:'บันทึก',nav_patrol:'ศูนย์ตรวจสอบ',nav_log:'ประวัติอัปเดต',
side_update:'อัปเดตอัตโนมัติทุกวัน 09:00',side_saved:'ข้อมูลบันทึกในเครื่อง · ไม่อัปโหลด',side_lastupdate:'อัปเดตล่าสุด',upd_tip_tpl:'อัปเดต {n} รายการ · {date}',
side_contact:'ติดต่อ · คลิกเพื่อคัดลอก',side_wechat:'WeChat',side_qq:'QQ',side_copy:'คัดลอก',
btn_login:'☁ เข้าสู่ระบบ',admin_on:'เปิดโหมดผู้ดูแล',admin_off:'ปิดโหมดผู้ดูแล',emoji_title:'อีโมจิ',emoji_hint:'คลิกอีโมจิเพื่อแทรกต่อท้ายชื่อผู้ใช้ สามารถพิมพ์ข้อความต่อได้',pf_nickname_hint:'รองรับอีโมจิ สูงสุด 32 ตัวอักษร',pf_nickname_max:'ชื่อผู้ใช้สูงสุด 32 ตัวอักษร (รวมอีโมจิ)',emoji_close:'ปิด',emoji_cat_common:'ใช้บ่อย',emoji_cat_symbols:'สัญลักษณ์',btn_logout:'ออกจากระบบ',btn_contact:'✆ ติดต่อ',btn_export:'⬇ ส่งออกสำรอง',btn_share:'แชร์',share_btn_tip:'แชร์เวิร์กเบนช์ให้เพื่อน',share_title:'แชร์ · สแกนเพื่อเปิด',share_desc:'สแกน QR หรือคัดลอกลิงก์ด้านล่างเพื่อแชร์ SHENJI Workbench ให้เพื่อน เปิดบนมือถือได้ทันที',share_copy:'คัดลอกลิงก์',share_download:'ดาวน์โหลด QR',
btn_import:'⬆ นำเข้าสำรอง',btn_add_offer:'＋ เพิ่มกิจกรรม',btn_add_resource:'＋ เพิ่มทรัพยากร',
btn_add_skill:'＋ เพิ่ม Skill',btn_add_tutorial:'＋ เพิ่มสอน',
title_offers:'โควตา Token ฟรี',sub_offers:'รวบรวมทุกช่องทาง · ช่วยลงทะเบียน · บันทึกอัตโนมัติ',
title_resources:'เซิร์ฟเวอร์ / VPS / โดเมน ฟรี',sub_resources:'ระดับฟรีถาวร เครดิตทดลอง และโดเมนฟรีในที่เดียว',
title_github:'อันดับ GitHub Trending',sub_github:'โปรเจกต์ Trending ประจำวันและประจำสัปดาห์ อัปเดตทุกวัน',
title_skills:'ชุด Skill ขนาดใหญ่',sub_skills:'Agent Skills ยอดนิยม 10 ด้าน · ค้นพบและคัดกรองทุกวัน',
title_tutorials:'สอน AI',sub_tutorials:'แผนที่การเรียนรู้ 6 ด้าน · สอนคุณภาพระดับโลก อัปเดตทุกวัน',
title_monetization:'ภาพรวมการสร้างรายได้ AI กับเส้นทาง',sub_monetization:'4 กลุ่ม · 15 เส้นทาง · เครื่องมือและสอนทั่วโลก',
title_profile:'โปรไฟล์',sub_profile:'กรอกครั้งเดียว ใช้ได้ทุกแพลตฟอร์ม',
title_records:'บันทึกการลงทะเบียน',sub_records:'บัญชี API Key และข้อมูลเชิงเอกสาร',
title_log:'ประวัติอัปเดต',sub_log:'ค้นพบและรวมกิจกรรมใหม่ทุกวัน',
notice_offers:'<b>เกี่ยวกับการลงทะเบียนอัตโนมัติ:</b>รหัส OTP การยืนยันตัวตน และการตรวจสอบคนต้องทำด้วยตัวคุณเอง เวิร์กเบนช์ไม่สามารถทำแทนได้ ระบบจะกรอกข้อมูลที่ทำได้โดยอัตโนมัติ จดจำบัญชีและ Key ของแต่ละแพลตฟอร์ม และสร้างคำสั่งช่วยลงทะเบียน กิจกรรมที่หมดอายุจะถูกทำเครื่องหมายสีแดง「หมดอายุ/ถึงกำหนด」และย้ายไปด้านล่าง งานประจำวันจะเติมกิจกรรมใหม่ทดแทน บันทึกที่กรอกแล้วจะไม่ถูกล้าง ข้อมูลเก็บไว้ในเบราว์เซอร์ของเครื่องและไม่อัปโหลด',
notice_resources:'<b>ข้อควรระวังทรัพยากรฟรี:</b>「ฟรีถาวร」มักมีเงื่อนไข — ต้องยืนยันบัตรเครดิต จำกัดสต็อกในพื้นที่ เรียกคืนเมื่อไม่ได้ใช้งาน หรือเปลี่ยนเป็นแบบเสียเงินหลังหมดกำหนด สิ่งแรกที่ควรทำคือตั้งการแจ้งเตือนงบประมาณ อย่าเก็บข้อมูลสำคัญเดียวไว้บนเครื่องฟรี Freenom โดเมน .tk ฟรีปิดให้บริการในปี 2024 ให้หลีกเลี่ยงที่ยังอ้างว่าสามารถรับได้',
notice_github:'<b>สแนปช็อตอันดับประจำวัน:</b>ข้อมูลดึงจาก GitHub Trending ประจำวันและประจำสัปดาห์ อัปเดตอัตโนมัติ 09:00 ทุกวัน。「วันนี้ +N / สัปดาห์ +N」คือ Star ใหม่ในช่วงอันดับนั้น ไม่ใช่ Star รวม คลิกการ์ดเพื่อไปยัง repo หรือใช้「AI อ่านโปรเจกต์」สร้างคำสั่งสรุปภาษาจีน',
notice_skills:'<b>ดูก่อนติดตั้ง:</b>Skill เป็นชุดความสามารถที่รันสคริปต์ได้ ต้องอ่าน SKILL.md และ dependencies ก่อนติดตั้ง เลือก repo ทางการและโปรเจกต์ที่ติดตั้งจริงสูงใน skills.sh แต่ละรายการมีคำสั่งติดตั้ง คลิกเพื่อคัดลอก งานประจำวันคัดกรองจากชื่อเสียง สถานะดูแลรักษา และจำนวนติดตั้ง Skill ใหม่คุณภาพดีจะเพิ่มอัตโนมัติ คลอนที่ฉกฉวยชื่อ ไม่ดูแลระยะยาว หรือคุณภาพต่ำจะถูกลบและบันทึกในประวัติ',
notice_tutorials:'<b>แผนที่การเรียนรู้ AI 6 ด้าน:</b>คัดกรองคอร์สทางการ MOOC มหาวิทยาลัย โปรเจกต์โอเพนซอร์ส และสื่อจีนที่ลงมือทำได้จริง แต่ละรายการระบุสถาบัน ระดับ รูปแบบและภาษา บางคอร์ส「ฟังฟรี」แต่ใบรับรองเสียเงิน และแบบฝึกหัดโค้ดอาจเรียก API แบบจ่ายตามการใช้งาน — ควรตั้งขีดจำกัดโควตาก่อนเริ่ม งานประจำวันจะเพิ่มสอนจากทั่วโลกใน 6 ประเภทนี้อย่างต่อเนื่อง',
notice_monetization:'<b>ภาพรวมการสร้างรายได้ AI และการจัดกลุ่มเส้นทาง:</b>จัด 15 เส้นทางใน 4 กลุ่ม「สินทรัพย์เบาฝั่ง C / บริการหนักฝั่ง B / โมเดลคิดเงิน / คำแนะนำฝ่าวิกฤต」แต่ละเส้นทางมีวิธีสร้างรายได้ ตรรกะหลัก เครื่องมือที่ใช้ได้ทั่วโลกและสอนภาคปฏิบัติ พร้อมรายชื่อแยก<b>ลิงก์ดาวน์โหลดทางการของเครื่องมือ/ซอฟต์แวร์ฟรีที่ใช้</b>(รวมเฉพาะหน้าดาวน์โหลดทางการ ช่องทางเข้า หรือ repo โอเพนซอร์ส ขอบเขตเวอร์ชันฟรีตามที่ทางการระบุ) กรอบเส้นทางจากข้อความต้นฉบับของคุณ ทรัพยากรประกอบจากสื่อคุณภาพทั่วโลก อัปเดตอัตโนมัติทุกวัน รายได้จากการสร้างรายได้ขึ้นอยู่กับแต่ละบุคคล ให้พิจารณาอย่างมีเหตุผลและประกอบธุรกิจอย่างถูกกฎหมาย',
notice_records:'คลิก「เปิดเว็บไซต์」บนการ์ดกิจกรรมจะสร้างบันทึกกำลังดำเนินการอัตโนมัติ หลังจากลงทะเบียนเสร็จคลิก「กรอกผลการลงทะเบียน」เพื่อบันทึกบัญชี API Key และลิงก์เอกสาร บันทึกทั้งหมดสามารถส่งออกสำรองได้',
stat_tokens:'ช่อง Token ฟรี',stat_ending:'จะหมดใน 7 วัน',stat_expired:'หมดอายุ (ทำเครื่องหมายอัตโนมัติ)',stat_done:'ลงทะเบียนแล้ว',
stat_resources:'ทรัพยากรฟรี',stat_forever:'ฟรีถาวร / ตลอดชีพ',stat_res_expired:'ทรัพยากรหมดอายุ',stat_updates:'การอัปเดตข้อมูล',
stat_gh:'โปรเจกต์ยอดนิยม',stat_gh_today:'อันดับวันนี้',stat_gh_week:'อันดับสัปดาห์',stat_stars:'Star รวม',
stat_skills:'Skill',stat_cats:'ด้านที่ครอบคลุม',stat_pick:'ทางการ / ยอดนิยม',stat_community:'เสียงตอบรับดี',
stat_tutorials:'สอน',stat_tu_zh:'สอนภาษาจีน',stat_tu_authority:'คัดเลือกโดยผู้มีอำนาจ',
stat_tracks:'เส้นทางสร้างรายได้',stat_groups:'กลุ่มหมวด',stat_tools:'ดาวน์โหลดเครื่องมือฟรี',stat_res:'ทรัพยากรและสอน',
search_offers:'ค้นหาแพลตฟอร์ม กิจกรรม แท็ก…',search_res:'ค้นหาแพลตฟอร์ม การตั้งค่า ส่วนขยายโดเมน…',search_gh:'ค้นหาโปรเจกต์ คำอธิบาย แท็ก…',
search_sk:'ค้นหา skill repo ฟีเจอร์ แท็ก…',search_tu:'ค้นหาสอน องค์กร แท็ก…',search_mo:'ค้นหาเส้นทาง วิธีสร้างรายได้ แท็ก…',
region_all:'ทุกภูมิภาค',region_domestic:'ในประเทศ',region_overseas:'ต่างประเทศ',region_dom_int:'ในประเทศ/นานาชาติ',region_overseas_dom:'ต่างประเทศ/ใช้ในจีนได้',
cadence_all:'ทุกความถี่',cadence_daily:'ทุกวัน',cadence_monthly:'รายเดือน',cadence_once:'ครั้งเดียว',cadence_forever:'ถาวร',cadence_usage:'ตามการใช้งาน',
status_all:'ทุกสถานะ',status_ending:'ใกล้หมดอายุ',status_active:'ปกติ',status_registered:'ลงทะเบียนแล้ว',status_unregistered:'ยังไม่ได้ลงทะเบียน',
res_status_available:'ใช้งานได้',res_status_expired:'หมดอายุ',
type_all:'ทุกประเภท',type_cloud:'คลาวด์เซิร์ฟเวอร์',type_host:'คลาวด์โฮสต์',type_serverless:'Serverless',type_hosting:'แพลตฟอร์มโฮสต์',type_domain:'โดเมน',
period_all:'ทุกช่วงเวลา',period_today:'อันดับวันนี้',period_week:'อันดับสัปดาห์',
lang_all:'ทุกภาษา',level_all:'ทุกระดับ',level_beginner:'เริ่มต้น',level_intermediate:'กลาง',level_advanced:'สูง',level_high:'ผู้เชี่ยวชาญ',
tu_lang_zh:'ภาษาจีน',tu_lang_en:'ภาษาอังกฤษ',format_all:'ทุกรูปแบบ',
tier_all:'ทุกระดับแนะนำ',tier_100:'★ คัดเลือกทางการ',tier_50:'แนะนำ',tier_20:'ใช้ประโยชน์',tier_10:'รอสังเกต',tu_tier_100:'★ ผู้มีอำนาจ',
sort_quota:'เรียงตามโควตา',sort_deadline:'เรียงตามวันหมด',sort_name:'เรียงตามชื่อ',sort_config:'เรียงตามการตั้งค่า',
sort_rank:'เรียงตามอันดับ',sort_stars:'เรียงตาม Star',sort_gain:'เรียงตามการเติบโต',sort_tier:'เรียงตามระดับ',sort_cat:'เรียงตามหมวด',
sort_tu_name:'เรียงตามชื่อสอน',sort_tu_org:'เรียงตามองค์กร',sort_mo_group:'เรียงตามกลุ่ม',sort_mo_name:'เรียงตามเส้นทาง',
all_fields:'ทุกด้าน',all_groups:'ทุกกลุ่ม',
meta_cycle:'รอบ',meta_cadence:'ความถี่',meta_region:'ภูมิภาค',meta_deadline:'วันหมด',meta_sync:'อัปเดต',meta_claim:'วิธีรับ',
meta_installs:'ติดตั้ง: ',meta_discovered:'เพิ่ม: ',meta_difficulty:'ระดับ: ',meta_format:'รูปแบบ: ',meta_tutorial_lang:'ภาษา: ',meta_duration:'ความยาว: ',
meta_mo_difficulty:'ระดับ: ',meta_mo_source:'แหล่งที่มา: ',mo_way:'วิธีสร้างรายได้: ',mo_logic:'ตรรกะหลัก: ',
mo_tools:'ดาวน์โหลดเครื่องมือ / ซอฟต์แวร์ฟรี (',mo_res:'ทรัพยากร · สอนภาคปฏิบัติ (',mo_tracks:' เส้นทาง',mo_open:'เปิด ↗',mo_download:'ดาวน์โหลด ↗',
mo_group_1:'สำหรับบุคคล / ฟรีแลนซ์ / ทีมเล็ก',mo_group_2:'สำหรับผู้ก่อตั้ง / ทีมเทคนิค / องค์กร',mo_group_3:'วิธีกำหนดราคาและคิดเงิน',mo_group_4:'หลีกเลี่ยงข้อผิดพลาดและมองยาว',
mo_group_name_1:'๑. การสร้างรายได้ฝั่ง C ด้วยสินทรัพย์เบา',mo_group_name_2:'๒. บริการหนักฝั่ง B และโซลูชัน',mo_group_name_3:'๓. รูปแบบการคิดเงินเชิงพาณิชย์หลัก',mo_group_name_4:'๔. คำแนะนำการฝ่าฟันอุปสรรคเชิงแกน',
unit_wan:'ล้าน',see_readme:'ดู README ของคลัง',manual_add:'เพิ่มเอง',see_page:'ดูรายละเอียดหน้ากิจกรรม',official_deadline:'ตามประกาศทางการ',source_custom:'กำหนดเอง',
chip_expired:'✕ หมดอายุ/ถึงกำหนด',chip_ending:'ใกล้ถึงกำหนด',chip_done:'✓ ลงทะเบียนแล้ว',gh_today:'วันนี้',gh_week:'สัปดาห์',
label_star:'★',label_forks:'⑂',label_gain:'↑',label_lang:'ภาษา: ',label_install_hint:'คลิกเพื่อคัดลอกคำสั่งติดตั้ง',
open_site:'เปิดเว็บไซต์ ↗',view_record:'ดูบันทึก',fill_record:'กรอกผลลงทะเบียน',ai_register:'AI ช่วยลงทะเบียน',del:'ลบ',
gh_open:'เปิด repo ↗',gh_ai:'AI อ่านโปรเจกต์',sk_open:'เปิด repo ↗',sk_install:'คัดลอกคำสั่งติดตั้ง',sk_ai:'AI ช่วยใช้งาน',
tu_open:'เปิดสอน ↗',tu_ai:'AI พาเรียน',
empty_offers:'ไม่มีรายการตรงตามเงื่อนไข ลองเปลี่ยนเงื่อนไขการกรอง',empty_res:'ไม่มีทรัพยากรตรงตามเงื่อนไข ลองเปลี่ยนเงื่อนไขการกรอง',
empty_gh:'ไม่มีรายการตรงตามเงื่อนไข ลองเปลี่ยนเงื่อนไขการกรอง',empty_sk:'ไม่มี Skill ตรงตามเงื่อนไข ลองเปลี่ยนเงื่อนไขการกรอง',
empty_tu:'ไม่มีสอนตรงตามเงื่อนไข ลองเปลี่ยนเงื่อนไขการกรอง',empty_mo:'ไม่มีเส้นทางตรงตามเงื่อนไข ลองเปลี่ยนเงื่อนไขการกรอง',
profile_title:'โปรไฟล์การลงทะเบียน',profile_sub:'กรอกครั้งเดียว —  bookmark กรอกอัตโนมัติและ AI ช่วยลงทะเบียนจะใช้ข้อมูลนี้ บันทึกในเครื่องเท่านั้น',
save_profile:'บันทึกโปรไฟล์',copy_profile:'คัดลอกโปรไฟล์ทั้งหมด',
bookmark_title:'Bookmark กรอกอัตโนมัติ',bookmark_sub:'ลากปุ่มด้านล่างไปที่แถบ bookmark ของเบราว์เซอร์ หลังจากนั้นบนหน้าลงทะเบียนใดๆ คลิกเพื่อกรอกอีเมล โทรศัพท์ ชื่อผู้ใช้และข้อมูลอื่นๆ ที่บันทึกไว้อัตโนมัติ (ไม่เขียนรหัสผ่าน — ให้กรอกด้วยตนเอง)',
bookmark_link:'✦ ลากฉันไปที่ Bookmark · กรอกอัตโนมัติ',copy_bookmarklet:'คัดลอกโค้ด bookmark',bookmark_compat:'รองรับ Chrome / Edge / QQ Browser',
hint_password:'รหัสผ่านไม่ถูกเขียนลง bookmark กรอกอัตโนมัติ ให้กรอกด้วยตนเองบนหน้าลงทะเบียน',
profile_name:'ชื่อ / คำเรียก',profile_name_ph:'สมชาย',profile_email:'อีเมลหลัก',profile_email_ph:'name@example.com',
profile_backupEmail:'อีเมลสำรอง',profile_backupEmail_ph:'backup@example.com',profile_phone:'เบอร์โทรศัพท์',profile_phone_ph:'13800000000',
profile_username:'ชื่อผู้ใช้',profile_username_ph:'myname',profile_github:'GitHub Username',profile_github_ph:'octocat',
profile_region:'ภูมิภาค',profile_region_ph:'จีน / สหรัฐฯ',profile_inviteCode:'โค้ดเชิญ / หมายเหตุ',profile_inviteCode_ph:'ไม่บังคับ ใช้ซ้ำได้หลายแพลตฟอร์ม',
records_title:'บันทึกการลงทะเบียน',table_platform:'แพลตฟอร์ม',table_status:'สถานะ',table_account:'บัญชี',table_apikey:'API Key',
table_baseurl:'Base URL',table_quota:'โควตาที่รับ',table_doc:'ลิงก์เอกสาร / หมายเหตุ',table_action:'ดำเนินการ',
no_records:'ยังไม่มีบันทึกการลงทะเบียน คลิก「เปิดเว็บไซต์」บนการ์ดกิจกรรมเพื่อสร้างหนึ่งรายการอัตโนมัติ',
st_pending:'รอลงทะเบียน',st_progress:'กำลังดำเนินการ',st_registered:'ลงทะเบียนแล้ว',st_failed:'ล้มเหลว',edit:'แก้ไข',doc_link:'ลิงก์เอกสาร ↗',custom_activity:'กิจกรรมกำหนดเอง',
log_title:'ประวัติการอัปเดตข้อมูล',log_sub:'ค้นหาอัตโนมัติทุกวันบนเว็บสำหรับกิจกรรม Token ฟรี ทรัพยากรเซิร์ฟเวอร์/โดเมนฟรี โปรเจกต์ GitHub ยอดนิยม Agent Skill สอน AI ทั่วโลกและทรัพยากรเส้นทางสร้างรายได้ AI รวมและอัปเดตตามหมวดหมู่ รายการหมดอายุทำเครื่องหมายและแทนที่อัตโนมัติ Skill คุณภาพต่ำจะถูกลบ ประวัติเก็บไว้ด้านล่าง โปรไฟล์การลงทะเบียนส่วนบุคคลไม่ได้รับผลกระทบจากการอัปเดต',log_source:'แหล่งที่มา: ',uncategorized:'ไม่มีหมวดหมู่',free_tool:'เครื่องมือฟรี',custom_repo:'กำหนดเอง',
modal_edit:'แก้ไข',modal_cancel:'ยกเลิก',modal_contact:'ติดต่อ',contact_wechat:'WeChat',contact_qq:'QQ',contact_close:'ปิด',qr_link_title:'คิวอาร์โค้ดของฉัน',qr_link_sub:'เพื่อน · สนับสนุน · กลุ่มฟรี · แตะเพื่อขยาย',qr_link_go:'ดู ›',qr_link_tip:'แตะเพื่อดูคิวอาร์โค้ด สแกนเพื่อเพิ่มเพื่อน',qr_modal_title:'คิวอาร์โค้ดของฉัน',qr_wx_title:'คิวอาร์โค้ดการ์ดส่วนตัว',qr_wx_sub:'สแกนเพื่อเพิ่มเพื่อน',qr_pr_title:'คิวอาร์โค้ดให้รางวัล',qr_pr_sub:'สแกนเพื่อสนับสนุน',qr_qq_title:'กลุ่ม QQ ทรัพยากรฟรี',qr_qq_sub:'กลุ่ม QQ ทรัพยากรฟรี Shenji-SHENJI: 532897887',qr_tip:'บันทึกภาพคิวอาร์โค้ดแล้วสแกนด้วย WeChat เพื่อเพิ่มเพื่อน สนับสนุน หรือเข้าร่วมกลุ่ม QQ ทรัพยากรฟรี',
record_title:'บันทึกการลงทะเบียน',rec_status:'สถานะ',rec_account:'บัญชี',rec_account_ph:'อีเมล / โทรศัพท์',rec_apikey:'API Key',rec_apikey_ph:'วางหลังสร้าง',
rec_baseurl:'Base URL',rec_baseurl_ph:'https://api.xxx.com/v1',rec_quota:'โควตาที่รับ',rec_quota_ph:'เช่น 100 ล้าน token/วัน',
rec_date:'วันที่ลงทะเบียน',rec_doc:'ลิงก์เอกสาร / พาทในเครื่อง',rec_doc_ph:'ลิงก์หรือพาทของภาพ เอกสารหรือหลักฐาน',rec_notes:'หมายเหตุ',rec_notes_ph:'ปัญหา รหัส OTP โค้ดเชิญ ฯลฯ',save_record:'บันทึกบันทึก',
tutorial_modal_title:'เพิ่มสอนกำหนดเอง',t_title:'ชื่อสอน *',t_title_ph:'เช่น คอร์สแนะนำ XXX ทางการ',t_cat:'ด้าน',t_org:'องค์กร / ผู้แต่ง',t_org_ph:'เช่น Hugging Face',
t_level:'ระดับ',t_level_1:'เริ่มต้น',t_level_2:'เริ่มต้น→กลาง',t_level_3:'กลาง',t_level_4:'สูง',
t_format:'รูปแบบ',t_format_doc:'คอร์สเอกสาร',t_format_video:'คอร์สวิดีโอ',t_format_doc2:'เอกสารทางการ',t_format_oss:'สอนโอเพนซอร์ส',t_format_article:'บทความภาคปฏิบัติ',t_format_book:'หนังสือออนไลน์',t_format_course:'คอร์สมหาวิทยาลัย',
t_lang:'ภาษา',t_duration:'ความยาว / เวลา',t_duration_ph:'เช่น ประมาณ 6 ชั่วโมง',t_url:'ลิงก์สอน *',t_url_ph:'https://',t_desc:'สรุปหนึ่งบรรทัด *',t_desc_ph:'สอนนี้ครอบคลุมอะไร',
t_tags:'แท็ก (คั่นด้วยเครื่องหมายจุลภาค)',t_tags_ph:'prompts, ภาคปฏิบัติ',t_tier:'ระดับแนะนำ',t_notes:'หมายเหตุ',add_tutorial:'เพิ่มสอน',
skill_modal_title:'เพิ่ม Skill กำหนดเอง',s_name:'ชื่อ Skill *',s_name_ph:'เช่น my-skill',s_cat:'ด้าน',s_cat_other:'อื่นๆ',s_desc:'คำอธิบาย *',s_desc_ph:'บรรทัดเดียวว่า Skill นี้ทำอะไร',
s_repo:'repo ต้นทาง',s_repo_ph:'owner/repo',s_install:'คำสั่งติดตั้ง',s_install_ph:'npx skills add owner/repo',s_url:'ลิงก์ repo / เอกสาร *',s_url_ph:'https://',
s_tags:'แท็ก (คั่นด้วยเครื่องหมายจุลภาค)',s_tags_ph:'ประสิทธิภาพ, devtools',s_tier:'ระดับแนะนำ',s_notes:'หมายเหตุ',add_skill:'เพิ่ม Skill',
custom_modal_res:'เพิ่มทรัพยากรกำหนดเอง',custom_modal_act:'เพิ่มกิจกรรมกำหนดเอง',c_provider:'ชื่อแพลตฟอร์ม *',c_provider_ph:'เช่น XX Cloud',c_title:'ชื่อกิจกรรม *',
c_title_res_ph:'เช่น เซิร์ฟเวอร์ 1-core 1G ฟรีถาวร',c_title_act_ph:'เช่น ผู้ใช้ใหม่รับ 10 ล้าน token',c_type:'ประเภททรัพยากร',c_type_cloud:'คลาวด์เซิร์ฟเวอร์',c_type_host:'คลาวด์โฮสต์',c_type_serverless:'Serverless',c_type_hosting:'แพลตฟอร์มโฮสต์',c_type_domain:'โดเมน',
c_quota_res:'การตั้งค่า / โควตาฟรี',c_quota_act:'โควตาฟรี',c_quota_ph:'คำอธิบายโควตา',c_cadence:'รอบ',c_cadence_1:'ถาวร',c_cadence_12:'12 เดือน',c_cadence_6:'6 เดือน',c_cadence_3:'1-3 เดือน',c_cadence_once:'ครั้งเดียว',c_cadence_daily:'ทุกวัน',c_cadence_monthly:'รายเดือน',c_cadence_usage:'ตามการใช้งาน',
c_url:'ลิงก์ลงทะเบียน / กิจกรรม *',c_url_ph:'https://',c_deadline:'วันหมด',c_method:'วิธีรับ',c_method_ph:'เช่น ลงทะเบียนด้วยอีเมล',c_notes:'หมายเหตุ',add_resource:'เพิ่มทรัพยากร',add_activity:'เพิ่มกิจกรรม',
login_title:'เข้าสู่ระบบ · ซิงค์คลาวด์',login_app:'SHENJI Resource Workbench',login_sub:'หลังเข้าสู่ระบบ โปรไฟล์ บันทึกและเนื้อหากำหนดเองจะซิงค์ไปยังคลาวด์อัตโนมัติ — สอดคล้องกันทุกอุปกรณ์',reg_title:"สมัคร / เข้าสู่ระบบ · ซิงค์คลาวด์",tab_email:"อีเมล",tab_wechat:"WeChat",tab_phone:"เบอร์โทร",login_email_ph:"ที่อยู่อีเมล (รองรับ QQ Mail)",email_login:"สมัคร / เข้าสู่ระบบ",login_email_tip:"ไม่ต้องใช้มือถือ ครั้งแรกใช้ Verification อีเมลสมัครอัตโนมัติ สามารถตั้งรหัสผ่านได้ด้วย (หลังจากนั้นใช้บัญชีและรหัสผ่านเข้าสู่ระบบ) หลังจากนั้นรับรหัสทางอีเมลเดิมเพื่อเข้าสู่ระบบ ระบบจำกัดความถี่และการพยายามเพื่อป้องกันการสมัครจำนวนมาก",login_email_pass_ph:"รหัสผ่าน (ตั้งตอนสมัคร ไม่บังคับ)",login_wechat_tip:"เปิดใน WeChat เพื่ออนุญาตแบบแตะครั้งเดียว บนคอมพิวเตอร์จะแสตง QR code ให้สแกน",login_phone_tip:"การเข้าสู่ระบบด้วยเบอร์โทรเป็นตัวเลือก แนะนำใช้อีเมลหรือ WeChat จะสะดวกกว่า",login_err_email:"กรุณากรอกที่อยู่อีเมลที่ถูกต้อง",login_locked:"พยายามมากเกินไป กรุณารอ {n} นาที",login_throttle:"ถี่เกินไป กรุณารอ {n} วินาที",login_no_cloud:"บริการคลาวด์ยังไม่พร้อม กรุณาลองใหม่",nav_center:"ศูนย์ส่วนตัว",pf_nickname:"ชื่อเล่น",pf_nickname_ph:"ชื่อเล่นของคุณ",pf_group_identity:"ข้อมูลพื้นฐาน",pf_group_contact:"ช่องทางติดต่อ",pf_group_accounts:"บัญชีแพลตฟอร์ม",pf_group_region:"พื้นที่",pf_avatar:"URL รูปโปรไฟล์",pf_avatar_ph:"https://example.com/avatar.png (ไม่บังคับ)",pf_bio:"ประวัติย่อ",pf_bio_ph:"แนะนำตัวสั้นๆ (ไม่บังคับ)",acct_guest_title:"ยังไม่ได้เข้าสู่ระบบ",acct_guest_sub:"เข้าสู่ระบบเพื่อดูข้อมูลบัญชี วิธีเข้าสู่ระบบ และสถานะซิงค์คลาวด์ที่นี่",acct_btn_login:"สมัคร / เข้าสู่ระบบ",acct_unnamed:"ยังไม่ตั้งชื่อเล่น",acct_signed_in:"เข้าสู่ระบบแล้ว",acct_provider:"วิธีเข้าสู่ระบบ",acct_uid:"รหัสบัญชี",acct_cloud_on:"ซิงค์คลาวด์เปิดอยู่",acct_cloud_off:"ซิงค์คลาวด์ปิดอยู่",avatar_edit:"แตะเพื่ออัปโหลด",avatar_err_type:"กรุณาเลือกไฟล์รูปภาพ",avatar_err_size:"รูปภาพต้องไม่เกิน {n}MB",avatar_ok:"อัปเดตรูปโปรไฟล์แล้ว",id_allocating:"กำลังจัดสรร…",fancy_pool_title:"พูลรหัสพิเศษ",fancy_pool_desc:"หมายเลขเหล่านี้ไม่จัดสรรอัตโนมัติ สงวนไว้สำหรับระบบรหัสพิเศษในอนาคต: หมายเลขสั้น (1-5 หลัก) และหมายเลขที่มีรูปแบบ (เลขซ้ำๆ ลำดับ ABAB ฯลฯ)",fancy_pool_intro:"พูลรหัสพิเศษรวมหมายเลขที่ไม่จัดสรรอัตโนมัติ บัญชีของคุณจะได้หมายเลขธรรมดาเริ่มจาก 100000 ตามลำดับ และข้ามหมายเลขที่มีรูปแบบโดยอัตโนมัติ",fancy_pool_note:"ในอนาคตอาจเปิดระบบรหัสพิเศษเพื่อเลือก แลกรับ หรือสิทธิสมาชิก ปัจจุบันแสดงผลเท่านั้น ยังซื้อไม่ได้",region_prov_ph:"เลือกจังหวัด",region_city_ph:"เลือกเมือง",region_dist_ph:"เลือกเขต/อำเภอ",
login_phone:'เบอร์โทรศัพท์',send_code:'รับรหัส',login_code:'รหัส SMS',phone_login:'เข้าสู่ระบบ',login_err_phone:'กรุณากรอกเบอร์โทรศัพท์ 11 หลักที่ถูกต้อง',login_err_code:'กรุณากรอกรหัส',login_err_otp:'กรุณารับรหัสก่อน',toast_auth_cb:'คำขออนุญาตขาดวิธีการลงชื่อเข้าใช้ที่ถูกต้อง',tab_pwd:'บัญชีและรหัสผ่าน',login_pwd_email_ph:'ที่อยู่อีเมล',login_pwd_pass_ph:'รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)',login_pwd_nick_ph:'ชื่อเล่น (ต้องกรอกตอนสมัคร)',login_pwd_submit:'สมัคร / เข้าสู่ระบบ',login_pwd_tip:'ระบบบัญชีบนเครื่อง: บัญชีและรหัสผ่านเก็บไว้ในเบราว์เซอร์นี้เท่านั้น (localStorage) ไม่ส่งขึ้นคลาวด์และไม่ต้องใช้รหัสยืนยัน รหัสผ่านถูกแปลงแบบ Base64 (ไม่เข้ารหัส) ตอนสมัครต้องกรอกชื่อเล่น ระบบตรวจสอบอีเมลซ้ำแล้วเข้าสู่ระบบอัตโนมัติ',login_pwd_err_email:'กรุณากรอกที่อยู่อีเมลที่ถูกต้อง',login_pwd_err_pass:'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร',login_pwd_err_wrong:'อีเมลหรือรหัสผ่านไม่ถูกต้อง',login_pwd_err_nick:'กรุณากรอกชื่อเล่น (ต้องกรอกตอนสมัคร)',login_pwd_ok_login:'เข้าสู่ระบบสำเร็จ (บัญชีบนเครื่อง)',login_pwd_ok_register:'สมัครสำเร็จ ยินดีต้อนรับ (บัญชีบนเครื่อง)',
title_xiaodou:'SHENJI·พูลโค้ดถั่ว',sub_xiaodou:'รวมโค้ดเชิญชุมชน · รีเฟรชอัตโนมัติ · คัดลอกคลิกเดียว · บันทึกในเครื่อง',
xd_notice:'<b>เกี่ยวกับพูลโค้ดถั่ว：</b>ข้อมูลถูกรวมจากโค้ดเชิญที่แชร์สาธารณะ (X / Weibo / Zhihu / LINUX DO) ซิงก์ทุก 5 วินาที ไม่ใช่หน้าเว็บทางการ คำว่า "อาจใช้ได้" หมายถึงยังมีคนรายงานว่าใช้ไม่ได้ไม่เท่านั้น โค้ดละหนึ่งครั้ง ใครก่อนได้ก่อน การทำเครื่องหมาย "ลองแล้ว" เก็บในเบราว์เซอร์นี้เท่านั้น ไม่นำออก',
xd_badge:'รวบรวมจากชุมชน · ไม่ทางการ',xd_slogan:'ด้วยตาแห่งเทพ มองเห็นกลไกของสรรพสิ่ง',xd_hero_desc:'รวมโค้ดเชิญที่แชร์สาธารณะ รีเฟรชอัตโนมัติ คัดลอกคลิกเดียว และบันทึกโค้ดที่ลองแล้วในเครื่อง',
xd_refresh_now:'รีเฟรชทันที',xd_open_source:'เปิดเว็บต้นฉบับ',xd_live:'ซิงก์สด',xd_loading:'กำลังโหลด…',xd_synced:'ซิงก์แล้ว: ',xd_fetch_fail:'โหลดไม่สำเร็จ ลองใหม่ภายหลัง',
xd_stat_total:'โค้ดทั้งหมด',xd_stat_avail:'อาจใช้ได้',xd_stat_used:'ใช้แล้ว/น่าสงสัย',xd_stat_tried:'ลองแล้วในเครื่อง',
xd_search_ph:'ค้นหาโค้ด ผู้ใช้…',xd_status_all:'ทุกสถานะ',xd_status_avail:'อาจใช้ได้',xd_status_used:'ใช้แล้ว/น่าสงสัย',xd_status_tried:'ลองแล้วในเครื่อง',xd_status_confirmed:'ยืนยันใช้แล้ว',
xd_sort_new:'โพสต์ล่าสุด',xd_sort_expiry:'ตามวันหมดอายุ',xd_sort_replies:'ตามจำนวนตอบกลับ',
xd_copy:'คัดลอกโค้ด',xd_mark_tried:'ลองแล้ว',xd_undo_tried:'ยกเลิก',xd_tried:'ทำเครื่องหมายลองแล้ว',xd_untried:'ยกเลิกเครื่องหมายแล้ว',xd_refreshed:'รีเฟรชพูลโค้ดแล้ว',
xd_expiry:'ใช้ได้ถึง',xd_replies:' ตอบกลับ',xd_min_ago:' นาทีก่อน',xd_hour_ago:' ชม.ก่อน',xd_day_ago:' วันก่อน',xd_empty:'ไม่มีโค้ดตามเงื่อนไข ลองเปลี่ยนตัวกรอง',
title_patrol:'ศูนย์ตรวจสอบ',sub_patrol:'ซิงก์ · ลิงก์ · ข้อมูล สามการตรวจสอบในที่เดียว',
patrol_notice:'<b>เกี่ยวกับศูนย์ตรวจสอบ:</b>แพลตฟอร์มนี้เป็นหน้าเว็บแบบคงที่ในเครื่อง การ push git และการค้นหาทั้งเว็บทำงานโดยงานตั้งเวลาของ WorkBuddy ในเบื้องหลัง เบราว์เซอร์ไม่สามารถเรียกใช้โดยตรงได้ สถานะด้านล่างมาจากไฟล์ข้อมูลและบันทึกในเครื่อง ปุ่ม「สร้างคำสั่ง」จะก็อปปี้คำสั่งที่พร้อมใช้ วางลงใน WorkBuddy เพื่อรันการตรวจสอบทันที การตรวจสอบลิงก์ทำงานจริงในเบราว์เซอร์ และผลลัพธ์เก็บในเครื่องเท่านั้น',
patrol_stat_total:'รายการทั้งหมด',patrol_stat_offers:'โควต้าฟรี',patrol_stat_resources:'เซิร์ฟเวอร์ / โดเมน',patrol_stat_bad:'ลิงก์ผิดปกติ',
patrol_sync_title:'① การตรวจสอบการซิงก์ตามเวลา',patrol_sync_sub:'ตรวจสอบการเปลี่ยนแปลงในเครื่องและ commit/push ไป GitHub อัตโนมัติ ทำงานเบื้องหลังทุกชั่วโมงที่ :00/:15/:30/:45',
patrol_sync_repo:'ที่เก็บ',patrol_sync_branch:'สาขา',patrol_sync_freq:'ความถี่',patrol_sync_freq_val:'ทุกชั่วโมง :00/:15/:30/:45',patrol_sync_last:'ซิงก์ล่าสุด',
patrol_btn_sync:'สร้างคำสั่งตรวจสอบการซิงก์',patrol_btn_history:'ประวัติการรันในเครื่อง',
patrol_link_title:'② การตรวจสอบความพร้อมลิงก์',patrol_link_sub:'ทดสอบเว็บไซต์แต่ละแพลตฟอร์มจริงจากเบราว์เซอร์ (ขึ้นกับนโยบาย CORS ของเว็บไซต์ปลายทาง ใช้เพื่ออ้างอิงเท่านั้น) ผลลัพธ์เก็บในเครื่องเท่านั้น',
patrol_btn_link_run:'เริ่มตรวจสอบลิงก์',patrol_btn_stop:'หยุด',patrol_scope_offers:'โควต้าฟรี',patrol_scope_resources:'เซิร์ฟเวอร์ / โดเมน',patrol_scope_all:'ทั้งหมด',
patrol_link_empty:'ยังไม่ได้ตรวจสอบ คลิก「เริ่มตรวจสอบลิงก์」เพื่อรัน ผลลัพธ์จะบันทึกในเครื่อง',patrol_link_checked:'ตรวจสอบเมื่อ',
patrol_state_ok:'เข้าถึงได้',patrol_state_bad:'เข้าถึงไม่ได้',patrol_state_wait:'กำลังตรวจสอบ',
patrol_badge_auto:'อัตโนมัติ (เบื้องหลัง)',patrol_badge_ok:'ปกติทั้งหมด',patrol_badge_issue:'ผิดปกติ {n} รายการ',patrol_badge_none:'ยังไม่ได้ตรวจสอบ',
patrol_no_targets:'ไม่มีลิงก์ในหมวดนี้',patrol_stopped:'หยุดแล้ว',patrol_link_done:'ตรวจสอบเสร็จ: ทั้งหมด {n} รายการ ผิดปกติ {b} รายการ',patrol_no_records:'ยังไม่มีประวัติการรันในเครื่อง',
patrol_update_title:'③ การตรวจสอบอัปเดตข้อมูลรายวัน',patrol_update_sub:'ค้นหาโควต้าฟรี ทรัพยากร และข่าวใหม่ทั้งเว็บ รวมข้อมูลและลบรายการหมดอายุ ทำงานเบื้องหลังทุกวันเวลา 09:00',
patrol_update_next:'กำหนดการ',patrol_update_last:'อัปเดตล่าสุด',patrol_update_daily:'ทุกวัน 09:00',patrol_update_none:'ยังไม่มีบันทึกการอัปเดต',
patrol_btn_update:'สร้างคำสั่งตรวจสอบการอัปเดต',patrol_btn_goto_log:'ดูบันทึกทั้งหมด',
login_or:'หรือใช้วิธีอื่น',wechat_login:'เข้าสู่ระบบด้วย WeChat ครั้งเดียว',login_tip:'สามารถใช้เวิร์กเบนช์โดยไม่ต้องเข้าสู่ระบบ — ข้อมูลอยู่ในเบราว์เซอร์ของเครื่อง หลังเข้าสู่ระบบ ข้อมูลจะซิงค์ไปยังคลาวด์และตามคุณไปทุกอุปกรณ์',login_user:'ผู้ใช้ที่เข้าสู่ระบบแล้ว',
deadline_expired:'✕ หมดกำหนด',deadline_today:'หมดวันนี้',deadline_tomorrow:'หมดพรุ่งนี้',deadline_left:'( เหลือ ',deadline_days:' วัน)',deadline_long:'ใช้ได้ระยะยาว',
toast_record_created:'สร้างบันทึกกำลังดำเนินการแล้ว — กลับมากรอกผลหลังลงทะเบียน',toast_gh_ai:'คำสั่งสรุปโปรเจกต์คัดลอกแล้ว วางลงการสนทนา WorkBuddy',
toast_sk_install:'คำสั่งติดตั้งคัดลอกแล้ว — อ่าน SKILL.md ก่อนรัน',toast_sk_ai:'คำสั่งประเมิน Skill คัดลอกแล้ว วางลงการสนทนา WorkBuddy',
toast_tu_ai:'คำสั่งเรียนรู้คัดลอกแล้ว วางลงการสนทนา WorkBuddy',toast_deleted:'ลบแล้ว',toast_record_saved:'บันทึกบันทึกในเครื่องแล้ว',toast_login_required:"กรุณาเข้าสู่ระบบก่อนเพื่อจัดการโปรเจกต์ที่กำหนดเอง",
toast_ai:'คำสั่งช่วยเหลือคัดลอกแล้ว วางลงการสนทนา WorkBuddy',toast_profile_saved:'บันทึกโปรไฟล์ในเครื่องแล้ว bookmark อัปเดตแล้ว',
toast_copied:'คัดลอกไปยังคลิปบอร์ดแล้ว',toast_copy_fail:'คัดลอกล้มเหลว กรุณาเลือกด้วยตนเอง',toast_bookmarklet:'ลากปุ่มนี้ไปที่แถบ bookmark ของเบราว์เซอร์ก่อน',
toast_contact:'หลังจากคัดลอก วางลง WeChat / QQ เพื่อเพิ่มเพื่อน สามารถถ่ายภาพหน้าจอเพื่อบันทึกได้',toast_tutorial_added:'เพิ่มสอนแล้ว',toast_skill_added:'เพิ่ม Skill แล้ว',toast_custom_added:'เพิ่มแล้ว',
toast_export:'ดาวน์โหลดสำรองแล้ว',toast_import_ok:'นำเข้าสำรองสำเร็จ',toast_import_fail:'รูปแบบไฟล์ไม่ถูกต้อง',toast_login_ok:'เข้าสู่ระบบสำเร็จ ซิงค์ข้อมูลคลาวด์แล้ว',
toast_logout:'ออกจากระบบแล้ว',toast_code_sent:'ส่งรหัสยืนยันแล้ว',toast_tutorial_fields:'กรุณากรอกชื่อ สรุปและลิงก์',toast_skill_fields:'กรุณากรอกชื่อ คำอธิบายและลิงก์',toast_custom_fields:'กรุณากรอกชื่อแพลตฟอร์ม หัวข้อและลิงก์',
confirm_del_skill:'ลบ Skill กำหนดเองนี้?',confirm_del_tutorial:'ลบสอนกำหนดเองนี้?',confirm_del_record:'ลบบันทึกนี้?',confirm_del_custom:'ลบรายการนี้?',
boot_skip:'ข้าม SKIP ›',boot_enter:'เข้าสู่ SHENJI →',boot_brand:'SHENJI',boot_slogan:'ดวงตาแห่งทวยเทพ หยั่งรู้ทุกสรรพสิ่ง',boot_init:'กำลังเริ่มต้นแกน SHENJI',lang_title:'ภาษาหน้าจอ',
nav_news:'ข่าว AI',nav_projects:'โครงการ',title_news:'ข่าว AI',sub_news:'ค้นหาข่าว AI ประจำวันทั่วทั้งเว็บ ลบรายการซ้ำอัตโนมัติ',title_projects:'โครงการ',sub_projects:'โครงการ AI ที่เปิดใช้งาน คลิกเดียวถึง',notice_news:'ข่าว AI: ทุกวันค้นหาข่าวและความเคลื่อนไหว AI ประจำวันทั่วทั้งเว็บ ลบรายการซ้ำแล้วเพิ่มในส่วนนี้ เรียงตามเวลาจากใหม่ไปเก่า ข่าว AI ใหม่จะปรากฏที่นี่โดยอัตโนมัติ',notice_projects:'โครงการ: รวบรวมผลงานโครงการ AI ที่เปิดใช้งาน คลิกเดียวเปิดได้ คลิก "เพิ่มโครงการ" เพื่อเพิ่มโครงการใหม่ได้ทุกเมื่อ โครงการที่เพิ่มจะซิงค์ไปยังคลาวด์อัตโนมัติ',stat_news:'ข่าวทั้งหมด',stat_news_today:'เพิ่มวันนี้',stat_news_sources:'แหล่งที่มา',stat_projects:'โครงการทั้งหมด',stat_projects_custom:'โครงการกำหนดเอง',search_news:'ค้นหาหัวข้อข่าว สรุป…',search_projects:'ค้นหาชื่อโครงการ แท็ก…',news_range_all:'ทุกช่วงเวลา',news_range_today:'วันนี้',news_range_7d:'7 วันที่ผ่านมา',news_source:'แหล่งที่มา',news_view:'ดูต้นฉบับ',news_empty:'ยังไม่มีข่าว รายการใหม่จะปรากฏอัตโนมัติหลังอัปเดตทุกวัน',projects_empty:'ยังไม่มีโครงการ คลิก "เพิ่มโครงการ" เพื่อเริ่ม',btn_add_project:'เพิ่มโครงการ',project_modal_title:'เพิ่มโครงการ',p_name:'ชื่อโครงการ',p_name_ph:'กรอกชื่อโครงการ',p_desc:'คำอธิบาย',p_desc_ph:'อธิบายโครงการสั้นๆ',p_url:'ลิงก์โครงการ',p_url_ph:'กรอกลิงก์โครงการ',p_tags:'แท็ก (คั่นด้วยจุลภาค)',p_tags_ph:'คั่นแท็กหลายรายการด้วยจุลภาค',project_open:'เปิดโครงการ',custom_tag:'กำหนดเอง',toast_project_fields:'กรุณากรอกชื่อ คำอธิบาย และลิงก์โครงการ',toast_project_added:'เพิ่มโครงการแล้ว',src_orig:'ต้นฉบับ',src_web:'เสริมจากเว็บ',src_webupd:'อัปเดตจากเว็บ',src_user:'จากผู้ใช้',type_cloud:'เซิร์ฟเวอร์คลาวด์',type_vm:'คลาวด์ VM',type_serverless:'Serverless',type_hosting:'แพลตฟอร์มโฮสติ้ง',type_domain:'โดเมน',type_vhost:'โฮสต์เสมือน',type_db:'ฐานข้อมูล',cd_daily:'รายวัน',cd_monthly:'รายเดือน',cd_once:'ครั้งเดียว',cd_perm:'ถาวร',cd_usage:'ตามการใช้งาน',cd_weekly:'รายสัปดาห์',cd_year:'รายปี',cd_12m:'12 เดือน',cd_6m:'6 เดือน',cd_12mperm:'12 เดือน + ถาวร',cd_permonce:'ถาวร + ครั้งเดียว',cd_45d:'ต่ออายุทุก 45 วัน',cd_renewyear:'ต่ออายุรายปี',cd_13m:'1-3 เดือน',reg_domestic:'ในประเทศ',reg_overseas:'ต่างประเทศ',reg_domintl:'ในประเทศ / นานาชาติ',reg_ovdom:'ต่างประเทศ / ใช้ได้ในประเทศ',lv_beginner:'ระดับเริ่มต้น',lv_intermediate:'ระดับกลาง',lv_advanced:'ระดับสูง',lv_high:'ระดับสูงขั้น',lv_b2i:'เริ่มต้น → กลาง',lv_b2a:'เริ่มต้น → สูง',lg_zh:'ภาษาจีน',lg_en:'ภาษาอังกฤษ',tk_download:'ดาวน์โหลดและติดตั้ง',tk_web:'ทางเข้าเว็บ',tk_selfhost:'โอเพนซอร์สติดตั้งเอง',nav_airdrop:'ดรอปฟรี',title_airdrop:'โครงการดรอปฟรี',sub_airdrop:'ร่วมได้ไม่ต้องลงทุน · กฎชัดเจน · มีคู่มือรับดรอปและคำเตือนด้านความปลอดภัย',notice_airdrop:'<b>โครงการดรอปฟรี：</b>รวบรวมเฉพาะโครงการที่เข้าร่วมได้โดยไม่ต้องลงทุน กฎชัดเจนตรวจสอบได้ พร้อมคู่มือการรับดรอปและคำเตือนด้านความปลอดภัย ทุกคืน 00:00 จะค้นหาดรอปใหม่ทั่วเว็บ ลบรายการซ้ำก่อนเพิ่ม และซิงค์ก็ต่อเมื่อผ่านการตรวจสอบอัตโนมัติ <b>การเพิ่มโครงการจำกัดเฉพาะผู้ดูแล</b> (แตะชื่อแบรนด์ที่มุมซ้ายบน 5 ครั้งเพื่อเปิดโหมดผู้ดูแล) ผู้เข้าชมทั่วไปดูได้เฉพาะการเรียกดู ดรอปมีความเสี่ยง โปรดอ่านกฎอย่างเป็นทางการก่อนร่วม และระวังหน้าปลอม',stat_airdrop:'ดรอปที่รวบรวม',stat_airdrop_claim:'กำลังรับดรอป',stat_airdrop_custom:'โครงการกำหนดเอง',search_airdrop:'ค้นหาชื่อโครงการ เชน แท็ก…',airdrop_empty:'ยังไม่มีโครงการดรอป รายการใหม่จะปรากฏอัตโนมัติหลังอัปเดตทุกวัน',btn_add_airdrop:'＋ เพิ่มโครงการดรอป',airdrop_modal_title:'เพิ่มโครงการดรอป',a_name:'ชื่อโครงการ *',a_name_ph:'เช่น AS Aster ระยะ 6',a_desc:'คำอธิบาย *',a_desc_ph:'บอกว่าโครงการทำอะไรและทำไมจึงร่วมฟรีได้',a_url:'ลิงก์ทางการ / หน้ารับ *',a_url_ph:'กรอกลิงก์อย่างเป็นทางการ',a_chain:'เชน / เครือข่าย',a_chain_ph:'เช่น BSDC / ETH / SOL',a_reward:'รางวัล',a_reward_ph:'เช่น 64,000,000 ASTER',a_claim:'วิธีรับ',a_claim_ph:'เช่น เชื่อมต่อกระเป๋าแล้วรับ',a_deadline:'หมดเขตรับ',a_steps_t:'คู่มือการรับ',a_safety_t:'คำเตือนด้านความปลอดภัย',a_tags:'แท็ก (คั่นด้วยจุลภาค)',a_tags_ph:'ดรอป, ฟรี, ดำเนินการ',toast_airdrop_fields:'กรุณากรอกชื่อ คำอธิบาย และลิงก์โครงการ',toast_airdrop_added:'เพิ่มโครงการดรอปแล้ว',confirm_del_airdrop:'ลบโครงการดรอปที่กำหนดเองนี้หรือไม่',toast_admin_only:'ดำเนินการได้เฉพาะผู้ดูแล โปรดเปิดโหมดผู้ดูแลก่อน',
skcat_agent:'พัฒนา Agent / เวิร์กโฟลว์',skcat_cloud:'คลาวด์บริการ / ดำเนินงาน',skcat_fe:'ออกแบบส่วนหน้า',skcat_fe_ds:'ออกแบบส่วนหน้า / ระบบออกแบบ',skcat_be:'พัฒนาส่วนหลัง / Rust',skcat_mm:'สร้างสรรค์มัลติมีเดีย',skcat_sec:'ตรวจสอบความปลอดภัย',skcat_dev:'วิศวกรรมพัฒนา',skcat_opt:'ปรับแต่งสกิล / Agent',skcat_eff_cloud:'ประสิทธิภาพ / คลาวด์ไดรฟ์',skcat_eff_collab:'ประสิทธิภาพ / ความร่วมมือ',skcat_mem:'ประสิทธิภาพและความจำ',skcat_data:'วิจัยข้อมูล',skcat_office:'เอกสารและสำนักงาน',skcat_browser:'ทำงานอัตโนมัติบนเบราว์เซอร์',skcat_game:'พัฒนาเกม / เอฟเฟกต์',skcat_mkt:'การตลาดและการเติบโต',skcat_video_agent:'ผลิตวิดีโอ / Agent',skcat_video_cam:'ผลิตวิดีโอ / การควบคุมกล้อง',skcat_res:'สารบัญทรัพยากร',tucat_aigc:'AIGC ความคิดสร้างสรรค์และการออกแบบภาพ',tucat_biz:'กลยุทธ์ธุรกิจ AI และผลิตภัณฑ์',tucat_gov:'ความปลอดภัย AI การกำกับดูแลและจริยธรรม',tucat_wf:'เวิร์กโฟลว์ AI และระบบอัตโนมัติ',tucat_agent:'พัฒนา Agent',tucat_agent_gc:'พัฒนา Agent / Google Cloud',tucat_agent_mcp:'พัฒนา Agent และ MCP',tucat_agent_pat:'พัฒนา Agent และรูปแบบการออกแบบ',tucat_emb:'AI รู้กายและ AI ฮาร์ดแวร์',tucat_llm:'การประยุกต์และพัฒนาโมเดลขนาดใหญ่',tucat_ml:'พื้นฐานการเรียนรู้ของเครื่อง',tucat_gpu:'การเรียนรู้เชิงลึก / การประมวลผล GPU',
fmt_nb_mini:'ไมโครคอร์ส Notebook',fmt_nb:'คอร์ส Notebook',fmt_yt:'วิดีโอ YouTube',fmt_col:'คอลัมน์',fmt_col_pod:'คอลัมน์ / พอดแคสต์',fmt_zhrepo:'คอร์สภาษาจีน + คลังโค้ด',fmt_gpulab:'คลาวด์ GPU Lab',fmt_lab:'ห้องแล็บเชิงโต้ตอบ',fmt_recipe:'สูตรโค้ด',fmt_spec:'คอร์สพิเศษออนไลน์',fmt_book:'หนังสือออนไลน์',fmt_manual:'คู่มือออนไลน์',fmt_course:'คอร์สออนไลน์',fmt_courselab:'คอร์สออนไลน์ + Lab',fmt_sec:'คู่มือความปลอดภัย',fmt_doc:'เอกสารทางการ',fmt_fw:'เฟรมเวิร์กทางการ',fmt_guide:'คู่มือปฏิบัติ',fmt_article:'บทความปฏิบัติ',fmt_oszh:'คอร์สภาษาจีนโอเพนซอร์ส',fmt_os:'สอนโอเพนซอร์ส',fmt_oslib:'คลังสอนโอเพนซอร์ส',fmt_osdoc:'เอกสารโอเพนซอร์ส',fmt_oscourse:'คอร์สโอเพนซอร์ส',fmt_osproj:'โครงการโอเพนซอร์ส',fmt_doct:'สอนจากเอกสาร',fmt_docc:'คอร์สจากเอกสาร',fmt_law:'คำอธิบายกฎหมาย',fmt_series:'ซีรีส์วิดีโอ',fmt_video:'คอร์สวิดีโอ',fmt_res:'คู่มือทรัพยากร',fmt_uni:'คอร์สมหาวิทยาลัย',mg_c_light:'1. สร้างรายได้ฝั่ง C แบบเบา',mg_b_service:'2. บริการหนักและโซลูชันฝั่ง B',mg_b_content:'2. สร้างรายได้จากเนื้อหาและทราฟฟิก',mg_model:'3. รูปแบบการสร้างรายได้หลัก',mg_b_svc2:'3. สร้างรายได้จากบริการฝั่ง B',mg_brand:'4. สร้างรายได้จากแบรนด์ส่วนตัว',mg_advice:'4. ข้อเสนอแนะหลักเพื่อทะลุขีดจำกัด',
admin_builtin:'ที่มีอยู่',admin_custom:'กำหนดเอง',admin_total:'ทั้งหมด',admin_overview:'ภาพรวมเวิร์กเบนช์',admin_overview_desc:'สถิติรายการที่มีอยู่และที่กำหนดเองของทุกหมวด',admin_search:'ค้นหาทั้งไซต์',admin_search_desc:'ค้นหาชื่อ สรุป ป้ายกำกับ และลิงก์ในทุกหมวด',admin_search_ph:'พิมพ์คำค้นหาเพื่อค้นหาทุกหมวด…',admin_search_hint:'พิมพ์คำค้นหาด้านบนเพื่อค้นหารายการในทุกหมวด',admin_search_none:'ไม่พบรายการที่ตรงกัน',admin_search_found:'พบ',admin_locate:'ไปยัง',admin_manage:'จัดการเนื้อหาที่กำหนดเอง',admin_manage_desc:'จัดการรายการที่กำหนดเองในทุกหมวด รายการที่มีอยู่เป็นแบบอ่านอย่างเดียว',admin_custom_empty:'ยังไม่มีรายการที่กำหนดเอง เปิดโหมดผู้ดูแลแล้วใช้ปุ่ม ＋ เพิ่มในแต่ละหมวด',admin_health:'ตรวจสุขภาพข้อมูล',admin_health_desc:'ตรวจรหัสซ้ำ ลิงก์ไม่ถูกต้อง และฟิลด์สำคัญที่ขาดหาย',admin_health_run:'เริ่มตรวจ',admin_health_running:'กำลังตรวจทุกหมวด…',admin_health_ok:'ไม่พบปัญหา ข้อมูลอยู่ในสภาพดี',admin_health_found:'พบปัญหาทั้งหมด',admin_health_dup:'รหัสซ้ำ',admin_health_url:'ลิงก์ไม่ถูกต้อง',admin_health_missing:'ฟิลด์สำคัญขาดหาย',admin_gate_title:'การยืนยันผู้ดูแล',admin_gate_desc:'พื้นที่นี้สำหรับผู้ดูแลเท่านั้น กรุณาใส่รหัสผ่านผู้ดูแล',admin_gate_ph:'ใส่รหัสผ่านผู้ดูแล',admin_gate_submit:'ยืนยันและเข้าใช้',admin_gate_wrong:'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่',admin_gate_ok:'ยืนยันแล้ว เปิดโหมดผู้ดูแลแล้ว',
nav_admin:'ระบบจัดการ',ps_registered:'ลงทะเบียนแล้ว',ps_completeness:'ความสมบูรณ์ของโปรไฟล์',ps_cloud:'ซิงก์คลาวด์',admin_entry_sub:'ทางเข้าผู้ดูแล · ต้องยืนยัน',reg_avatar:'รูปโปรไฟล์',reg_avatar_tip:'เลือกอวาตาร์ด้านล่าง หรือแตะที่อวาตาร์ด้านซ้ายเพื่ออัปโหลดรูปของคุณ (ไม่บังคับ)',adm_title:'คอนโซลผู้ดูแล',adm_nav_cap:'โมดูล',adm_tab_overview:'ภาพรวม',adm_tab_content:'จัดการเนื้อหา',adm_tab_search:'ค้นหาทั้งระบบ',adm_tab_fancy:'หมายเลขพิเศษ',adm_tab_health:'ตรวจสุขภาพ',adm_tab_users:'ผู้ใช้ลงทะเบียน',adm_users_title:'จัดการผู้ใช้ที่ลงทะเบียน',adm_users_desc:'ดูชื่อเล่น อีเมล และเวลาลงทะเบียนของผู้ใช้บนอุปกรณ์นี้ พร้อมค้นหาและลบ',adm_users_count:'ผู้ใช้ที่ลงทะเบียน',adm_users_latest:'ล่าสุด',adm_users_col_name:'ชื่อเล่น',adm_users_col_email:'อีเมล',adm_users_col_time:'เวลาลงทะเบียน',adm_users_col_ops:'การกระทำ',adm_users_search:'ค้นหาชื่อเล่นหรืออีเมล',adm_users_empty:'ยังไม่มีผู้ใช้ที่ลงทะเบียน',adm_users_del:'ลบ',adm_users_del_confirm:'ลบผู้ใช้นี้? บัญชีนี้จะไม่สามารถเข้าสู่ระบบได้อีก',adm_users_del_done:'ลบผู้ใช้แล้ว',adm_users_note:'ข้อมูลการลงทะเบียนเก็บไว้ในเบราว์เซอร์นี้เท่านั้น หากล้างข้อมูลเบราว์เซอร์จะสูญหาย เปิดใช้คลาวด์เซอร์วิสเพื่อจัดการข้ามอุปกรณ์',adm_tab_backup:'สำรองข้อมูล',adm_console_ver:'คอนโซล v2',adm_state_on:'เปิดอยู่',adm_state_off:'ปิดอยู่',adm_state_all:'ทุกสถานะ',adm_filter_all:'ทุกหมวด',adm_add:'เพิ่มรายการ',adm_batch_del:'ลบหลายรายการ',adm_col_name:'ชื่อ',adm_col_section:'หมวด',adm_col_state:'สถานะ',adm_col_link:'ลิงก์',adm_col_ops:'จัดการ',adm_no_items:'ไม่มีรายการที่ตรงกัน',adm_edit:'แก้ไข',adm_enable:'เปิดใช้งาน',adm_disable:'ปิดใช้งาน',adm_save:'บันทึก',adm_saved:'บันทึกการเปลี่ยนแปลงแล้ว',adm_toggled:'เปลี่ยนสถานะแล้ว',adm_select_first:'กรุณาเลือก รายการที่ต้องการลบก่อน',adm_confirm_batch:'ลบ รายการที่เลือก {n} รายการหรือไม่? ไม่สามารถย้อนกลับได้',adm_content_desc:'กรอง แก้ไข เปิด-ปิด และลบหลายรายการ',adm_backup_hint:'ข้อมูลสำรองรวมโปรไฟล์ บันทึก และเนื้อหาที่กำหนดเอง การนำเข้าจะแทนที่ข้อมูลปัจจุบัน',admin_state_on:'โหมดผู้ดูแลเปิดอยู่',admin_state_off:'โหมดผู้ดูแลปิดอยู่',admin_state_desc_on:'สามารถแก้ไขและลบรายการที่กำหนดเองได้',admin_state_desc_off:'อ่านอย่างเดียว เปิดสวิตช์เพื่อจัดการ',admin_fancy_title:'ตั้งค่าเลขพิเศษ',admin_fancy_desc:'กำหนดหมายเลข คำอธิบาย และหมายเหตุของชุดเลขพิเศษ มีผลทันทีหลังบันทึก (จัดเก็บในเบราว์เซอร์นี้เท่านั้น)',admin_fancy_numbers:'รายการหมายเลข (บรรทัดละหมายเลข หรือคั่นด้วยเครื่องหมายจุลภาค)',admin_fancy_intro:'คำอธิบายชุดหมายเลข',admin_fancy_note:'หมายเหตุ',admin_fancy_save:'บันทึกการตั้งค่า',admin_fancy_saved:'บันทึกการตั้งค่าแล้ว',admin_fancy_empty:'กรุณากรอกหมายเลขอย่างน้อยหนึ่งหมายเลข',admin_fancy_ph:'เช่น 100000',admin_fancy_preview:'ตัวอย่างปัจจุบัน',reg_age:'อายุ',reg_age_ph:'อายุของคุณ',reg_qq:'หมายเลข QQ',reg_qq_ph:'หมายเลข QQ ของคุณ',reg_wechat:'ID WeChat',reg_wechat_ph:'ID WeChat ของคุณ'

},
ja:{
doc_title:'SHENJI · GOD AI — 神の眼にて、万物の機を観る',
meta_desc:'神机 SHENJI リソースワークベンチ。無料 Token 枠、無料サーバー・ドメイン、GitHub 人気ランキング、AI チュートリアルと Skill、エアドロップ、毎日の AI ニュースを毎日自動更新。',
brand_name:'SHENJI · GOD AI',brand_en:'SHENJI · GOD AI',brand_slo:'神の眼にて、万物の機を観る',
slogan:'神の眼にて、万物の機を観る',
nav_offers:'すべての無料トークンリソース',nav_xiaodou:'小豆コードプール',nav_resources:'サーバー / ドメイン',nav_github:'GitHub ランキング',nav_skills:'Skill 集大成',
nav_tutorials:'AI チュートリアル',nav_monetization:'AI 収益化',nav_profile:'プロフィール',nav_records:'記録',nav_patrol:'パトロールセンター',nav_log:'更新履歴',
side_update:'毎日 09:00 自動更新',side_saved:'データはローカル保存 · アップロードしない',side_lastupdate:'最終更新',upd_tip_tpl:'更新 {n} 件 · {date}',
side_contact:'連絡先 · クリックでコピー',side_wechat:'WeChat',side_qq:'QQ',side_copy:'コピー',
btn_login:'☁ ログイン同期',admin_on:'管理モードをオン',admin_off:'管理モードをオフ',emoji_title:'絵文字',emoji_hint:'絵文字をクリックするとニックネームの末尾に挿入します。その後も文字入力できます',pf_nickname_hint:'絵文字対応・最大32文字まで',pf_nickname_max:'ニックネームは最大32文字まで（絵文字を含む）',emoji_close:'閉じる',emoji_cat_common:'よく使う',emoji_cat_symbols:'記号',btn_logout:'ログアウト',btn_contact:'✆ 連絡',btn_export:'⬇ バックアップ出力',btn_share:'共有',share_btn_tip:'ワークベンチを友達と共有',share_title:'共有 · スキャンして開く',share_desc:'QR をスキャンするか下のリンクをコピーして、SHENJI ワークベンチを友達に共有しましょう。スマホでスキャンするだけで開けます。',share_copy:'リンクをコピー',share_download:'QRをダウンロード',
btn_import:'⬆ バックアップ取込',btn_add_offer:'＋ 追加',btn_add_resource:'＋ リソース追加',
btn_add_skill:'＋ Skill 追加',btn_add_tutorial:'＋ チュートリアル追加',
title_offers:'無料 Token 枠',sub_offers:'全チャンネル集約 · 登録補助 · 自動保存',
title_resources:'無料サーバー / VPS / ドメイン',sub_resources:'永世無料層、トライアルクレジット、無料ドメインを一括管理',
title_github:'GitHub Trending ランキング',sub_github:'今日の今週の Trending オープンソース、毎日自動更新',
title_skills:'Skill 大集',sub_skills:'10 分野の厳選 Agent Skills · 毎日発見と選別',
title_tutorials:'AI チュートリアル',sub_tutorials:'6 分野の学習マップ · 世界の良質チュートリアル、毎日更新',
title_monetization:'AI 収益化とコース分類の全景',sub_monetization:'4 つの板 · 15 コース · 世界のツールと実践チュートリアル',
title_profile:'プロフィール',sub_profile:'1 回入力で全プラットフォームで再利用',
title_records:'登録記録',sub_records:'アカウント、API Key と資料アーカイブ',
title_log:'更新履歴',sub_log:'毎日の自動発見と新案件の統合',
notice_offers:'<b>自動登録について：</b>SMS 認証、実名認証、人確認はご本人のみが行う必要があり ワークベンチは代行できません。入力可能な項目は自動入力し、各プラットフォームのアカウントと Key を記憶し、登録補助コマンドを生成します。期限切れの案件は赤色「期限切れ/期限」で自動表示し下部へ移動、毎日のタスクが代替案件を追加します。入力済みの記録は消されません。データはローカルブラウザのみに保存され、アップロードされません。',
notice_resources:'<b>無料リソースの落とし穴：</b>「永世無料」には通常条件が付きます — クレジットカード認証、地域在庫制限、放置回収、期限後の自動課金など。まずは予算アラートを設定し、無料マシンに唯一のデータを置かないでください。Freenom の無料 .tk ドメインは 2024 年に閉鎖しました、まだ受け取れると謳うものは避けましょう。',
notice_github:'<b>毎日のランキングスナップショット：</b>GitHub Trending の今日・今週リストから取得し、毎日 09:00 に自動更新。「今日 +N / 今週 +N」はランキング期間中の新規 Star であり総 Star ではありません。カードをクリックでリポジトリへ移動、または「AI でプロジェクトを読む」で中国語の要約コマンドを生成できます。',
notice_skills:'<b>インストール前に一読：</b>Skill はスクリプトを実行できる能力パックです、インストール前に必ずリポジトリの SKILL.md と依存関係を読んでください。公式リポジトリと skills.sh で実際のインストール数が高いプロジェクトを優先します。各件にインストールコマンドがあり、クリックでコピーできます。毎日のタスクは評価・維持状況・インストール数で選別：質の高い新 Skill は自動追加、名前乗っ取りクローン、長期未維持、明らかに低質なものは削除され履歴に記録されます。',
notice_tutorials:'<b>6 分野で整理した AI 学習マップ：</b>公式コース、大学 MOOC、オープンソースプロジェクト、即実践できる中国語資料を優先収録し、各件に機関・難易度・形式・言語を明記。一部コースは「無料聴講」だが修了証は有料、コード演習で従量課金 API を呼び出す場合あり — 開始前にクレジット上限を設定してください。毎日のタスクがこの 6 類から世界のチュートリアルを追加します。',
notice_monetization:'<b>AI 収益化方式とコース分類の全景：</b>「C 側軽資産 / B 側重サービス / 課金モデル / 突破提案」4 板で 15 コースを整理、各コースに収益化方式、中核ロジック、世界で利用可能なツールリソースと実践チュートリアルを付し、別途<b>使用した無料ツール/ソフトの公式ダウンロードリンク</b>を掲載（公式ダウンロードページ、公式エントリ、オープンソースリポジトリのみ、無料版の範囲は公式サイトの説明による）。コース枠組みはあなたの原文に由来、補完リソースは世界の公開良質資料から、毎日自動更新。収益は個人差があり、理性的に判断し合法的に経営してください。',
notice_records:'案件カードの「公式サイトを開く」をクリックすると進行中の記録が自動作成されます。登録完了後「登録結果を入力」でアカウント、API Key、資料リンクを保存。全記録はバックアップ出力可能です。',
stat_tokens:'無料 Token チャンネル',stat_ending:'7 日以内に期限',stat_expired:'期限切れ（自動表示）',stat_done:'登録済み',
stat_resources:'無料リソース',stat_forever:'永世 / 終身無料',stat_res_expired:'期限切れリソース',stat_updates:'データ更新回数',
stat_gh:'人気プロジェクト',stat_gh_today:'今日のランキング',stat_gh_week:'今週のランキング',stat_stars:'合計 Star',
stat_skills:'Skill',stat_cats:'カバー分野',stat_pick:'公式 / トップ選',stat_community:'コミュニティ評価高',
stat_tutorials:'チュートリアル',stat_tu_zh:'中国語チュートリアル',stat_tu_authority:'権威選定',
stat_tracks:'収益化コース',stat_groups:'分類板',stat_tools:'無料ツールダウンロード',stat_res:'リソースとチュートリアル',
search_offers:'プラットフォーム、案件、タグを検索…',search_res:'プラットフォーム、構成、ドメインの接尾辞を検索…',search_gh:'プロジェクト名、説明、タグを検索…',
search_sk:'Skill、リポジトリ、機能、タグを検索…',search_tu:'チュートリアル、機関、タグを検索…',search_mo:'コース、収益化方式、タグを検索…',
region_all:'全地域',region_domestic:'国内',region_overseas:'海外',region_dom_int:'国内/国際',region_overseas_dom:'海外/中国対応',
cadence_all:'全頻度',cadence_daily:'毎日',cadence_monthly:'毎月',cadence_once:'一回限り',cadence_forever:'永世',cadence_usage:'従量',
status_all:'全状態',status_ending:'まもなく期限',status_active:'正常',status_registered:'登録済み',status_unregistered:'未登録',
res_status_available:'利用可能',res_status_expired:'期限切れ',
type_all:'全タイプ',type_cloud:'クラウドサーバー',type_host:'クラウドホスト',type_serverless:'Serverless',type_hosting:'ホスティングプラットフォーム',type_domain:'ドメイン',
period_all:'全期間',period_today:'今日のランキング',period_week:'今週のランキング',
lang_all:'全言語',level_all:'全レベル',level_beginner:'初級',level_intermediate:'中級',level_advanced:'上級',level_high:'エキスパート',
tu_lang_zh:'中国語',tu_lang_en:'英語',format_all:'全形式',
tier_all:'全レベル',tier_100:'★ 公式選定',tier_50:'推奨',tier_20:'実用',tier_10:'観察中',tu_tier_100:'★ 権威',
sort_quota:'枠で並べ替え',sort_deadline:'期限で並べ替え',sort_name:'名前で並べ替え',sort_config:'構成で並べ替え',
sort_rank:'順位で並べ替え',sort_stars:'Star で並べ替え',sort_gain:'伸びで並べ替え',sort_tier:'レベルで並べ替え',sort_cat:'分類で並べ替え',
sort_tu_name:'タイトルで並べ替え',sort_tu_org:'機関で並べ替え',sort_mo_group:'分類板で並べ替え',sort_mo_name:'コースで並べ替え',
all_fields:'全分野',all_groups:'全板',
meta_cycle:'周期',meta_cadence:'頻度',meta_region:'地域',meta_deadline:'期限',meta_sync:'同期',meta_claim:'受け取り方法',
meta_installs:'インストール数： ',meta_discovered:'登録： ',meta_difficulty:'難易度： ',meta_format:'形式： ',meta_tutorial_lang:'言語： ',meta_duration:'分量： ',
meta_mo_difficulty:'難易度： ',meta_mo_source:'出典： ',mo_way:'収益化方式： ',mo_logic:'中核ロジック： ',
mo_tools:'無料ツール / ソフトダウンロード（',mo_res:'リソース · 実践チュートリアル（',mo_tracks:' コース',mo_open:'開く ↗',mo_download:'ダウンロード ↗',
mo_group_1:'個人 / フリーランス / 小チーム向け',mo_group_2:'起業家 / 技術チーム / 企業向け',mo_group_3:'価格設定と課金方法',mo_group_4:'落とし穴回避と長期主義',
mo_group_name_1:'一、C側の軽資産収益化',mo_group_name_2:'二、B側の重サービスとソリューション',mo_group_name_3:'三、主流のビジネス課金モデル',mo_group_name_4:'四、中核となる突破の提言',
unit_wan:'万',see_readme:'リポジトリの README を参照',manual_add:'手動追加',see_page:'詳細は活動ページ',official_deadline:'公式に準ずる',source_custom:'カスタム',
chip_expired:'✕ 期限切れ/期限',chip_ending:'まもなく期限',chip_done:'✓ 登録済み',gh_today:'今日',gh_week:'今週',
label_star:'★',label_forks:'⑂',label_gain:'↑',label_lang:'言語： ',label_install_hint:'クリックでインストールコマンドをコピー',
open_site:'公式サイトを開く ↗',view_record:'記録を見る',fill_record:'登録結果を入力',ai_register:'AI 登録補助',del:'削除',
gh_open:'リポジトリを開く ↗',gh_ai:'AI でプロジェクトを読む',sk_open:'リポジトリを開く ↗',sk_install:'インストールコマンドをコピー',sk_ai:'AI で使わせて',
tu_open:'チュートリアルを開く ↗',tu_ai:'AI が教我える',
empty_offers:'条件に合う項目がありません。フィルターを変えてみてください。',empty_res:'条件に合うリソースがありません。フィルターを変えてみてください。',
empty_gh:'条件に合う項目がありません。フィルターを変えてみてください。',empty_sk:'条件に合う Skill がありません。フィルターを変えてみてください。',
empty_tu:'条件に合うチュートリアルがありません。フィルターを変えてみてください。',empty_mo:'条件に合うコースがありません。フィルターを変えてみてください。',
profile_title:'登録プロフィール',profile_sub:'1 回入力 — 自動入力ブックマークと AI 登録補助がこの情報を使用します。ローカルのみ保存。',
save_profile:'プロフィール保存',copy_profile:'プロフィール全体をコピー',
bookmark_title:'自動入力ブックマーク',bookmark_sub:'下のボタンをブラウザのブックマークバーへドラッグ。その後任意の登録ページでクリックすると、保存したメール・電話・ユーザー名などを自動入力します（パスワードは書き込まれません — 手動入力）。',
bookmark_link:'✦ ブックマークへドラッグ · 自動入力',copy_bookmarklet:'ブックマークコードをコピー',bookmark_compat:'Chrome / Edge / QQ ブラウザ対応',
hint_password:'パスワードは自動入力ブックマークに書き込まれません、登録ページで手動入力してください。',
profile_name:'名前 / 呼び名',profile_name_ph:'山田 太郎',profile_email:'メインメール',profile_email_ph:'name@example.com',
profile_backupEmail:'バックアップメール',profile_backupEmail_ph:'backup@example.com',profile_phone:'電話番号',profile_phone_ph:'13800000000',
profile_username:'ユーザー名',profile_username_ph:'myname',profile_github:'GitHub ユーザー名',profile_github_ph:'octocat',
profile_region:'地域',profile_region_ph:'中国 / 米国',profile_inviteCode:'招待コード / 備考',profile_inviteCode_ph:'任意、複数平台で再利用可能',
records_title:'登録記録',table_platform:'プラットフォーム',table_status:'状態',table_account:'アカウント',table_apikey:'API Key',
table_baseurl:'Base URL',table_quota:'取得枠',table_doc:'資料リンク / 備考',table_action:'操作',
no_records:'まだ登録記録がありません。案件カードの「公式サイトを開く」をクリックすると自動作成されます。',
st_pending:'登録待ち',st_progress:'進行中',st_registered:'登録済み',st_failed:'失敗',edit:'編集',doc_link:'資料リンク ↗',custom_activity:'カスタム案件',
log_title:'データ更新履歴',log_sub:'毎日自動検索し、無料 Token 案件、無料サーバー/ドメインリソース、GitHub 人気プロジェクト、Agent Skill、世界の AI チュートリアル、AI 収益化コースリソースを各分類で統合更新。期限切れ項目は自動表示と代替、低質 Skill は整理。履歴は下に保持、個人の登録プロフィールは更新の影響を受けません。',log_source:'出典： ',uncategorized:'未分類',free_tool:'無料ツール',custom_repo:'カスタム',
modal_edit:'編集',modal_cancel:'キャンセル',modal_contact:'連絡',contact_wechat:'WeChat',contact_qq:'QQ',contact_close:'閉じる',qr_link_title:'私のQRコード',qr_link_sub:'友達 · 応援 · 無料グループ · タップで拡大',qr_link_go:'表示 ›',qr_link_tip:'タップしてQRコードを表示、スキャンして追加',qr_modal_title:'私のQRコード',qr_wx_title:'個人カードQR',qr_wx_sub:'スキャンして友達追加',qr_pr_title:'投げ銭QR',qr_pr_sub:'スキャンして応援',qr_qq_title:'無料リソース QQ グループ',qr_qq_sub:'Shenji-SHENJI 無料リソース QQ グループ：532897887',qr_tip:'QRコードを保存してWeChatでスキャンすると、友達追加、応援、無料リソースQQグループへの参加ができます。',
record_title:'登録記録',rec_status:'状態',rec_account:'アカウント',rec_account_ph:'メール / 電話番号',rec_apikey:'API Key',rec_apikey_ph:'作成後に貼り付け',
rec_baseurl:'Base URL',rec_baseurl_ph:'https://api.xxx.com/v1',rec_quota:'取得枠',rec_quota_ph:'例 1億 Token/日',
rec_date:'登録日',rec_doc:'資料リンク / ローカル経路',rec_doc_ph:'スクリーンショット、文書、証憑のリンク/経路',rec_notes:'備考',rec_notes_ph:'問題、コード、招待コードなど',save_record:'記録保存',
tutorial_modal_title:'カスタムチュートリアル追加',t_title:'チュートリアル名 *',t_title_ph:'例 XXX 公式入門コース',t_cat:'分野',t_org:'機関 / 著者',t_org_ph:'例 Hugging Face',
t_level:'難易度',t_level_1:'初級',t_level_2:'初級→中級',t_level_3:'中級',t_level_4:'上級',
t_format:'形式',t_format_doc:'ドキュメントコース',t_format_video:'ビデオコース',t_format_doc2:'公式ドキュメント',t_format_oss:'オープンソースチュートリアル',t_format_article:'実践記事',t_format_book:'オンライン書籍',t_format_course:'大学コース',
t_lang:'言語',t_duration:'分量 / 時間',t_duration_ph:'例 約 6 時間',t_url:'チュートリアル URL *',t_url_ph:'https://',t_desc:'一言概要 *',t_desc_ph:'このチュートリアルの内容',
t_tags:'タグ（カンマ区切り）',t_tags_ph:'プロンプト, 実践',t_tier:'レベル',t_notes:'備考',add_tutorial:'チュートリアル追加',
skill_modal_title:'カスタム Skill 追加',s_name:'Skill 名 *',s_name_ph:'例 my-skill',s_cat:'分野',s_cat_other:'その他',s_desc:'説明 *',s_desc_ph:'この Skill の役割を一行で',
s_repo:'ソースリポジトリ',s_repo_ph:'owner/repo',s_install:'インストールコマンド',s_install_ph:'npx skills add owner/repo',s_url:'リポジトリ / 文書 URL *',s_url_ph:'https://',
s_tags:'タグ（カンマ区切り）',s_tags_ph:'効率, 開発ツール',s_tier:'レベル',s_notes:'備考',add_skill:'Skill 追加',
custom_modal_res:'カスタムリソース追加',custom_modal_act:'カスタム案件追加',c_provider:'プラットフォーム名 *',c_provider_ph:'例 XX クラウド',c_title:'案件タイトル *',
c_title_res_ph:'例 永世無料 1コア1G ホスト',c_title_act_ph:'例 新規ユーザーに 1000 万 Token',c_type:'リソースタイプ',c_type_cloud:'クラウドサーバー',c_type_host:'クラウドホスト',c_type_serverless:'Serverless',c_type_hosting:'ホスティングプラットフォーム',c_type_domain:'ドメイン',
c_quota_res:'無料構成 / 枠',c_quota_act:'無料枠',c_quota_ph:'枠の説明',c_cadence:'周期',c_cadence_1:'永世',c_cadence_12:'12 ヶ月',c_cadence_6:'6 ヶ月',c_cadence_3:'1-3 ヶ月',c_cadence_once:'一回限り',c_cadence_daily:'毎日',c_cadence_monthly:'毎月',c_cadence_usage:'従量',
c_url:'登録 / 案件 URL *',c_url_ph:'https://',c_deadline:'期限',c_method:'受け取り方法',c_method_ph:'例 メール登録のみ',c_notes:'備考',add_resource:'リソース追加',add_activity:'案件追加',
login_title:'ログイン · クラウド同期',login_app:'SHENJI リソースワークベンチ',login_sub:'ログイン後、プロフィール、記録、カスタム内容が自動でクラウド同期 — 全端末で一貫。',reg_title:"登録 / ログイン · クラウド同期",tab_email:"メール",tab_wechat:"WeChat",tab_phone:"電話番号",login_email_ph:"メールアドレス（QQ メール対応）",email_login:"登録 / ログイン",login_email_tip:"携帯は不要。初回はメール認証で自動登録、あわせてパスワードを設定できます（以降はアカウント・パスワードでログイン可能）。その後は同じメールでコードを受け取りログイン。送信制限で大量登録を防止します。",login_email_pass_ph:"パスワード（登録時に設定、任意）",login_wechat_tip:"WeChat 内で開くとワンタップ認証、PC では QR コードが表示されます。認証後自動で登録・ログイン。",login_phone_tip:"電話番号ログインは任意です。メールまたは WeChat の方が簡単で携帯認証も不要です。",login_err_email:"正しいメールアドレスを入力してください",login_locked:"試行回数が多すぎます。{n} 分後にお試しください",login_throttle:"送信が頻繁です。{n} 秒後に再試行してください",login_no_cloud:"クラウドサービスがまだ準備できていません",nav_center:"マイセンター",pf_nickname:"ニックネーム",pf_nickname_ph:"あなたのニックネーム",pf_group_identity:"基本情報",pf_group_contact:"連絡先",pf_group_accounts:"プラットフォームアカウント",pf_group_region:"地域",pf_avatar:"アバター画像 URL",pf_avatar_ph:"https://example.com/avatar.png（任意）",pf_bio:"自己紹介",pf_bio_ph:"簡単な自己紹介（任意）",acct_guest_title:"未ログイン",acct_guest_sub:"ログインするとここでアカウント情報、ログイン方法、クラウド同期状態を確認できます。",acct_btn_login:"登録 / ログイン",acct_unnamed:"ニックネーム未設定",acct_signed_in:"ログイン中",acct_provider:"ログイン方法",acct_uid:"アカウント ID",acct_cloud_on:"クラウド同期 ON",acct_cloud_off:"クラウド同期 OFF",avatar_edit:"タップしてアップロード",avatar_err_type:"画像ファイルを選択してください",avatar_err_size:"画像は {n}MB 以下にしてください",avatar_ok:"アバターを更新しました",id_allocating:"割り当て中…",fancy_pool_title:"プレミアム ID プール",fancy_pool_desc:"これらの番号は自動割り当てされず、将来のプレミアム ID システム用に予約されています：短い番号（1〜5 桁）とパターン番号（ぞろ目、連番、ABAB など）。",fancy_pool_intro:"プレミアム ID プールには自動割り当てから除外された番号が集まります。アカウントには 100000 から順に通常番号が割り当てられ、パターン番号は自動的にスキップされます。",fancy_pool_note:"将来的にプレミアム ID システムで選択・交換・会員特典に利用する可能性があります。現在は表示のみで購入はできません。",region_prov_ph:"省を選択",region_city_ph:"都市を選択",region_dist_ph:"区・県を選択",
login_phone:'電話番号',send_code:'コード取得',login_code:'SMS コード',phone_login:'ログイン',login_err_phone:'正しい 11 桁の電話番号を入力してください',login_err_code:'コードを入力してください',login_err_otp:'先にコードを取得してください',toast_auth_cb:'認証コールバックに有効なログイン方法がありません',tab_pwd:'アカウント・パスワード',login_pwd_email_ph:'メールアドレス',login_pwd_pass_ph:'パスワード（6 文字以上）',login_pwd_nick_ph:'ニックネーム（登録時必須）',login_pwd_submit:'登録 / ログイン',login_pwd_tip:'ローカルアカウント方式：アカウントとパスワードはこのブラウザ（localStorage）にのみ保存され、クラウドには送信せず、認証コードも不要です。パスワードは Base64 符号化して保存（暗号化は非対応）。登録時にニックネームの入力が必要で、メールの重複チェック後に自動ログインします。',login_pwd_err_email:'正しいメールアドレスを入力してください',login_pwd_err_pass:'パスワードは 6 文字以上で入力してください',login_pwd_err_wrong:'メールまたはパスワードが正しくありません',login_pwd_err_nick:'ニックネームを入力してください（登録時必須）',login_pwd_ok_login:'ログインしました（ローカルアカウント）',login_pwd_ok_register:'登録完了、ようこそ（ローカルアカウント）',
title_xiaodou:'SHENJI·小豆コードプール',sub_xiaodou:'コミュニティ公開招待コード · 自動更新 · ワンタップコピー · ローカル記録',
xd_notice:'<b>小豆コードプールについて：</b>コミュニティで公開された小豆招待コード（X / Weibo / Zhihu / LINUX DO）を集約し、5 秒ごとに自動同期する非公式ページです。「利用可能かも」は投稿に無効報告がないだけを意味し、1 コード 1 回限り・先着順です。「試した」マークはこのブラウザにのみ保存され、アップロードされません。各プラットフォームの規則を守り、不正用途に使わないでください。',
xd_badge:'コミュニティ収集 · 非公式',xd_slogan:'神の目をもって、万物の機を見る。',xd_hero_desc:'公開された小豆招待コードを集約し、自動更新・ワンタップコピー・試したコードのローカル記録に対応。',
xd_refresh_now:'今すぐ更新',xd_open_source:'元サイトを開く',xd_live:'リアルタイム同期',xd_loading:'読み込み中…',xd_synced:'同期済み：',xd_fetch_fail:'読み込み失敗、しばらくして再試行',
xd_stat_total:'収集数',xd_stat_avail:'利用可能かも',xd_stat_used:'使用済み/疑わしい',xd_stat_tried:'ローカルで試した',
xd_search_ph:'コード・投稿者を検索…',xd_status_all:'すべて',xd_status_avail:'利用可能かも',xd_status_used:'使用済み/疑わしい',xd_status_tried:'ローカルで試した',xd_status_confirmed:'使用確認済み',
xd_sort_new:'投稿日時順',xd_sort_expiry:'有効期限順',xd_sort_replies:'返信数順',
xd_copy:'コードをコピー',xd_mark_tried:'試した',xd_undo_tried:'解除',xd_tried:'試済みにしました',xd_untried:'マークを解除しました',xd_refreshed:'コードプールを更新しました',
xd_expiry:'有効期限',xd_replies:' 件の返信',xd_min_ago:' 分前',xd_hour_ago:' 時間前',xd_day_ago:' 日前',xd_empty:'条件に一致するコードがありません',
title_patrol:'パトロールセンター',sub_patrol:'同期・リンク・データ、3 つのパトロールを一覧で',
patrol_notice:'<b>パトロールセンターについて:</b> このワークベンチはローカル静的ページです。git プッシュや全体検索は WorkBuddy の定時タスクがバックグラウンドで実行し、ブラウザから直接は起動できません。下の「ステータス」はデータファイルとローカル記録から取得します。「コマンドを生成」をコピーして WorkBuddy に貼り付ければ、パトロールをすぐ実行できます。リンク到達性チェックはブラウザ内で実際に動作し、結果はローカルにのみ保存されます。',
patrol_stat_total:'収録件数',patrol_stat_offers:'無料枠',patrol_stat_resources:'サーバー / ドメイン',patrol_stat_bad:'リンク異常',
patrol_sync_title:'① 定時同期パトロール',patrol_sync_sub:'ローカルの変更を確認し、自動コミットして GitHub にプッシュ。毎時 :00/:15/:30/:45 にバックグラウンド実行。',
patrol_sync_repo:'リポジトリ',patrol_sync_branch:'ブランチ',patrol_sync_freq:'頻度',patrol_sync_freq_val:'毎時 :00/:15/:30/:45',patrol_sync_last:'最終同期',
patrol_btn_sync:'同期パトロールのコマンドを生成',patrol_btn_history:'ローカル実行履歴',
patrol_link_title:'② リンク到達性パトロール',patrol_link_sub:'ブラウザから各プラットフォームのサイトへ実際にアクセスして確認（対象サイトの CORS ポリシーに左右されるため参考値）。結果はローカルにのみ保存。',
patrol_btn_link_run:'リンク診断を開始',patrol_btn_stop:'停止',patrol_scope_offers:'無料枠',patrol_scope_resources:'サーバー / ドメイン',patrol_scope_all:'すべて',
patrol_link_empty:'未診断です。「リンク診断を開始」をクリックすると実行し、結果をローカルに保存します。',patrol_link_checked:'診断時刻',
patrol_state_ok:'到達可能',patrol_state_bad:'到達不可',patrol_state_wait:'診断中',
patrol_badge_auto:'自動（バックグラウンド）',patrol_badge_ok:'すべて正常',patrol_badge_issue:'{n} 件異常',patrol_badge_none:'未診断',
patrol_no_targets:'このカテゴリに診断対象のリンクがありません',patrol_stopped:'停止しました',patrol_link_done:'診断完了：全 {n} 件、異常 {b} 件',patrol_no_records:'ローカル実行履歴はまだありません',
patrol_update_title:'③ 毎日データ更新パトロール',patrol_update_sub:'新しい無料トークン、リソース、ランキング、ニュースを全体検索し、重複排除と期限切れ項目の削除を実行。毎日 09:00 にバックグラウンド実行。',
patrol_update_next:'スケジュール',patrol_update_last:'最終更新',patrol_update_daily:'毎日 09:00',patrol_update_none:'更新ログはまだありません',
patrol_btn_update:'更新パトロールのコマンドを生成',patrol_btn_goto_log:'完全なログを見る',
login_or:'または別の方法',wechat_login:'WeChat ワンタップログイン',login_tip:'ログインなしでもワークベンチは使用可能 — データはローカルブラウザに保存。ログイン後はクラウドに同期し、どの端末でも引き継げます。',login_user:'ログイン済みユーザー',
deadline_expired:'✕ 期限切れ',deadline_today:'今日まで',deadline_tomorrow:'明日まで',deadline_left:'（残 ',deadline_days:' 日）',deadline_long:'長期有効',
toast_record_created:'進行中の記録を作成しました — 登録後に結果を入力してください',toast_gh_ai:'プロジェクト要約コマンドをコピーしました、WorkBuddy 会話に貼り付け',
toast_sk_install:'インストールコマンドをコピーしました — 実行前に SKILL.md を読んでください',toast_sk_ai:'Skill 評価コマンドをコピーしました、WorkBuddy 会話に貼り付け',
toast_tu_ai:'学習コマンドをコピーしました、WorkBuddy 会話に貼り付け',toast_deleted:'削除しました',toast_record_saved:'記録をローカルに保存しました',toast_login_required:"カスタムプロジェクトを管理するには先にログインしてください",
toast_ai:'補助コマンドをコピーしました、WorkBuddy 会話に貼り付け',toast_profile_saved:'プロフィールをローカルに保存、ブックマークを更新',
toast_copied:'クリップボードにコピーしました',toast_copy_fail:'コピー失敗、手動で選択してください',toast_bookmarklet:'先にこのボタンをブラウザのブックマークバーへドラッグしてください',
toast_contact:'コピー後、WeChat / QQ に貼り付けて友達追加できます。スクリーンショットでも保存可。',toast_tutorial_added:'チュートリアルを追加しました',toast_skill_added:'Skill を追加しました',toast_custom_added:'追加しました',
toast_export:'バックアップをダウンロードしました',toast_import_ok:'バックアップの取込に成功',toast_import_fail:'ファイル形式が正しくありません',toast_login_ok:'ログイン成功、クラウドデータを同期しました',
toast_logout:'ログアウトしました',toast_code_sent:'認証コードを送信しました',toast_tutorial_fields:'タイトル、概要、リンクを入力してください',toast_skill_fields:'名前、説明、リンクを入力してください',toast_custom_fields:'プラットフォーム名、タイトル、リンクを入力してください',
confirm_del_skill:'このカスタム Skill を削除しますか？',confirm_del_tutorial:'このカスタムチュートリアルを削除しますか？',confirm_del_record:'この記録を削除しますか？',confirm_del_custom:'この項目を削除しますか？',
boot_skip:'スキップ SKIP ›',boot_enter:'SHENJI へ進む →',boot_brand:'SHENJI',boot_slogan:'神の眼にて、万物の機を観る',boot_init:'SHENJI カーネルを初期化中',lang_title:'インターフェース言語',
nav_news:'AIニュース',nav_projects:'プロジェクト',title_news:'AI ニュース',sub_news:'当日の AI ニュースを毎日全ウェブ検索、自動的に重複排除',title_projects:'プロジェクト',sub_projects:'公開中の AI プロジェクト、ワンクリックでアクセス',notice_news:'AI ニュース：毎日全ウェブから当日関連の AI ニュースと動向を検索し、重複を排除して本セクションに追加、時間の降順で並べます。新しい AI ニュースはここに自動表示されます。',notice_projects:'プロジェクト：公開中の AI プロジェクト作品を集約、ワンクリックでアクセス。「プロジェクトを追加」でいつでも新しいプロジェクトを収録でき、追加したプロジェクトは自動的にクラウドに同期されます。',stat_news:'ニュース総数',stat_news_today:'本日新增',stat_news_sources:'情報ソース',stat_projects:'プロジェクト総数',stat_projects_custom:'カスタムプロジェクト',search_news:'ニュースのタイトル・概要を検索…',search_projects:'プロジェクト名・タグを検索…',news_range_all:'全期間',news_range_today:'今日',news_range_7d:'直近7日間',news_source:'ソース',news_view:'原文を見る',news_empty:'まだニュースはありません。毎日の更新後に自動表示されます。',projects_empty:'まだプロジェクトはありません。「プロジェクトを追加」で収録を開始。',btn_add_project:'プロジェクトを追加',project_modal_title:'プロジェクトを追加',p_name:'プロジェクト名',p_name_ph:'プロジェクト名を入力',p_desc:'説明',p_desc_ph:'プロジェクトの概要を簡潔に',p_url:'プロジェクト URL',p_url_ph:'プロジェクトのリンクを入力',p_tags:'タグ（カンマ区切り）',p_tags_ph:'複数のタグはカンマで区切る',project_open:'プロジェクトを開く',custom_tag:'カスタム',toast_project_fields:'プロジェクト名・説明・URL を入力してください',toast_project_added:'プロジェクトを追加しました',src_orig:'原文',src_web:'ウェブ補足',src_webupd:'ウェブ更新',src_user:'ユーザー提供',type_cloud:'クラウドサーバー',type_vm:'クラウド VM',type_serverless:'Serverless',type_hosting:'ホスティングプラットフォーム',type_domain:'ドメイン',type_vhost:'バーチャルホスト',type_db:'データベース',cd_daily:'毎日',cd_monthly:'毎月',cd_once:'一度のみ',cd_perm:'永続',cd_usage:'従量制',cd_weekly:'毎週',cd_year:'年間',cd_12m:'12 か月',cd_6m:'6 か月',cd_12mperm:'12 か月 + 永続',cd_permonce:'永続 + 一度のみ',cd_45d:'45 日ごとに更新',cd_renewyear:'毎年更新',cd_13m:'1-3 か月',reg_domestic:'国内',reg_overseas:'海外',reg_domintl:'国内 / 国際',reg_ovdom:'海外 / 国内利用可能',lv_beginner:'入門',lv_intermediate:'中級',lv_advanced:'上級',lv_high:'高階',lv_b2i:'入門 → 中級',lv_b2a:'入門 → 上級',lg_zh:'中国語',lg_en:'英語',tk_download:'ダウンロードしてインストール',tk_web:'ウェブサイト',tk_selfhost:'オープンソース自己ホスト',nav_airdrop:'無料エアドロップ',title_airdrop:'無料エアドロッププロジェクト',sub_airdrop:'資金ゼロで参加 · ルール透明 · 受け取りガイドと安全上の注意',notice_airdrop:'<b>無料エアドロップ：</b>資金ゼロで参加でき、ルールが透明で検証可能なプロジェクトのみを収録し、受け取りガイドと安全上の注意を付します。毎日 00:00 に全ウェブから新規エアドロップを検索し、重複排除後に追加し、自己チェック通過後にのみ同期します。<b>プロジェクトの追加は管理者の専用</b>（左上のブランド名を 5 回連続タップで管理モードへ）で、一般訪問者は閲覧のみです。エアドロップにはリスクがあります。参加前に必ず公式ルールを読み、偽ページに注意してください。',stat_airdrop:'収録エアドロップ',stat_airdrop_claim:'受け取り中',stat_airdrop_custom:'カスタムプロジェクト',search_airdrop:'プロジェクト名・チェーン・タグを検索…',airdrop_empty:'エアドロップはまだありません。毎日の更新後に自動表示されます。',btn_add_airdrop:'＋ エアドロップを追加',airdrop_modal_title:'エアドロップを追加',a_name:'プロジェクト名 *',a_name_ph:'例 AS Aster 第 6 段階',a_desc:'説明 *',a_desc_ph:'プロジェクトの内容と無料参加できる理由を簡潔に',a_url:'公式 / 受け取り URL *',a_url_ph:'公式リンクを入力',a_chain:'チェーン / ネットワーク',a_chain_ph:'例 BSDC / ETH / SOL',a_reward:'報酬',a_reward_ph:'例 64,000,000 ASTER',a_claim:'受け取り方法',a_claim_ph:'例 ウォレット接続して受け取る',a_deadline:'受け取り期限',a_steps_t:'受け取りガイド',a_safety_t:'安全上の注意',a_tags:'タグ（カンマ区切り）',a_tags_ph:'エアドロップ, 無料, 実施中',toast_airdrop_fields:'プロジェクト名・説明・URL を入力してください',toast_airdrop_added:'エアドロッププロジェクトを追加しました',confirm_del_airdrop:'このカスタムエアドロップを削除しますか？',toast_admin_only:'管理者限定の操作です。管理モードを有効にしてください',
skcat_agent:'Agent 開発 / ワークフロー',skcat_cloud:'クラウドサービス / 運用',skcat_fe:'フロントエンドデザイン',skcat_fe_ds:'フロントエンドデザイン / デザインシステム',skcat_be:'バックエンド開発 / Rust',skcat_mm:'マルチメディア制作',skcat_sec:'セキュリティ監査',skcat_dev:'開発工程',skcat_opt:'スキル最適化 / Agent',skcat_eff_cloud:'効率 / クラウドドライブ',skcat_eff_collab:'効率 / コラボレーション',skcat_mem:'効率と記憶',skcat_data:'データ研究',skcat_office:'文書オフィス',skcat_browser:'ブラウザ自動化',skcat_game:'ゲーム開発 / ゲーム特效',skcat_mkt:'マーケティング成長',skcat_video_agent:'動画制作 / Agent',skcat_video_cam:'動画制作 / カメラワーク',skcat_res:'リソースカタログ',tucat_aigc:'AIGC クリエイティブとビジュアルデザイン',tucat_biz:'AI ビジネス戦略とプロダクト',tucat_gov:'AI 安全、ガバナンスと倫理',tucat_wf:'AI ワークフローと自動化',tucat_agent:'Agent 開発',tucat_agent_gc:'Agent 開発 / Google Cloud',tucat_agent_mcp:'Agent 開発と MCP',tucat_agent_pat:'Agent 開発とデザインパターン',tucat_emb:'具身知能とハードウェア AI',tucat_llm:'大規模モデルの応用と開発',tucat_ml:'機械学習の基礎',tucat_gpu:'深層学習 / GPU 計算',
fmt_nb_mini:'Notebook ミニ講座',fmt_nb:'Notebook 講座',fmt_yt:'YouTube 動画',fmt_col:'コラム',fmt_col_pod:'コラム / ポッドキャスト',fmt_zhrepo:'中国語講座 + コードリポジトリ',fmt_gpulab:'クラウド GPU Lab',fmt_lab:'インタラクティブラボ',fmt_recipe:'コードレシピ',fmt_spec:'オンライン特別講座',fmt_book:'オンライン書籍',fmt_manual:'オンラインマニュアル',fmt_course:'オンライン講座',fmt_courselab:'オンライン講座 + Lab',fmt_sec:'セキュリティガイド',fmt_doc:'公式ドキュメント',fmt_fw:'公式フレームワーク',fmt_guide:'実践ガイド',fmt_article:'実践記事',fmt_oszh:'オープンソース中国語講座',fmt_os:'オープンソースチュートリアル',fmt_oslib:'オープンソースチュートリアルライブラリ',fmt_osdoc:'オープンソースドキュメント',fmt_oscourse:'オープンソース講座',fmt_osproj:'オープンソースプロジェクト',fmt_doct:'ドキュメントチュートリアル',fmt_docc:'ドキュメント講座',fmt_law:'法規解説',fmt_series:'動画シリーズ',fmt_video:'動画講座',fmt_res:'リソースガイド',fmt_uni:'大学講座',mg_c_light:'1. C 側の軽資産変現',mg_b_service:'2. B 側の重サービスとソリューション',mg_b_content:'2. コンテンツとトラフィック変現',mg_model:'3. 主流のビジネスモデル',mg_b_svc2:'3. B 側サービス変現',mg_brand:'4. パーソナルブランド変現',mg_advice:'4. 核心的な突破口の提言',
admin_builtin:'組み込み',admin_custom:'カスタム',admin_total:'合計',admin_overview:'ワークベンチ概要',admin_overview_desc:'全セクションの組み込み・カスタム項目のリアルタイム統計',admin_search:'サイト内検索',admin_search_desc:'すべてのセクションの名前・概要・タグ・URLを検索',admin_search_ph:'キーワードを入力して全セクションを検索…',admin_search_hint:'上の入力欄にキーワードを入力すると全セクションを検索します',admin_search_none:'一致する項目が見つかりません',admin_search_found:'見つかった項目',admin_locate:'移動',admin_manage:'カスタムコンテンツ管理',admin_manage_desc:'全セクションのカスタム項目を管理します。組み込み項目は読み取り専用です',admin_custom_empty:'カスタム項目はまだありません。管理者モードをオンにして各セクションの「＋追加」を使用してください。',admin_health:'データ健全性チェック',admin_health_desc:'重複ID、無効なリンク、必須項目の欠落を確認します',admin_health_run:'チェック開始',admin_health_running:'すべてのセクションを確認中…',admin_health_ok:'問題は見つかりませんでした。データは正常です。',admin_health_found:'検出された問題',admin_health_dup:'重複ID',admin_health_url:'無効なリンク',admin_health_missing:'必須項目の欠落',admin_gate_title:'管理者認証',admin_gate_desc:'このエリアは管理者のみ利用できます。管理者パスワードを入力してください',admin_gate_ph:'管理者パスワードを入力',admin_gate_submit:'認証して入る',admin_gate_wrong:'パスワードが正しくありません。もう一度入力してください',admin_gate_ok:'認証完了。管理者モードを有効にしました',
nav_admin:'管理システム',ps_registered:'登録済み',ps_completeness:'プロフィール完成度',ps_cloud:'クラウド同期',admin_entry_sub:'管理者向け · 認証が必要',reg_avatar:'アバター',reg_avatar_tip:'下のアバターを選ぶか、左のアバターをクリックして画像をアップロード（任意）',adm_title:'管理コンソール',adm_nav_cap:'モジュール',adm_tab_overview:'概要',adm_tab_content:'コンテンツ管理',adm_tab_search:'全体検索',adm_tab_fancy:'特別番号設定',adm_tab_health:'ヘルスチェック',adm_tab_users:'ユーザー登録',adm_users_title:'ユーザー登録管理',adm_users_desc:'この端末に登録されたユーザーのニックネーム、メール、登録時間を確認、検索・削除対応',adm_users_count:'登録ユーザー',adm_users_latest:'最新の登録',adm_users_col_name:'ニックネーム',adm_users_col_email:'メール',adm_users_col_time:'登録時間',adm_users_col_ops:'操作',adm_users_search:'ニックネームまたはメールで検索',adm_users_empty:'登録ユーザーはまだいません',adm_users_del:'削除',adm_users_del_confirm:'このユーザーを削除しますか？アカウントはログインできなくなります。',adm_users_del_done:'ユーザーを削除しました',adm_users_note:'登録情報はこのブラウザにのみ保存され、ブラウザデータを消去すると失われます。クロスデバイス管理にはクラウドサービスを有効化してください。',adm_tab_backup:'バックアップ',adm_console_ver:'コンソール v2',adm_state_on:'有効',adm_state_off:'無効',adm_state_all:'すべての状態',adm_filter_all:'すべてのセクション',adm_add:'項目を追加',adm_batch_del:'一括削除',adm_col_name:'名前',adm_col_section:'セクション',adm_col_state:'状態',adm_col_link:'リンク',adm_col_ops:'操作',adm_no_items:'一致する項目がありません',adm_edit:'編集',adm_enable:'有効化',adm_disable:'無効化',adm_save:'保存',adm_saved:'変更を保存しました',adm_toggled:'状態を変更しました',adm_select_first:'削除する項目を先に選択してください',adm_confirm_batch:'選択した {n} 件のカスタム項目を削除しますか? 元に戻せません。',adm_content_desc:'カスタム項目の絞り込み・編集・有効無効・一括削除',adm_backup_hint:'バックアップにはプロフィール、登録記録、カスタム項目が含まれます。読み込みは現在のデータを上書きします。',admin_state_on:'管理者モード オン',admin_state_off:'管理者モード オフ',admin_state_desc_on:'カスタム項目を編集・削除できます',admin_state_desc_off:'読み取り専用 右上のスイッチで管理できます',admin_fancy_title:'特別番号の管理',admin_fancy_desc:'特別番号プールの番号・説明・備考を登録します。保存後すぐに反映されます（このブラウザーにのみ保存）。',admin_fancy_numbers:'番号リスト（1行に1つ、カンマ区切りも可）',admin_fancy_intro:'プールの説明',admin_fancy_note:'備考',admin_fancy_save:'保存',admin_fancy_saved:'保存しました',admin_fancy_empty:'番号を1つ以上入力してください',admin_fancy_ph:'例: 100000',admin_fancy_preview:'現在のプレビュー',reg_age:'年齢',reg_age_ph:'年齢を入力',reg_qq:'QQ 番号',reg_qq_ph:'QQ 番号',reg_wechat:'WeChat ID',reg_wechat_ph:'WeChat ID'

},
ko:{
doc_title:'SHENJI · GOD AI — 신의 눈으로 만물의 이치를 관하다',
meta_desc:'SHENJI 리소스 워크벤치: 무료 Token 할당량, 무료 서버·도메인, GitHub 인기 순위, AI 튜토리얼과 Skill, 에어드롭 프로젝트, 매일 업데이트되는 AI 뉴스를 한곳에서 확인하세요.',
brand_name:'SHENJI · GOD AI',brand_en:'SHENJI · GOD AI',brand_slo:'신의 눈으로 만물의 이치를 관하다',
slogan:'신의 눈으로 만물의 이치를 관하다',
nav_offers:'전체 무료 토큰 리소스',nav_xiaodou:'소두 코드 풀',nav_resources:'서버 / 도메인',nav_github:'GitHub 랭킹',nav_skills:'Skill 모음',
nav_tutorials:'AI 튜토리얼',nav_monetization:'AI 수익화',nav_profile:'프로필',nav_records:'기록',nav_patrol:'순찰 센터',nav_log:'업데이트 내역',
side_update:'매일 09:00 자동 업데이트',side_saved:'데이터 로컬 저장 · 업로드 안 함',side_lastupdate:'최근 업데이트',upd_tip_tpl:'{n}개 항목 업데이트 · {date}',
side_contact:'연락처 · 클릭하여 복사',side_wechat:'WeChat',side_qq:'QQ',side_copy:'복사',
btn_login:'☁ 로그인 동기화',admin_on:'관리자 모드 켜짐',admin_off:'관리자 모드 꺼짐',emoji_title:'이모지',emoji_hint:'이모지를 클릭하면 닉네임 끝에 추가되며, 뒤에 계속 텍스트를 입력할 수 있습니다',pf_nickname_hint:'이모지 지원, 최대 32자',pf_nickname_max:'닉네임은 이모지 포함 최대 32자까지',emoji_close:'닫기',emoji_cat_common:'자주 쓰는',emoji_cat_symbols:'기호',btn_logout:'로그아웃',btn_contact:'✆ 연락',btn_export:'⬇ 백업 내보내기',btn_share:'공유',share_btn_tip:'워크벤치를 친구에게 공유',share_title:'공유 · 스캔하여 열기',share_desc:'QR을 스캔하거나 아래 링크를 복사해 신기 워크벤치를 친구에게 공유하세요. 휴대폰으로 스캔하면 바로 열립니다.',share_copy:'링크 복사',share_download:'QR 다운로드',
btn_import:'⬆ 백업 가져오기',btn_add_offer:'＋ 추가',btn_add_resource:'＋ 리소스 추가',
btn_add_skill:'＋ Skill 추가',btn_add_tutorial:'＋ 튜토리얼 추가',
title_offers:'무료 Token 쿼터',sub_offers:'전 채널 집약 · 등록 보조 · 자동 저장',
title_resources:'무료 서버 / VPS / 도메인',sub_resources:'영구 무료 층, 체험 크레딧, 무료 도메인을 한곳에',
title_github:'GitHub Trending 랭킹',sub_github:'오늘·이번 주 Trending 오픈소스, 매일 자동 업데이트',
title_skills:'Skill 대모음',sub_skills:'10개 분야 엄선 Agent Skills · 매일 발굴과 선별',
title_tutorials:'AI 튜토리얼',sub_tutorials:'6개 분야 학습 지도 · 세계 명품 튜토리얼, 매일 업데이트',
title_monetization:'AI 수익화와 트랙 분류 전경',sub_monetization:'4개 섹션 · 15개 트랙 · 세계 도구와 실전 튜토리얼',
title_profile:'프로필',sub_profile:'한 번 작성하면 전 플랫폼 재사용',
title_records:'등록 기록',sub_records:'계정, API Key 와 자료 아카이브',
title_log:'업데이트 내역',sub_log:'매일의 자동 발견과 신규 항목 통합',
notice_offers:'<b>자동 등록에 관해:</b>SMS 인증, 실명 인증, 사람 확인은 본인이 직접 해야 하며 워크벤치는 대행할 수 없습니다. 입력 가능한 항목은 자동 입력하고 각 플랫폼의 계정과 Key 를 기억하며 등록 보조 명령을 생성합니다. 만료된 항목은 빨간「만료/마감」으로 자동 표기하고 하단으로 이동, 매일의 작업이 대체 항목을 추가합니다. 작성한 기록은 지워지지 않습니다. 데이터는 로컬 브라우저에만 저장되며 업로드되지 않습니다.',
notice_resources:'<b>무료 리소스 주의점:</b>「영구 무료」는 보통 조건이 따릅니다 — 신용카드 인증, 지역 재고 제한, 방치 회수, 만료 후 자동 유료 전환 등. 우선 예산 알림을 설정하고, 무료 서버에 유일한 데이터를 두지 마세요. Freenom 무료 .tk 도메인은 2024 년에 종료됐습니다, 아직 받을 수 있다고 주장하는 것은 피하세요.',
notice_github:'<b>매일의 랭킹 스냅샷:</b>GitHub Trending 오늘·이번 주 목록에서 수집해 매일 09:00 자동 업데이트。「오늘 +N / 이번 주 +N」은 랭킹 기간 내 신규 Star 이며 총 Star 가 아닙니다. 카드 클릭으로 레포로 이동, 또는「AI 가 프로젝트 읽기」로 중국어 요약 명령을 생성할 수 있습니다.',
notice_skills:'<b>설치 전에 확인:</b>Skill 은 스크립트를 실행할 수 있는 능력 패키지로, 설치 전 반드시 레포의 SKILL.md 와 디펜던시를 읽으세요. 공식 레포와 skills.sh 의 실제 설치량 높은 프로젝트를 우선합니다. 각 항목에 설치 명령이 있어 클릭만으로 복사할 수 있습니다. 매일의 작업은 평판·유지 상태·설치량으로 선별: 우수한 신 Skill 은 자동 추가, 이름 탑재 클론·장기 미유지·명백한 저질 항목은 삭제되어 내역에 기록됩니다.',
notice_tutorials:'<b>6개 분야로 정리한 AI 학습 지도:</b>공식 강좌, 대학 MOOC, 오픈소스 프로젝트, 바로 실전 가능한 중국어 자료를 우선 수록하며 각 항목에 기관·난이도·형식·언어를 표기합니다. 일부 강좌는「무료 청강」이지만 수료증은 유료, 코드 연습이 종량제 API 를 호출할 수 있습니다 — 시작 전 한도 상한을 설정하세요. 매일의 작업이 이 6개 분류로 세계 튜토리얼을 계속 추가합니다.',
notice_monetization:'<b>AI 수익화 방식과트랙 분류 전경:</b>「C 진 경량 자산 / B 진 중 서비스 / 요금 모델 / 돌파 제안」4개 섹션으로 15개트랙를 정리하고, 각트랙에 수익화 방식, 핵심 로직, 세계에서 활용 가능한 도구 리소스와 실전 튜토리얼을 부여하며 별도로<b>사용한 무료 도구/소프트웨어 공식 다운로드 링크</b>를 게재합니다(공식 다운로드 페이지, 공식 진입점, 오픈소스 레포만 수록, 무료판 범위는 공식 사이트 설명에 따름).트랙 프레임은 당신의 원문에서, 보조 리소스는 세계의 공개 명품 자료에서 오며 매일 자동 업데이트됩니다. 수익은 개인차가 있으므로 이성적으로 판단하고 합법적으로 영업하세요.',
notice_records:'항목 카드의「사이트 열기」를 클릭하면 진행 중인 기록이 자동 생성됩니다. 등록 완료 후「등록 결과 작성」으로 계정, API Key, 자료 링크를 저장합니다. 모든 기록은 백업으로 내보낼 수 있습니다.',
stat_tokens:'무료 Token 채널',stat_ending:'7일 내 마감',stat_expired:'만료(자동 표기)',stat_done:'등록 완료',
stat_resources:'무료 리소스',stat_forever:'영구 / 평생 무료',stat_res_expired:'만료 리소스',stat_updates:'데이터 업데이트 횟수',
stat_gh:'인기 프로젝트',stat_gh_today:'오늘 랭킹',stat_gh_week:'이번 주 랭킹',stat_stars:'총 Star',
stat_skills:'Skill',stat_cats:'포함 분야',stat_pick:'공식 / 상위 엄선',stat_community:'커뮤니티 호평',
stat_tutorials:'튜토리얼',stat_tu_zh:'중국어 튜토리얼',stat_tu_authority:'권위 선정',
stat_tracks:'수익화 트랙',stat_groups:'분류 섹션',stat_tools:'무료 도구 다운로드',stat_res:'리소스와 튜토리얼',
search_offers:'플랫폼, 항목, 태그 검색…',search_res:'플랫폼, 구성, 도메인 접미사 검색…',search_gh:'프로젝트명, 설명, 태그 검색…',
search_sk:'Skill, 레포, 기능, 태그 검색…',search_tu:'튜토리얼, 기관, 태그 검색…',search_mo:'트랙, 수익화 방식, 태그 검색…',
region_all:'전 지역',region_domestic:'국내',region_overseas:'해외',region_dom_int:'국내/국제',region_overseas_dom:'해외/중국 지원',
cadence_all:'전 주기',cadence_daily:'매일',cadence_monthly:'매월',cadence_once:'일회성',cadence_forever:'영구',cadence_usage:'종량제',
status_all:'전 상태',status_ending:'임박 마감',status_active:'정상',status_registered:'등록됨',status_unregistered:'미등록',
res_status_available:'이용 가능',res_status_expired:'만료',
type_all:'전 유형',type_cloud:'클라우드 서버',type_host:'클라우드 호스트',type_serverless:'Serverless',type_hosting:'호스팅 플랫폼',type_domain:'도메인',
period_all:'전 기간',period_today:'오늘 랭킹',period_week:'이번 주 랭킹',
lang_all:'전 언어',level_all:'전 수준',level_beginner:'초급',level_intermediate:'중급',level_advanced:'고급',level_high:'전문가',
tu_lang_zh:'중국어',tu_lang_en:'영어',format_all:'전 형식',
tier_all:'전 티어',tier_100:'★ 공식 선정',tier_50:'추천',tier_20:'실용',tier_10:'관찰 중',tu_tier_100:'★ 권위',
sort_quota:'쿼터로 정렬',sort_deadline:'마감으로 정렬',sort_name:'이름으로 정렬',sort_config:'구성으로 정렬',
sort_rank:'순위로 정렬',sort_stars:'Star 로 정렬',sort_gain:'성장으로 정렬',sort_tier:'티어로 정렬',sort_cat:'분류로 정렬',
sort_tu_name:'제목으로 정렬',sort_tu_org:'기관으로 정렬',sort_mo_group:'섹션으로 정렬',sort_mo_name:'트랙으로 정렬',
all_fields:'전 분야',all_groups:'전 섹션',
meta_cycle:'주기',meta_cadence:'빈도',meta_region:'지역',meta_deadline:'마감',meta_sync:'동기화',meta_claim:'수령 방법',
meta_installs:'설치량: ',meta_discovered:'등록일: ',meta_difficulty:'난이도: ',meta_format:'형식: ',meta_tutorial_lang:'언어: ',meta_duration:'분량: ',
meta_mo_difficulty:'난이도: ',meta_mo_source:'출처: ',mo_way:'수익화 방식: ',mo_logic:'핵심 로직: ',
mo_tools:'무료 도구 / 소프트웨어 다운로드 (',mo_res:'리소스 · 실전 튜토리얼 (',mo_tracks:' 개 트랙',mo_open:'열기 ↗',mo_download:'다운로드 ↗',
mo_group_1:'개인 / 프리랜서 / 소규모 팀용',mo_group_2:'창업자 / 기술 팀 / 기업용',mo_group_3:'가격 정하기와 과금 방법',mo_group_4:'피해야 할 함정과 장기주의',
mo_group_name_1:'I. C진 경량 자산 수익화',mo_group_name_2:'II. B진 중량 서비스와 솔루션',mo_group_name_3:'III. 주류 상업화 과금 모델',mo_group_name_4:'IV. 핵심 돌파 제안',
unit_wan:'만',see_readme:'레포 README 참조',manual_add:'수동 추가',see_page:'행사 페이지 참조',official_deadline:'공식 안내 기준',source_custom:'사용자 지정',
chip_expired:'✕ 만료/마감',chip_ending:'임박 마감',chip_done:'✓ 등록됨',gh_today:'오늘',gh_week:'이번 주',
label_star:'★',label_forks:'⑂',label_gain:'↑',label_lang:'언어: ',label_install_hint:'클릭하여 설치 명령 복사',
open_site:'사이트 열기 ↗',view_record:'기록 보기',fill_record:'등록 결과 작성',ai_register:'AI 등록 보조',del:'삭제',
gh_open:'레포 열기 ↗',gh_ai:'AI 가 프로젝트 읽기',sk_open:'레포 열기 ↗',sk_install:'설치 명령 복사',sk_ai:'AI 가 사용하게',
tu_open:'튜토리얼 열기 ↗',tu_ai:'AI 가 가르쳐 줘',
empty_offers:'조건에 맞는 항목이 없습니다. 필터를 바꿔보세요.',empty_res:'조건에 맞는 리소스가 없습니다. 필터를 바꿔보세요.',
empty_gh:'조건에 맞는 항목이 없습니다. 필터를 바꿔보세요.',empty_sk:'조건에 맞는 Skill 이 없습니다. 필터를 바꿔보세요.',
empty_tu:'조건에 맞는 튜토리얼이 없습니다. 필터를 바꿔보세요.',empty_mo:'조건에 맞는 트랙이 없습니다. 필터를 바꿔보세요.',
profile_title:'등록 프로필',profile_sub:'한 번 작성하면 자동 입력 bookmark 과 AI 등록 보조가 이 정보를 사용합니다. 로컬에만 저장.',
save_profile:'프로필 저장',copy_profile:'프로필 전체 복사',
bookmark_title:'자동 입력 bookmark',bookmark_sub:'아래 버튼을 브라우저 bookmark 바에 드래그하세요. 이후 임의의 등록 페이지에서 클릭하면 저장한 이메일, 전화, 사용자명 등의 항목을 자동 입력합니다(비밀번호는 쓰지 않습니다 — 수동 입력).',
bookmark_link:'✦ 나를 bookmark 에 드래그 · 자동 입력',copy_bookmarklet:'bookmark 코드 복사',bookmark_compat:'Chrome / Edge / QQ 브라우저 지원',
hint_password:'비밀번호는 자동 입력 bookmark 에 쓰이지 않습니다, 등록 페이지에서 수동 입력하세요.',
profile_name:'이름 / 호출명',profile_name_ph:'김철수',profile_email:'기본 이메일',profile_email_ph:'name@example.com',
profile_backupEmail:'백업 이메일',profile_backupEmail_ph:'backup@example.com',profile_phone:'전화번호',profile_phone_ph:'13800000000',
profile_username:'사용자명',profile_username_ph:'myname',profile_github:'GitHub 사용자명',profile_github_ph:'octocat',
profile_region:'지역',profile_region_ph:'중국 / 미국',profile_inviteCode:'초대 코드 / 비고',profile_inviteCode_ph:'선택, 여러 플랫폼 재사용 가능',
records_title:'등록 기록',table_platform:'플랫폼',table_status:'상태',table_account:'계정',table_apikey:'API Key',
table_baseurl:'Base URL',table_quota:'수령 쿼터',table_doc:'자료 링크 / 비고',table_action:'작업',
no_records:'등록 기록이 아직 없습니다. 항목 카드의「사이트 열기」를 클릭하면 자동 생성됩니다.',
st_pending:'등록 대기',st_progress:'진행 중',st_registered:'등록됨',st_failed:'실패',edit:'편집',doc_link:'자료 링크 ↗',custom_activity:'사용자 항목',
log_title:'데이터 업데이트 내역',log_sub:'매일 자동 검색해 무료 Token 항목, 무료 서버/도메인 리소스, GitHub 인기 프로젝트, Agent Skill, 세계 AI 튜토리얼, AI 수익화 트랙 리소스를 분류별로 통합 업데이트합니다. 만료 항목은 자동 표기와 대체, 저질 Skill 은 정리됩니다. 내역은 아래에 보관되며 개인 등록 프로필은 업데이트에 영향을 받지 않습니다.',log_source:'출처: ',uncategorized:'미분류',free_tool:'무료 도구',custom_repo:'사용자 지정',
modal_edit:'편집',modal_cancel:'취소',modal_contact:'연락',contact_wechat:'WeChat',contact_qq:'QQ',contact_close:'닫기',qr_link_title:'내 QR 코드',qr_link_sub:'친구 · 후원 · 무료 그룹 · 탭하여 확대',qr_link_go:'보기 ›',qr_link_tip:'탭하여 QR코드를 보고 스캔하여 추가',qr_modal_title:'내 QR 코드',qr_wx_title:'개인 카드 QR',qr_wx_sub:'스캔하여 친구 추가',qr_pr_title:'후원 QR',qr_pr_sub:'스캔하여 후원',qr_qq_title:'무료 리소스 QQ 그룹',qr_qq_sub:'Shenji-SHENJI 무료 리소스 QQ 그룹: 532897887',qr_tip:'QR코드를 저장한 후 WeChat으로 스캔하면 친구 추가, 후원, 무료 리소스 QQ 그룹 가입이 가능합니다.',
record_title:'등록 기록',rec_status:'상태',rec_account:'계정',rec_account_ph:'이메일 / 전화번호',rec_apikey:'API Key',rec_apikey_ph:'생성 후 붙여넣기',
rec_baseurl:'Base URL',rec_baseurl_ph:'https://api.xxx.com/v1',rec_quota:'수령 쿼터',rec_quota_ph:'예 1억 Token/일',
rec_date:'등록일',rec_doc:'자료 링크 / 로컬 경로',rec_doc_ph:'스크린샷, 문서, 증빙의 링크/경로',rec_notes:'비고',rec_notes_ph:'문제, 인증 코드, 초대 코드 등',save_record:'기록 저장',
tutorial_modal_title:'사용자 튜토리얼 추가',t_title:'튜토리얼 제목 *',t_title_ph:'예 XXX 공식 입문 코스',t_cat:'분야',t_org:'기관 / 저자',t_org_ph:'예 Hugging Face',
t_level:'난이도',t_level_1:'초급',t_level_2:'초급→중급',t_level_3:'중급',t_level_4:'고급',
t_format:'형식',t_format_doc:'문서 강좌',t_format_video:'비디오 강좌',t_format_doc2:'공식 문서',t_format_oss:'오픈소스 튜토리얼',t_format_article:'실전 글',t_format_book:'온라인 서적',t_format_course:'대학교 강좌',
t_lang:'언어',t_duration:'분량 / 시간',t_duration_ph:'예 약 6시간',t_url:'튜토리얼 URL *',t_url_ph:'https://',t_desc:'한 줄 요약 *',t_desc_ph:'이 튜토리얼의 내용',
t_tags:'태그 (쉼표로 구분)',t_tags_ph:'프롬프트, 실전',t_tier:'티어',t_notes:'비고',add_tutorial:'튜토리얼 추가',
skill_modal_title:'사용자 Skill 추가',s_name:'Skill 이름 *',s_name_ph:'예 my-skill',s_cat:'분야',s_cat_other:'기타',s_desc:'설명 *',s_desc_ph:'이 Skill 이 하는 일을 한 줄로',
s_repo:'소스 레포',s_repo_ph:'owner/repo',s_install:'설치 명령',s_install_ph:'npx skills add owner/repo',s_url:'레포 / 문서 URL *',s_url_ph:'https://',
s_tags:'태그 (쉼표로 구분)',s_tags_ph:'효율, 개발 도구',s_tier:'티어',s_notes:'비고',add_skill:'Skill 추가',
custom_modal_res:'사용자 리소스 추가',custom_modal_act:'사용자 항목 추가',c_provider:'플랫폼명 *',c_provider_ph:'예 XX 클라우드',c_title:'항목 제목 *',
c_title_res_ph:'예 영구 무료 1코어 1G 호스트',c_title_act_ph:'예 신규 사용자 1000만 Token',c_type:'리소스 유형',c_type_cloud:'클라우드 서버',c_type_host:'클라우드 호스트',c_type_serverless:'Serverless',c_type_hosting:'호스팅 플랫폼',c_type_domain:'도메인',
c_quota_res:'무료 구성 / 쿼터',c_quota_act:'무료 쿼터',c_quota_ph:'쿼터 설명',c_cadence:'주기',c_cadence_1:'영구',c_cadence_12:'12개월',c_cadence_6:'6개월',c_cadence_3:'1-3개월',c_cadence_once:'일회성',c_cadence_daily:'매일',c_cadence_monthly:'매월',c_cadence_usage:'종량제',
c_url:'등록 / 항목 URL *',c_url_ph:'https://',c_deadline:'마감일',c_method:'수령 방법',c_method_ph:'예 이메일 등록만',c_notes:'비고',add_resource:'리소스 추가',add_activity:'항목 추가',
login_title:'로그인 · 클라우드 동기화',login_app:'SHENJI 리소스 워크벤치',login_sub:'로그인 후 프로필, 기록, 사용자 지정 내용이 자동으로 클라우드 동기화 — 모든 기기에서 일관됩니다.',reg_title:"가입 / 로그인 · 클라우드 동기화",tab_email:"이메일",tab_wechat:"WeChat",tab_phone:"휴대폰",login_email_ph:"이메일 주소 (QQ 메일 지원)",email_login:"가입 / 로그인",login_email_tip:"휴대폰이 필요 없습니다. 첫 이메일 인증으로 자동 가입되며, 함께 비밀번호를 설정할 수 있습니다(이후 계정·비밀번호로 로그인 가능). 이후 같은 이메일로 코드를 받아 로그인합니다. 발송 빈도와 실패 횟수 제한으로 대량 가입을 막습니다.",login_email_pass_ph:"비밀번호 (가입 시 설정, 선택)",login_wechat_tip:"WeChat에서 열면 원터치 인증, PC에서는 QR 코드가 표시됩니다. 인증 후 자동 가입 및 로그인됩니다.",login_phone_tip:"휴대폰 로그인은 선택 사항입니다. 이메일이나 WeChat이 더 편리하고 휴대폰 인증도 필요 없습니다.",login_err_email:"올바른 이메일 주소를 입력하세요",login_locked:"시도 횟수가 너무 많습니다. {n}분 후 다시 시도하세요",login_throttle:"너무 자주 요청했습니다. {n}초 후 다시 시도하세요",login_no_cloud:"클라우드 서비스가 아직 준비되지 않았습니다",nav_center:"마이 센터",pf_nickname:"닉네임",pf_nickname_ph:"닉네임을 입력하세요",pf_group_identity:"기본 정보",pf_group_contact:"연락처",pf_group_accounts:"플랫폼 계정",pf_group_region:"지역",pf_avatar:"아바타 이미지 URL",pf_avatar_ph:"https://example.com/avatar.png (선택)",pf_bio:"자기소개",pf_bio_ph:"간단한 자기소개 (선택)",acct_guest_title:"로그인하지 않음",acct_guest_sub:"로그인하면 여기에서 계정 정보, 로그인 방식, 클라우드 동기화 상태를 확인할 수 있습니다.",acct_btn_login:"가입 / 로그인",acct_unnamed:"닉네임 미설정",acct_signed_in:"로그인됨",acct_provider:"로그인 방식",acct_uid:"계정 ID",acct_cloud_on:"클라우드 동기화 켜짐",acct_cloud_off:"클라우드 동기화 꺼짐",avatar_edit:"탭하여 업로드",avatar_err_type:"이미지 파일을 선택하세요",avatar_err_size:"이미지는 {n}MB를 넘을 수 없습니다",avatar_ok:"아바타가 업데이트되었습니다",id_allocating:"할당 중…",fancy_pool_title:"프리미엄 ID 풀",fancy_pool_desc:"이 번호들은 자동 할당되지 않으며 향후 프리미엄 ID 시스템을 위해 보류됩니다: 짧은 번호(1~5자리)와 패턴 번호(반복, 연속, ABAB 등).",fancy_pool_intro:"프리미엄 ID 풀에는 자동 할당에서 제외된 번호가 모입니다. 계정에는 100000부터 순서대로 일반 번호가 할당되며 패턴 번호는 자동으로 건너뜁니다.",fancy_pool_note:"향후 프리미엄 ID 시스템에서 선택, 교환, 멤버십 혜택으로 활용할 수 있습니다. 현재는 표시만 되며 구매는 불가합니다.",region_prov_ph:"성 선택",region_city_ph:"시 선택",region_dist_ph:"구/현 선택",
login_phone:'전화번호',send_code:'코드 받기',login_code:'SMS 코드',phone_login:'로그인',login_err_phone:'올바른 11자리 전화번호를 입력하세요',login_err_code:'코드를 입력하세요',login_err_otp:'먼저 코드를 받으세요',toast_auth_cb:'인증 콜백에 유효한 로그인 방법이 없습니다',tab_pwd:'계정·비밀번호',login_pwd_email_ph:'이메일 주소',login_pwd_pass_ph:'비밀번호 (최소 6자)',login_pwd_nick_ph:'닉네임 (가입 시 필수)',login_pwd_submit:'회원가입 / 로그인',login_pwd_tip:'로컬 계정 체계: 계정과 비밀번호는 이 브라우저(localStorage)에만 저장되며 클라우드로 전송되지 않고 인증 코드도 필요 없습니다. 비밀번호는 Base64로 인코딩하여 저장(암호화 아님)하며, 가입 시 닉네임을 입력해야 하고 이메일 중복 확인 후 자동 로그인됩니다.',login_pwd_err_email:'올바른 이메일 주소를 입력하세요',login_pwd_err_pass:'비밀번호는 최소 6자 이상이어야 합니다',login_pwd_err_wrong:'이메일 또는 비밀번호가 올바르지 않습니다',login_pwd_err_nick:'닉네임을 입력하세요 (가입 시 필수)',login_pwd_ok_login:'로그인 성공 (로컬 계정)',login_pwd_ok_register:'가입 완료, 환영합니다 (로컬 계정)',
title_xiaodou:'신기·SHENJI·소두 코드 풀',sub_xiaodou:'커뮤니티 공개 초대 코드 · 자동 새로고침 · 원터프 복사 · 로컬 기록',
xd_notice:'<b>소두 코드 풀 안내：</b>커뮤니티에서 공유한 소두 초대 코드(X / Weibo / Zhihu / LINUX DO)를 모아 5초마다 자동 동기화하는 비공식 페이지입니다. "사용 가능할 수 있음"은 커뮤니티에 사용 불가 보고가 없다는 뜻일 뿐이며, 코드당 1회 선착순입니다. "시도함" 표시는 이 브라우저에만 저장되며 업로드되지 않습니다. 각 플랫폼 규칙을 지키고 불법 용도로 사용하지 마세요.',
xd_badge:'커뮤니티 수집 · 비공식',xd_slogan:'신의 눈으로 만물의 기를 보다.',xd_hero_desc:'공개된 소두 초대 코드를 모아 자동 새로고침, 원터프 복사, 시도한 코드 로컬 기록을 지원합니다.',
xd_refresh_now:'지금 새로고침',xd_open_source:'원본 사이트 열기',xd_live:'실시간 동기화',xd_loading:'불러오는 중…',xd_synced:'동기화됨: ',xd_fetch_fail:'불러오기 실패, 나중에 다시 시도',
xd_stat_total:'전체 코드',xd_stat_avail:'사용 가능할 수 있음',xd_stat_used:'사용됨/의심',xd_stat_tried:'로컬 시도됨',
xd_search_ph:'코드, 작성자 검색…',xd_status_all:'모든 상태',xd_status_avail:'사용 가능할 수 있음',xd_status_used:'사용됨/의심',xd_status_tried:'로컬 시도됨',xd_status_confirmed:'사용 확인됨',
xd_sort_new:'최신 게시순',xd_sort_expiry:'유효기간순',xd_sort_replies:'답글순',
xd_copy:'코드 복사',xd_mark_tried:'시도함',xd_undo_tried:'취소',xd_tried:'시도함으로 표시',xd_untried:'표시 취소',xd_refreshed:'코드 풀 새로고침됨',
xd_expiry:'유효 기간',xd_replies:'개 답글',xd_min_ago:'분 전',xd_hour_ago:'시간 전',xd_day_ago:'일 전',xd_empty:'조건에 맞는 코드가 없습니다',
title_patrol:'순찰 센터',sub_patrol:'동기화 · 링크 · 데이터, 세 가지 순찰을 한눈에',
patrol_notice:'<b>순찰 센터 안내:</b> 이 워크벤치는 로컬 정적 페이지입니다. git 푸시와 전체 웹 검색은 WorkBuddy 예약 작업이 백그라운드에서 실행하며 브라우저에서 직접 트리거할 수 없습니다. 아래 상태는 데이터 파일과 로컬 기록에서 가져옵니다. "명령 생성"을 복사해 WorkBuddy에 붙여넣으면 순찰을 즉시 실행합니다. 링크 연결 확인은 브라우저에서 실제로 실행되며 결과는 로컬에만 저장됩니다.',
patrol_stat_total:'수록 항목',patrol_stat_offers:'무료 할당량',patrol_stat_resources:'서버 / 도메인',patrol_stat_bad:'링크 이상',
patrol_sync_title:'① 정기 동기화 순찰',patrol_sync_sub:'로컬 변경을 확인하고 자동 커밋해 GitHub로 푸시합니다. 매시간 :00/:15/:30/:45에 백그라운드 실행.',
patrol_sync_repo:'저장소',patrol_sync_branch:'브랜치',patrol_sync_freq:'주기',patrol_sync_freq_val:'매시간 :00/:15/:30/:45',patrol_sync_last:'최근 동기화',
patrol_btn_sync:'동기화 순찰 명령 생성',patrol_btn_history:'로컬 실행 기록',
patrol_link_title:'② 링크 연결 순찰',patrol_link_sub:'브라우저에서 각 플랫폼 공식 사이트에 실제로 접속해 확인합니다(대상 사이트 CORS 정책에 따라 참고용). 결과는 로컬에만 저장됩니다.',
patrol_btn_link_run:'링크 검사 시작',patrol_btn_stop:'중지',patrol_scope_offers:'무료 할당량',patrol_scope_resources:'서버 / 도메인',patrol_scope_all:'전체',
patrol_link_empty:'아직 검사하지 않았습니다. "링크 검사 시작"을 클릭하면 실행되고 결과가 로컬에 저장됩니다.',patrol_link_checked:'검사 시각',
patrol_state_ok:'접속 가능',patrol_state_bad:'접속 불가',patrol_state_wait:'검사 중',
patrol_badge_auto:'자동 (백그라운드)',patrol_badge_ok:'전부 정상',patrol_badge_issue:'{n}건 이상',patrol_badge_none:'미검사',
patrol_no_targets:'이 분류에 검사할 링크가 없습니다',patrol_stopped:'중지됨',patrol_link_done:'검사 완료: 총 {n}건, 이상 {b}건',patrol_no_records:'로컬 실행 기록이 없습니다',
patrol_update_title:'③ 매일 데이터 업데이트 순찰',patrol_update_sub:'새로운 무료 토큰, 리소스, 랭킹, 뉴스를 전체 검색해 중복 제거하고 만료 항목을 정리합니다. 매일 09:00에 백그라운드 실행.',
patrol_update_next:'예약',patrol_update_last:'최근 업데이트',patrol_update_daily:'매일 09:00',patrol_update_none:'업데이트 기록이 없습니다',
patrol_btn_update:'업데이트 순찰 명령 생성',patrol_btn_goto_log:'전체 기록 보기',
login_or:'또는 다른 방법',wechat_login:'WeChat 원 tap 로그인',login_tip:'로그인 없이도 워크벤치를 사용할 수 있습니다 — 데이터는 로컬 브라우저에 저장됩니다. 로그인 후에는 클라우드에 동기화되어 어느 기기에서도 이어질 수 있습니다.',login_user:'로그인한 사용자',
deadline_expired:'✕ 만료',deadline_today:'오늘 마감',deadline_tomorrow:'내일 마감',deadline_left:'( 남은 ',deadline_days:' 일)',deadline_long:'장기 유효',
toast_record_created:'진행 중 기록을 생성했습니다 — 등록 후 결과를 작성하세요',toast_gh_ai:'프로젝트 요약 명령을 복사했습니다, WorkBuddy 대화에 붙여넣기',
toast_sk_install:'설치 명령을 복사했습니다 — 실행 전에 SKILL.md 를 읽으세요',toast_sk_ai:'Skill 평가 명령을 복사했습니다, WorkBuddy 대화에 붙여넣기',
toast_tu_ai:'학습 명령을 복사했습니다, WorkBuddy 대화에 붙여넣기',toast_deleted:'삭제했습니다',toast_record_saved:'기록을 로컬에 저장했습니다',toast_login_required:"사용자 프로젝트를 관리하려면 먼저 로그인하세요",
toast_ai:'보조 명령을 복사했습니다, WorkBuddy 대화에 붙여넣기',toast_profile_saved:'프로필을 로컬에 저장, bookmark 이 업데이트되었습니다',
toast_copied:'클립보드에 복사했습니다',toast_copy_fail:'복사 실패, 수동으로 선택하세요',toast_bookmarklet:'먼저 이 버튼을 브라우저 bookmark 바에 드래그하세요',
toast_contact:'복사 후 WeChat / QQ 에 붙여넣어 친구 추가할 수 있습니다. 스크린샷으로도 저장 가능합니다.',toast_tutorial_added:'튜토리얼을 추가했습니다',toast_skill_added:'Skill 을 추가했습니다',toast_custom_added:'추가했습니다',
toast_export:'백업을 다운로드했습니다',toast_import_ok:'백업 가져오기 성공',toast_import_fail:'파일 형식이 올바르지 않습니다',toast_login_ok:'로그인 성공, 클라우드 데이터를 동기화했습니다',
toast_logout:'로그아웃했습니다',toast_code_sent:'인증 코드를 보냈습니다',toast_tutorial_fields:'제목, 요약, 링크를 입력하세요',toast_skill_fields:'이름, 설명, 링크를 입력하세요',toast_custom_fields:'플랫폼명, 제목, 링크를 입력하세요',
confirm_del_skill:'이 사용자 Skill 을 삭제할까요?',confirm_del_tutorial:'이 사용자 튜토리얼을 삭제할까요?',confirm_del_record:'이 기록을 삭제할까요?',confirm_del_custom:'이 항목을 삭제할까요?',
boot_skip:'건너뛰기 SKIP ›',boot_enter:'SHENJI 로 진입 →',boot_brand:'SHENJI',boot_slogan:'신의 눈으로 만물의 이치를 관하다',boot_init:'SHENJI 커널 초기화 중',lang_title:'인터페이스 언어',
nav_news:'AI 뉴스',nav_projects:'프로젝트',title_news:'AI 뉴스',sub_news:'매일 전체 웹에서 당일 AI 뉴스를 검색하여 자동 중복 제거',title_projects:'프로젝트',sub_projects:'운영 중인 AI 프로젝트, 클릭 한 번으로 접근',notice_news:'AI 뉴스: 매일 전체 웹에서 당일 관련 AI 뉴스와 동향을 검색하고 중복을 제거하여 본 섹션에 추가하며 시간 내림차순으로 정렬합니다. 새로운 AI 뉴스는 여기에서 자동으로 표시됩니다.',notice_projects:'프로젝트: 운영 중인 AI 프로젝트 작품을 모아 클릭 한 번으로 접근합니다. "프로젝트 추가"로 언제든 새 프로젝트를 추가할 수 있으며, 추가한 프로젝트는 자동으로 클라우드에 동기화됩니다.',stat_news:'뉴스 총수',stat_news_today:'오늘 추가',stat_news_sources:'뉴스 소스',stat_projects:'프로젝트 총수',stat_projects_custom:'사용자 프로젝트',search_news:'뉴스 제목, 요약 검색…',search_projects:'프로젝트 이름, 태그 검색…',news_range_all:'전체 기간',news_range_today:'오늘',news_range_7d:'최근 7일',news_source:'출처',news_view:'원문 보기',news_empty:'아직 뉴스가 없습니다. 매일 업데이트 후 자동 표시됩니다.',projects_empty:'아직 프로젝트가 없습니다. "프로젝트 추가"로 시작하세요.',btn_add_project:'프로젝트 추가',project_modal_title:'프로젝트 추가',p_name:'프로젝트 이름',p_name_ph:'프로젝트 이름을 입력하세요',p_desc:'설명',p_desc_ph:'프로젝트에 대한 간단한 설명',p_url:'프로젝트 URL',p_url_ph:'프로젝트 링크를 입력하세요',p_tags:'태그 (쉼표 구분)',p_tags_ph:'여러 태그는 쉼표로 구분하세요',project_open:'프로젝트 열기',custom_tag:'사용자',toast_project_fields:'프로젝트 이름, 설명, URL을 입력하세요',toast_project_added:'프로젝트가 추가되었습니다',src_orig:'원문',src_web:'웹 보충',src_webupd:'웹 업데이트',src_user:'사용자 제공',type_cloud:'클라우드 서버',type_vm:'클라우드 VM',type_serverless:'Serverless',type_hosting:'호스팅 플랫폼',type_domain:'도메인',type_vhost:'가상 호스트',type_db:'데이터베이스',cd_daily:'매일',cd_monthly:'매월',cd_once:'한 번만',cd_perm:'영구',cd_usage:'사용량 기반',cd_weekly:'주간',cd_year:'연간',cd_12m:'12개월',cd_6m:'6개월',cd_12mperm:'12개월 + 영구',cd_permonce:'영구 + 한 번만',cd_45d:'45일마다 갱신',cd_renewyear:'연간 갱신',cd_13m:'1-3개월',reg_domestic:'국내',reg_overseas:'해외',reg_domintl:'국내 / 국제',reg_ovdom:'해외 / 국내 가능',lv_beginner:'초보자',lv_intermediate:'중급',lv_advanced:'고급',lv_high:'상급',lv_b2i:'초보 → 중급',lv_b2a:'초보 → 고급',lg_zh:'중국어',lg_en:'영어',tk_download:'다운로드 및 설치',tk_web:'웹 진입',tk_selfhost:'오픈소스 자체 호스팅',nav_airdrop:'무료 에어드롭',title_airdrop:'무료 에어드롭 프로젝트',sub_airdrop:'자본금 0원 참여 · 규칙 투명 · 수령 가이드와 안전 팁',notice_airdrop:'<b>무료 에어드롭 프로젝트：</b> 자본금 없이 참여 가능하고 규칙이 투명하며 검증 가능한 프로젝트만 기록하며, 수령 가이드와 안전 팁을 제공합니다. 매일 00:00에 전체 웹에서 새로운 에어드롭을 검색하여 중복 제거 후 추가하고, 자체 점검 통과 후에만 동기화합니다. <b>프로젝트 추가는 관리자 전용</b> (왼쪽 상단 브랜드 이름 5회 연속 탭으로 관리자 모드 활성화)이며 일반 방문자는 보기만 가능합니다. 에어드롭에는 위험이 있으므로 참여 전 반드시 공식 규칙을 읽고 가짜 페이지에 주의하세요.',stat_airdrop:'기록된 에어드롭',stat_airdrop_claim:'수령 진행 중',stat_airdrop_custom:'사용자 프로젝트',search_airdrop:'프로젝트 이름, 체인, 태그 검색…',airdrop_empty:'아직 에어드롭이 없습니다. 매일 업데이트 후 자동 표시됩니다.',btn_add_airdrop:'＋ 에어드롭 추가',airdrop_modal_title:'에어드롭 추가',a_name:'프로젝트 이름 *',a_name_ph:'예 AS Aster 6단계',a_desc:'설명 *',a_desc_ph:'프로젝트 내용과 무료로 참여 가능한 이유',a_url:'공식 / 수령 링크 *',a_url_ph:'공식 링크를 입력하세요',a_chain:'체인 / 네트워크',a_chain_ph:'예 BSDC / ETH / SOL',a_reward:'보상',a_reward_ph:'예 64,000,000 ASTER',a_claim:'수령 방법',a_claim_ph:'예 지갑 연결 후 수령',a_deadline:'수령 마감',a_steps_t:'수령 가이드',a_safety_t:'안전 팁',a_tags:'태그 (쉼표 구분)',a_tags_ph:'에어드롭, 무료, 진행 중',toast_airdrop_fields:'프로젝트 이름, 설명, URL을 입력하세요',toast_airdrop_added:'에어드롭 프로젝트가 추가되었습니다',confirm_del_airdrop:'이 사용자 에어드롭 프로젝트를 삭제하시겠습니까?',toast_admin_only:'관리자만 수행할 수 있습니다. 관리자 모드를 먼저 켜세요',
skcat_agent:'Agent 개발 / 워크플로',skcat_cloud:'클라우드 서비스 / 운영',skcat_fe:'프린트엔드 디자인',skcat_fe_ds:'프린트엔드 디자인 / 디자인 시스템',skcat_be:'백엔드 개발 / Rust',skcat_mm:'멀티미디어 제작',skcat_sec:'보안 감사',skcat_dev:'개발 공학',skcat_opt:'스킬 최적화 / Agent',skcat_eff_cloud:'효율 / 클라우드 드라이브',skcat_eff_collab:'효율 / 협업',skcat_mem:'효율 및 메모리',skcat_data:'데이터 연구',skcat_office:'문서 사무',skcat_browser:'브라우저 자동화',skcat_game:'게임 개발 / 게임 효과',skcat_mkt:'마케팅 성장',skcat_video_agent:'영상 제작 / Agent',skcat_video_cam:'영상 제작 / 카메라 워크',skcat_res:'리소스 카탈로그',tucat_aigc:'AIGC 창의성과 시각 디자인',tucat_biz:'AI 비즈니스 전략과 제품',tucat_gov:'AI 안전, 거버넌스와 윤리',tucat_wf:'AI 워크플로와 자동화',tucat_agent:'Agent 개발',tucat_agent_gc:'Agent 개발 / Google Cloud',tucat_agent_mcp:'Agent 개발과 MCP',tucat_agent_pat:'Agent 개발과 디자인 패턴',tucat_emb:'구현 지능과 하드웨어 AI',tucat_llm:'대규모 모델 응용 및 개발',tucat_ml:'머신러닝 기초',tucat_gpu:'심층 학습 / GPU 계산',
fmt_nb_mini:'Notebook 미니 강의',fmt_nb:'Notebook 강의',fmt_yt:'YouTube 영상',fmt_col:'칼럼',fmt_col_pod:'칼럼 / 팟캐스트',fmt_zhrepo:'중국어 강의 + 코드 저장소',fmt_gpulab:'클라우드 GPU Lab',fmt_lab:'인터랙티브 랩',fmt_recipe:'코드 레시피',fmt_spec:'온라인 특별 강의',fmt_book:'온라인 책',fmt_manual:'온라인 매뉴얼',fmt_course:'온라인 강의',fmt_courselab:'온라인 강의 + Lab',fmt_sec:'보안 가이드',fmt_doc:'공식 문서',fmt_fw:'공식 프레임워크',fmt_guide:'실전 가이드',fmt_article:'실전 글',fmt_oszh:'오픈소스 중국어 강의',fmt_os:'오픈소스 튜토리얼',fmt_oslib:'오픈소스 튜토리얼 라이브러리',fmt_osdoc:'오픈소스 문서',fmt_oscourse:'오픈소스 강의',fmt_osproj:'오픈소스 프로젝트',fmt_doct:'문서 튜토리얼',fmt_docc:'문서 강의',fmt_law:'법규 해설',fmt_series:'영상 시리즈',fmt_video:'영상 강의',fmt_res:'리소스 가이드',fmt_uni:'대학교 강의',mg_c_light:'1. C사이트 경량 자산 수익화',mg_b_service:'2. B사이트 중량 서비스와 솔루션',mg_b_content:'2. 콘텐츠와 트래픽 수익화',mg_model:'3. 주류 상업 수익 모델',mg_b_svc2:'3. B사이트 서비스 수익화',mg_brand:'4. 개인 브랜딩 수익화',mg_advice:'4. 핵심 돌파 제안',
admin_builtin:'내장',admin_custom:'사용자 정의',admin_total:'합계',admin_overview:'워크벤치 개요',admin_overview_desc:'모든 섹션의 내장·사용자 정의 항목 실시간 통계',admin_search:'전체 검색',admin_search_desc:'모든 섹션의 이름, 요약, 태그, URL 검색',admin_search_ph:'키워드를 입력해 모든 섹션 검색…',admin_search_hint:'위에 키워드를 입력하면 모든 섹션의 항목을 검색합니다',admin_search_none:'일치하는 항목이 없습니다',admin_search_found:'검색 결과',admin_locate:'이동',admin_manage:'사용자 정의 콘텐츠 관리',admin_manage_desc:'모든 섹션의 사용자 정의 항목을 관리합니다. 내장 항목은 읽기 전용입니다',admin_custom_empty:'사용자 정의 항목이 없습니다. 관리자 모드를 켠 뒤 각 섹션의 ＋ 추가를 사용하세요.',admin_health:'데이터 상태 점검',admin_health_desc:'중복 ID, 잘못된 링크, 누락된 주요 필드를 확인합니다',admin_health_run:'점검 시작',admin_health_running:'모든 섹션 점검 중…',admin_health_ok:'문제가 없습니다. 데이터가 정상입니다.',admin_health_found:'발견된 문제',admin_health_dup:'중복 ID',admin_health_url:'잘못된 링크',admin_health_missing:'주요 필드 누락',admin_gate_title:'관리자 인증',admin_gate_desc:'이 영역은 관리자만 사용할 수 있습니다. 관리자 비밀번호를 입력하세요',admin_gate_ph:'관리자 비밀번호 입력',admin_gate_submit:'인증 후 이동',admin_gate_wrong:'비밀번호가 틀렸습니다. 다시 입력하세요',admin_gate_ok:'인증 완료. 관리자 모드가 활성화되었습니다',
nav_admin:'관리 시스템',ps_registered:'등록됨',ps_completeness:'프로필 완성도',ps_cloud:'클라우드 동기화',admin_entry_sub:'관리자 진입 · 인증 필요',reg_avatar:'아바타',reg_avatar_tip:'아래 기본 아바타를 선택하거나 왼쪽 아바타를 눌러 직접 업로드 (선택)',adm_title:'관리 콘솔',adm_nav_cap:'모듈',adm_tab_overview:'개요',adm_tab_content:'콘텐츠 관리',adm_tab_search:'전체 검색',adm_tab_fancy:'특별 번호',adm_tab_health:'상태 점검',adm_tab_users:'사용자 등록',adm_users_title:'사용자 등록 관리',adm_users_desc:'이 기기에 등록된 사용자의 닉네임, 이메일, 등록 시간 확인, 검색 및 삭제 지원',adm_users_count:'등록 사용자',adm_users_latest:'최신 등록',adm_users_col_name:'닉네임',adm_users_col_email:'이메일',adm_users_col_time:'등록 시간',adm_users_col_ops:'작업',adm_users_search:'닉네임 또는 이메일 검색',adm_users_empty:'등록된 사용자가 없습니다',adm_users_del:'삭제',adm_users_del_confirm:'이 사용자를 삭제하시겠습니까? 계정이 더 이상 로그인할 수 없습니다.',adm_users_del_done:'사용자 삭제 완료',adm_users_note:'등록 정보는 이 브라우저에만 저장되며 브라우저 데이터를 지우면 사라집니다. 기기 간 관리에는 클라우드 서비스 사용을 권장합니다.',adm_tab_backup:'백업',adm_console_ver:'콘솔 v2',adm_state_on:'활성',adm_state_off:'비활성',adm_state_all:'모든 상태',adm_filter_all:'모든 섹션',adm_add:'항목 추가',adm_batch_del:'일괄 삭제',adm_col_name:'이름',adm_col_section:'섹션',adm_col_state:'상태',adm_col_link:'링크',adm_col_ops:'작업',adm_no_items:'일치하는 항목이 없습니다',adm_edit:'편집',adm_enable:'활성화',adm_disable:'비활성화',adm_save:'저장',adm_saved:'변경 사항이 저장되었습니다',adm_toggled:'상태가 변경되었습니다',adm_select_first:'삭제할 항목을 먼저 선택하세요',adm_confirm_batch:'선택한 {n}개의 사용자 지정 항목을 삭제할까요? 되돌릴 수 없습니다.',adm_content_desc:'사용자 지정 항목 필터, 편집, 활성화, 일괄 삭제',adm_backup_hint:'백업에는 프로필, 등록 기록, 사용자 지정 항목이 포함됩니다. 가져오기는 현재 데이터를 덮어씁니다.',admin_state_on:'관리자 모드 켜짐',admin_state_off:'관리자 모드 꺼짐',admin_state_desc_on:'사용자 지정 항목을 편집하고 삭제할 수 있습니다',admin_state_desc_off:'읽기 전용 · 오른쪽 스위치를 켜서 관리',admin_fancy_title:'특별 번호 설정',admin_fancy_desc:'특별 번호 풀의 번호, 설명, 메모를 설정합니다. 저장하면 즉시 반영됩니다(이 브라우저에만 저장).',admin_fancy_numbers:'번호 목록(한 줄에 하나, 쉼표로 구분 가능)',admin_fancy_intro:'풀 설명',admin_fancy_note:'메모',admin_fancy_save:'설정 저장',admin_fancy_saved:'설정이 저장되었습니다',admin_fancy_empty:'번호를 하나 이상 입력하세요',admin_fancy_ph:'예: 100000',admin_fancy_preview:'현재 미리보기',reg_age:'나이',reg_age_ph:'나이 입력',reg_qq:'QQ 번호',reg_qq_ph:'QQ 번호 입력',reg_wechat:'WeChat ID',reg_wechat_ph:'WeChat ID 입력'

},
de:{
doc_title:'SHENJI · GOD AI — Mit dem Auge des Gottes die Mechanismen aller Dinge betrachten',
meta_desc:'SHENJI Resource Workbench: kostenlose Token-Kontingente, kostenlose Server und Domains, GitHub-Trends, AI-Tutorials und Skills, Airdrop-Projekte und tägliche AI-News – jeden Tag automatisch aktualisiert.',
brand_name:'SHENJI · GOD AI',brand_en:'SHENJI · GOD AI',brand_slo:'Mit dem Auge des Gottes die Mechanismen aller Dinge betrachten',
slogan:'Mit dem Auge des Gottes die Mechanismen aller Dinge betrachten',
nav_offers:'Alle kostenlosen Token-Ressourcen',nav_xiaodou:'Bohnen-Code-Pool',nav_resources:'Server / Domain',nav_github:'GitHub-Ranking',nav_skills:'Skill-Sammlung',
nav_tutorials:'AI-Tutorials',nav_monetization:'AI-Monetarisierung',nav_profile:'Profil',nav_records:'Einträge',nav_patrol:'Überwachungscenter',nav_log:'Update-Log',
side_update:'Täglich 09:00 automatisch aktualisiert',side_saved:'Daten lokal gespeichert · Nicht hochgeladen',side_lastupdate:'Zuletzt aktualisiert',upd_tip_tpl:'{n} Einträge aktualisiert · {date}',
side_contact:'Kontakt · Zum Kopieren klicken',side_wechat:'WeChat',side_qq:'QQ',side_copy:'Kopieren',
btn_login:'☁ Login-Synchronisierung',admin_on:'Admin-Modus aktiviert',admin_off:'Admin-Modus deaktiviert',emoji_title:'Emoji',emoji_hint:'Klicken Sie auf ein Emoji, um es am Ende des Namens einzufügen; danach können Sie weiter Text eingeben',pf_nickname_hint:'Emoji unterstützt, bis zu 32 Zeichen',pf_nickname_max:'Name erlaubt bis zu 32 Zeichen (inkl. Emoji)',emoji_close:'Schließen',emoji_cat_common:'Häufig',emoji_cat_symbols:'Symbole',btn_logout:'Abmelden',btn_contact:'✆ Kontakt',btn_export:'⬇ Backup exportieren',btn_share:'Teilen',share_btn_tip:'Workbench mit Freunden teilen',share_title:'Teilen · Zum Öffnen scannen',share_desc:'QR-Code scannen oder Link unten kopieren, um die SHENJI Workbench zu teilen — Freunde öffnen sie per Handy-Scan sofort.',share_copy:'Link kopieren',share_download:'QR herunterladen',
btn_import:'⬆ Backup importieren',btn_add_offer:'＋ Angebot hinzufügen',btn_add_resource:'＋ Ressource hinzufügen',
btn_add_skill:'＋ Skill hinzufügen',btn_add_tutorial:'＋ Tutorial hinzufügen',
title_offers:'Gratis-Token-Quota',sub_offers:'Kanäle gebündelt · Registrierungsassistent · Automatisch gespeichert',
title_resources:'Gratis-Server / VPS / Domain',sub_resources:'Dauerhaft freie Ebenen, Testguthaben und gratis Domains an einem Ort',
title_github:'GitHub-Trending-Ranking',sub_github:'Heute- & Wochen-Trending-Projekte, täglich automatisch aktualisiert',
title_skills:'Große Skill-Sammlung',sub_skills:'Kuratierte Agent Skills aus zehn Bereichen · Tägliche Entdeckung und Auslesung',
title_tutorials:'AI-Tutorials',sub_tutorials:'Lernlandschaften in sechs Bereichen · Globale Qualitäts-Tutorials, täglich aktualisiert',
title_monetization:'AI-Monetarisierung und Track-Überblick',sub_monetization:'Vier Blöcke · 15 Tracks · Globale Tools und Praxis-Tutorials',
title_profile:'Profil',sub_profile:'Einmal ausfüllen, überall wiederverwenden',
title_records:'Registrierungseinträge',sub_records:'Accounts, API-Keys und Dokumentationsarchiv',
title_log:'Update-Log',sub_log:'Tägliche automatische Entdeckung und Zusammenführung neuer Angebote',
notice_offers:'<b>Über die Auto-Registrierung:</b>SMS-Codes, Echtnamen-Verifikation und Mensch-Checks müssen von Ihnen selbst durchgeführt werden — die Workbench kann nicht für Sie übernehmen. Sie füllt ablefähige Felder automatisch aus, speichert Accounts und Keys jeder Plattform und erzeugt Registrierungs-Assistenten-Befehle. Abgelaufene Angebote werden rot「Abgelaufen/Frist」markiert und ans Ende verschoben; tägliche Aufgaben ergänzen Ersatzangebote. Eingetragene Einträge werden nicht gelöscht. Daten bleiben nur im lokalen Browser und werden nicht hochgeladen.',
notice_resources:'<b>Frei-Ressource-Falle:</b>「Dauerhaft frei」ist meist mit Bedingungen verbunden — Kreditkartenprüfung, regionale Bestandslimits, Rücknahme bei Leerlauf oder automatische Bezahlung nach Ablauf. Ziehen Sie zuerst Budget-Warnungen ein; speichern Sie einzigartige Daten nicht auf freien Maschinen. Freenom-Gratis-.tk-Domains wurden 2024 eingestellt — meiden Sie Anbieter, die noch Bezug versprechen.',
notice_github:'<b>Tages-Ranking-Schnappschuss:</b>Daten werden aus den GitHub Trending-Listen von heute und der Woche gescraped und täglich 09:00 automatisch aktualisiert.「Heute +N / Woche +N」sind Neu-Stars im Ranking-Zeitraum, nicht Gesamtstars. Auf eine Karte klicken, um das Repo zu öffnen, oder「Projekt mit AI lesen」für einen chinesischen Zusammenfassungsbefehl.',
notice_skills:'<b>Vor der Installation prüfen:</b>Ein Skill ist ein ausführbares Fähigkeitenpaket — lesen Sie vor der Installation unbedingt SKILL.md und Abhängigkeiten im Repo; bevorzugen Sie offizielle Repos und Projekte mit hohen Ist-Installationszahlen auf skills.sh. Jeder Eintrag bietet einen Install-Befehl, zum Kopieren klicken. Tägliche Aufgaben sieben nach Reputation, Wartung und Installs: gute neue Skills werden automatisch hinzugefügt, Name-squatting-Klone, lange ungepflegte oder offensichtlich niedrigqualitative werden entfernt und im Log erfasst.',
notice_tutorials:'<b>AI-Lernlandschaften in sechs Bereichen:</b>Priorisiert offizielle Kurse, Universitäts-MOOCs, Open-Source-Projekte und direkt praxisfähige chinesische Materialien, jedes mit Institution, Niveau, Format und Sprache versehen. Einige Kurse sind「frei hostig」, aber Zertifikate kosten Geld, und Code-Übungen können pay-per-use-APIs aufrufen — setzen Sie vorher eine Quota-Grenze. Tägliche Aufgaben ergänzen weiter Tutorials aus aller Welt in diesen sechs Kategorien.',
notice_monetization:'<b>AI-Monetarisierungs- und Track-Klassifikations-Überblick:</b>Ordnet 15 Tracks in vier Blöcken:「C-Seite leichte Assets / B-Seite ydelse Dienstleistungen / Preismodelle / Ausbruchs-Empfehlungen」. Jeder Track listet Monetarisierungsmethoden, Kernlogik, global einsetzbare Tool-Ressourcen und Praxis-Tutorials, zusätzlich separat<b>offizielle Download-Links der verwendeten kostenlosen Tools/Software</b>(nur offizielle Download-Seiten, offizielle Eingänge oder Open-Source-Repos; Frei-Version-Umfang laut offizieller Webseite). Das Track-Framework stammt aus Ihrem Originaltext, ergänzende Ressourcen aus global veröffentlichten Qualitätsmaterialien, täglich automatisch aktualisiert. Monetarisierungserträge sind individuell — beurteilen Sie rational und operieren Sie rechtmäßig.',
notice_records:'Klick auf「Webseite öffnen」auf einer Angebots-Karte erzeugt automatisch einen laufenden Eintrag; nach der Registrierung「Registrierungsergebnis eintragen」klicken, um Account, API-Key und Dokumentationslink zu speichern. Alle Einträge können als Backup exportiert werden.',
stat_tokens:'Gratis-Token-Kanäle',stat_ending:'Innerhalb 7 Tage fällig',stat_expired:'Abgelaufen (auto-markiert)',stat_done:'Registriert',
stat_resources:'Gratis-Ressourcen',stat_forever:'Dauerhaft / lebenslang frei',stat_res_expired:'Abgelaufene Ressourcen',stat_updates:'Daten-Updates',
stat_gh:'Trend-Projekte',stat_gh_today:'Heute-Liste',stat_gh_week:'Wochen-Liste',stat_stars:'Gesamt-Stars',
stat_skills:'Skills',stat_cats:'Abdeckte Bereiche',stat_pick:'Offiziell / Top-Auswahl',stat_community:'Community-Favoriten',
stat_tutorials:'Tutorials',stat_tu_zh:'Chinesische Tutorials',stat_tu_authority:'Autoritäre Auswahl',
stat_tracks:'Monetarisierungs-Tracks',stat_groups:'Klassifikationsblöcke',stat_tools:'Gratis-Tool-Downloads',stat_res:'Ressourcen & Tutorials',
search_offers:'Plattform, Angebot, Tags suchen…',search_res:'Plattform, Konfiguration, Domain-Suffix suchen…',search_gh:'Projektname, Beschreibung, Tags suchen…',
search_sk:'Skill, Repo, Funktion, Tags suchen…',search_tu:'Tutorial, Institution, Tags suchen…',search_mo:'Track, Monetarisierung, Tags suchen…',
region_all:'Alle Regionen',region_domestic:'Inland',region_overseas:'Ausland',region_dom_int:'Inland/Intl',region_overseas_dom:'Ausland/China-fähig',
cadence_all:'Alle Häufigkeiten',cadence_daily:'Täglich',cadence_monthly:'Monatlich',cadence_once:'Einmalig',cadence_forever:'Dauerhaft',cadence_usage:'Nutzungsbasiert',
status_all:'Alle Status',status_ending:'Gleich fällig',status_active:'Aktiv',status_registered:'Registriert',status_unregistered:'Nicht registriert',
res_status_available:'Verfügbar',res_status_expired:'Abgelaufen',
type_all:'Alle Typen',type_cloud:'Cloud-Server',type_host:'Cloud-Host',type_serverless:'Serverless',type_hosting:'Hosting-Plattform',type_domain:'Domain',
period_all:'Alle Perioden',period_today:'Heute-Liste',period_week:'Wochen-Liste',
lang_all:'Alle Sprachen',level_all:'Alle Niveaus',level_beginner:'Anfänger',level_intermediate:'Mittel',level_advanced:'Fortgeschritten',level_high:'Experte',
tu_lang_zh:'Chinesisch',tu_lang_en:'Englisch',format_all:'Alle Formate',
tier_all:'Alle Ebenen',tier_100:'★ Offizielle Auswahl',tier_50:'Empfohlen',tier_20:'Praktisch',tier_10:'Beobacht',tu_tier_100:'★ Autoritär',
sort_quota:'Nach Quota sortieren',sort_deadline:'Nach Frist sortieren',sort_name:'Nach Name sortieren',sort_config:'Nach Konfiguration sortieren',
sort_rank:'Nach Rang sortieren',sort_stars:'Nach Stars sortieren',sort_gain:'Nach Wachstum sortieren',sort_tier:'Nach Ebene sortieren',sort_cat:'Nach Kategorie sortieren',
sort_tu_name:'Nach Titel sortieren',sort_tu_org:'Nach Institution sortieren',sort_mo_group:'Nach Block sortieren',sort_mo_name:'Nach Track sortieren',
all_fields:'Alle Bereiche',all_groups:'Alle Blöcke',
meta_cycle:'Zyklus',meta_cadence:'Häufigkeit',meta_region:'Region',meta_deadline:'Frist',meta_sync:'Synchronisiert',meta_claim:'Erhaltsart',
meta_installs:'Installationszahlen: ',meta_discovered:'Erfasst: ',meta_difficulty:'Niveau: ',meta_format:'Format: ',meta_tutorial_lang:'Sprache: ',meta_duration:'Umfang: ',
meta_mo_difficulty:'Niveau: ',meta_mo_source:'Quelle: ',mo_way:'Monetarisierung: ',mo_logic:'Kernlogik: ',
mo_tools:'Gratis-Tools / Software-Downloads (',mo_res:'Ressourcen · Praxis-Tutorials (',mo_tracks:' Tracks',mo_open:'Öffnen ↗',mo_download:'Download ↗',
mo_group_1:'Für Einzelpersonen / Freelancer / kleine Teams',mo_group_2:'Für Gründer / Tech-Teams / Unternehmen',mo_group_3:'Wie man preist und charges',mo_group_4:'Falle-Vermeidung & Langfristigkeit',
mo_group_name_1:'I. C-Seite Leichtvermögen-Monetarisierung',mo_group_name_2:'II. B-Seite Schwerdienste & Lösungen',mo_group_name_3:'III. Mainstream-Monetarisierungsmodelle',mo_group_name_4:'IV. Kern-Durchbruchsberatung',
unit_wan:'Mio.',see_readme:'Repo-README siehe',manual_add:'Manuell hinzugefügt',see_page:'Angebotseite siehe',official_deadline:'Nach offizieller Ankündigung',source_custom:'Eigenbau',
chip_expired:'✕ Abgelaufen/Frist',chip_ending:'Gleich fällig',chip_done:'✓ Registriert',gh_today:'Heute',gh_week:'Woche',
label_star:'★',label_forks:'⑂',label_gain:'↑',label_lang:'Sprache: ',label_install_hint:'Zum Kopieren des Install-Befehls klicken',
open_site:'Webseite öffnen ↗',view_record:'Eintrag ansehen',fill_record:'Registrierungsergebnis eintragen',ai_register:'AI-Registrierungsassistent',del:'Löschen',
gh_open:'Repo öffnen ↗',gh_ai:'Projekt mit AI lesen',sk_open:'Repo öffnen ↗',sk_install:'Install-Befehl kopieren',sk_ai:'AI benutzt es für mich',
tu_open:'Tutorial öffnen ↗',tu_ai:'AI unterrichtet mich',
empty_offers:'Keine Projekte entsprechen den Filtern. Versuchen Sie andere Filter.',empty_res:'Keine Ressourcen entsprechen den Filtern. Versuchen Sie andere Filter.',
empty_gh:'Keine Projekte entsprechen den Filtern. Versuchen Sie andere Filter.',empty_sk:'Keine Skills entsprechen den Filtern. Versuchen Sie andere Filter.',
empty_tu:'Keine Tutorials entsprechen den Filtern. Versuchen Sie andere Filter.',empty_mo:'Keine Tracks entsprechen den Filtern. Versuchen Sie andere Filter.',
profile_title:'Registrierungsprofil',profile_sub:'Einmal ausfüllen — Autofill-Bookmarks und der AI-Registrierungsassistent verwenden diese Daten. Nur lokal gespeichert.',
save_profile:'Profil speichern',copy_profile:'Gesamtes Profil kopieren',
bookmark_title:'Autofill-Bookmark',bookmark_sub:'Ziehen Sie die untere Schaltfläche in die Browser-Lesezeichenleiste. Auf beliebigen Registrierungsseiten klicken, um gespeicherte E-Mail, Telefon, Nutzername und weitere Daten automatisch eingetragen zu lassen (Passwörter werden nicht geschrieben — manuell eingeben).',
bookmark_link:'✦ Zu Lesezeichen ziehen · Autofill',copy_bookmarklet:'Bookmark-Code kopieren',bookmark_compat:'Für Chrome / Edge / QQ Browser',
hint_password:'Passwörter werden nicht in das Autofill-Bookmark geschrieben; geben Sie sie auf der Registrierungsseite manuell ein.',
profile_name:'Name',profile_name_ph:'Max Muster',profile_email:'Haupt-E-Mail',profile_email_ph:'name@example.com',
profile_backupEmail:'Backup-E-Mail',profile_backupEmail_ph:'backup@example.com',profile_phone:'Telefonnummer',profile_phone_ph:'13800000000',
profile_username:'Benutzername',profile_username_ph:'myname',profile_github:'GitHub-Benutzername',profile_github_ph:'octocat',
profile_region:'Region',profile_region_ph:'China / USA',profile_inviteCode:'Einladungscode / Notizen',profile_inviteCode_ph:'optional, mehrfach verwendbar',
records_title:'Registrierungseinträge',table_platform:'Plattform',table_status:'Status',table_account:'Account',table_apikey:'API-Key',
table_baseurl:'Base URL',table_quota:'Erhaltene Quota',table_doc:'Doc-Link / Notizen',table_action:'Aktionen',
no_records:'Noch keine Registrierungseinträge. Klicken Sie auf「Webseite öffnen」auf einer Angebots-Karte, um einen zu erzeugen.',
st_pending:'Ausstehend',st_progress:'Im Gange',st_registered:'Registriert',st_failed:'Fehlgeschlagen',edit:'Bearbeiten',doc_link:'Doc-Link ↗',custom_activity:'Eigenes Angebot',
log_title:'Daten-Update-Log',log_sub:'Täglich automatische Websuche nach Gratis-Token-Angeboten, gratis Server/Domain-Ressourcen, GitHub-Trend-Projekten, Agent Skills, globalen AI-Tutorials und AI-Monetarisierungs-Track-Ressourcen, gebündelt und kategorisiert aktualisiert; abgelaufene Einträge werden auto-markiert und ersetzt, niedrigqualitative Skills gesäubert. Verlauf bleibt unten; das persönliche Registrierungsprofil bleibt von Updates unberührt.',log_source:'Quelle: ',uncategorized:'Ohne Kategorie',free_tool:'Kostenloses Tool',custom_repo:'Eigenbau',
modal_edit:'Bearbeiten',modal_cancel:'Abbrechen',modal_contact:'Kontakt',contact_wechat:'WeChat',contact_qq:'QQ',contact_close:'Schließen',qr_link_title:'Meine QR-Codes',qr_link_sub:'Freund · Spende · Freie Gruppe · Tippen zum Vergrößern',qr_link_go:'Ansehen ›',qr_link_tip:'Tippen, um den QR-Code anzuzeigen und zu scannen',qr_modal_title:'Meine QR-Codes',qr_wx_title:'Persönliche Karten-QR',qr_wx_sub:'Scannen, um Freund hinzuzufügen',qr_pr_title:'Spenden-QR',qr_pr_sub:'Scannen, um zu unterstützen',qr_qq_title:'QQ-Gruppe für kostenlose Ressourcen',qr_qq_sub:'Shenji-SHENJI QQ-Gruppe für kostenlose Ressourcen: 532897887',qr_tip:'QR-Codes speichern und mit WeChat scannen, um hinzuzufügen, zu unterstützen oder der QQ-Gruppe für kostenlose Ressourcen beizutreten.',
record_title:'Registrierungseintrag',rec_status:'Status',rec_account:'Account',rec_account_ph:'E-Mail / Telefon',rec_apikey:'API-Key',rec_apikey_ph:'Nach Erstellung einfügen',
rec_baseurl:'Base URL',rec_baseurl_ph:'https://api.xxx.com/v1',rec_quota:'Erhaltene Quota',rec_quota_ph:'z.B. 100 Mio. Token/Tag',
rec_date:'Registrierungsdatum',rec_doc:'Doc-Link / Lokaler Pfad',rec_doc_ph:'Link oder Pfad zu Screenshots, Dokumenten oder Belegen',rec_notes:'Notizen',rec_notes_ph:'Probleme, Codes, Einladungscodes etc.',save_record:'Eintrag speichern',
tutorial_modal_title:'Eigenes Tutorial hinzufügen',t_title:'Tutorial-Titel *',t_title_ph:'z.B. XXX Offizieller Einführungskurs',t_cat:'Bereich',t_org:'Institution / Autor',t_org_ph:'z.B. Hugging Face',
t_level:'Niveau',t_level_1:'Anfänger',t_level_2:'Anfänger→Mittel',t_level_3:'Mittel',t_level_4:'Fortgeschritten',
t_format:'Format',t_format_doc:'Dokument-Kurs',t_format_video:'Video-Kurs',t_format_doc2:'Offizielle Docs',t_format_oss:'Open-Source-Tutorial',t_format_article:'Praxis-Artikel',t_format_book:'Online-Buch',t_format_course:'Universitätskurs',
t_lang:'Sprache',t_duration:'Umfang / Dauer',t_duration_ph:'z.B. ca. 6 Stunden',t_url:'Tutorial-URL *',t_url_ph:'https://',t_desc:'Ein-Zeilen-Zusammenfassung *',t_desc_ph:'Was dieses Tutorial behandelt',
t_tags:'Tags (kommagetrennt)',t_tags_ph:'Prompts, Praxis',t_tier:'Ebene',t_notes:'Notizen',add_tutorial:'Tutorial hinzufügen',
skill_modal_title:'Eigenes Skill hinzufügen',s_name:'Skill-Name *',s_name_ph:'z.B. my-skill',s_cat:'Bereich',s_cat_other:'Sonstiges',s_desc:'Beschreibung *',s_desc_ph:'Eine Zeile, was dieses Skill tut',
s_repo:'Quell-Repo',s_repo_ph:'owner/repo',s_install:'Install-Befehl',s_install_ph:'npx skills add owner/repo',s_url:'Repo / Docs-URL *',s_url_ph:'https://',
s_tags:'Tags (kommagetrennt)',s_tags_ph:'Effizienz, DevTools',s_tier:'Ebene',s_notes:'Notizen',add_skill:'Skill hinzufügen',
custom_modal_res:'Eigenes Ressource hinzufügen',custom_modal_act:'Eigenes Angebot hinzufügen',c_provider:'Plattform-Name *',c_provider_ph:'z.B. XX Cloud',c_title:'Angebot-Titel *',
c_title_res_ph:'z.B. Dauerhaft freier 1-Core-1G-Host',c_title_act_ph:'z.B. Neukunden erhalten 10 Mio. Token',c_type:'Ressourcentyp',c_type_cloud:'Cloud-Server',c_type_host:'Cloud-Host',c_type_serverless:'Serverless',c_type_hosting:'Hosting-Plattform',c_type_domain:'Domain',
c_quota_res:'Freies Konfig / Quota',c_quota_act:'Freie Quota',c_quota_ph:'Quota-Beschreibung',c_cadence:'Zyklus',c_cadence_1:'Dauerhaft',c_cadence_12:'12 Monate',c_cadence_6:'6 Monate',c_cadence_3:'1-3 Monate',c_cadence_once:'Einmalig',c_cadence_daily:'Täglich',c_cadence_monthly:'Monatlich',c_cadence_usage:'Nutzungsbasiert',
c_url:'Registrierung / Angebot-URL *',c_url_ph:'https://',c_deadline:'Frist',c_method:'Erhaltsart',c_method_ph:'z.B. nur E-Mail-Registrierung',c_notes:'Notizen',add_resource:'Ressource hinzufügen',add_activity:'Angebot hinzufügen',
login_title:'Login · Cloud-Synchronisierung',login_app:'SHENJI Ressourcen-Workbench',login_sub:'Nach dem Login werden Profil, Einträge und eigene Inhalte automatisch in die Cloud synchronisiert — geräteübergreifend konsistent.',reg_title:"Registrieren / Anmelden · Cloud-Sync",tab_email:"E-Mail",tab_wechat:"WeChat",tab_phone:"Telefon",login_email_ph:"E-Mail-Adresse (QQ Mail unterstützt)",email_login:"Registrieren / Anmelden",login_email_tip:"Kein Handy nötig. Die erste E-Mail-Bestätigung erstellt das Konto automatisch - Sie können gleichzeitig ein Passwort festlegen (danach Anmeldung mit Konto & Passwort). Danach erhalten Sie den Code an derselben E-Mail. Sende- und Fehlerraten begrenzen Massenregistrierungen.",login_email_pass_ph:"Passwort (bei der Registrierung festgelegt, optional)",login_wechat_tip:"In WeChat mit einem Tipp autorisieren; auf dem PC erscheint ein QR-Code. Nach der Autorisierung erfolgt Registrierung und Anmeldung automatisch.",login_phone_tip:"Telefon-Anmeldung ist optional. E-Mail oder WeChat ist einfacher und benötigt keine Handy-Bestätigung.",login_err_email:"Bitte eine gültige E-Mail-Adresse eingeben",login_locked:"Zu viele Versuche, bitte in {n} Minuten erneut versuchen",login_throttle:"Zu häufig, bitte in {n} Sekunden erneut versuchen",login_no_cloud:"Cloud-Dienst noch nicht bereit, bitte später versuchen",nav_center:"Mein Bereich",pf_nickname:"Spitzname",pf_nickname_ph:"Ihr Spitzname",pf_group_identity:"Identität",pf_group_contact:"Kontakt",pf_group_accounts:"Plattformkonten",pf_group_region:"Region",pf_avatar:"Avatar-Bild-URL",pf_avatar_ph:"https://example.com/avatar.png (optional)",pf_bio:"Kurzbiografie",pf_bio_ph:"Kurze Vorstellung (optional)",acct_guest_title:"Nicht angemeldet",acct_guest_sub:"Melden Sie sich an, um hier Kontoinformationen, Anmeldemethode und Cloud-Sync-Status zu sehen.",acct_btn_login:"Registrieren / Anmelden",acct_unnamed:"Kein Spitzname gesetzt",acct_signed_in:"Angemeldet",acct_provider:"Anmeldemethode",acct_uid:"Konto-ID",acct_cloud_on:"Cloud-Sync aktiv",acct_cloud_off:"Cloud-Sync inaktiv",avatar_edit:"Tippen zum Hochladen",avatar_err_type:"Bitte eine Bilddatei wählen",avatar_err_size:"Das Bild darf {n}MB nicht überschreiten",avatar_ok:"Avatar aktualisiert",id_allocating:"Zuweisung...",fancy_pool_title:"Premium-ID-Pool",fancy_pool_desc:"Diese Nummern werden nicht automatisch vergeben und für ein künftiges Premium-ID-System reserviert: kurze Nummern (1-5 Stellen) und MusterNummern (gleiche Ziffern, fortlaufend, ABAB usw.).",fancy_pool_intro:"Der Premium-ID-Pool enthält Nummern, die von der automatischen Vergabe ausgeschlossen sind. Ihr Konto erhält der Reihe nach eine normale Nummer ab 100000; MusterNummern werden automatisch übersprungen.",fancy_pool_note:"Ein künftiges Premium-ID-System könnte diese zur Auswahl, Einlösung oder als Mitgliedervorteil anbieten. Derzeit nur zur Ansicht, kein Kauf möglich.",region_prov_ph:"Provinz wählen",region_city_ph:"Stadt wählen",region_dist_ph:"Bezirk wählen",
login_phone:'Telefonnummer',send_code:'Code abrufen',login_code:'SMS-Code',phone_login:'Login',login_err_phone:'Bitte gültige 11-stellige Telefonnummer eingeben',login_err_code:'Bitte den Code eingeben',login_err_otp:'Bitte zuerst den Code abrufen',toast_auth_cb:'Der Autorisierungs-Callback enthält keine gültige Login-Methode',tab_pwd:'Konto & Passwort',login_pwd_email_ph:'E-Mail-Adresse',login_pwd_pass_ph:'Passwort (mindestens 6 Zeichen)',login_pwd_nick_ph:'Nickname (bei Registrierung Pflicht)',login_pwd_submit:'Registrieren / Anmelden',login_pwd_tip:'Lokales Kontosystem: Konto und Passwort werden nur in diesem Browser (localStorage) gespeichert, nicht in die Cloud hochgeladen und benötigen keinen Verifizierungscode. Passwörter werden Base64-kodiert gespeichert (nicht verschlüsselt). Beim Registrieren ist ein Nickname Pflicht; die E-Mail wird auf Duplikat geprüft und danach automatisch angemeldet.',login_pwd_err_email:'Bitte gültige E-Mail-Adresse eingeben',login_pwd_err_pass:'Passwort muss mindestens 6 Zeichen lang sein',login_pwd_err_wrong:'E-Mail oder Passwort falsch',login_pwd_err_nick:'Bitte Nickname eingeben (bei Registrierung Pflicht)',login_pwd_ok_login:'Anmeldung erfolgreich (lokales Konto)',login_pwd_ok_register:'Registrierung erfolgreich, willkommen (lokales Konto)',
title_xiaodou:'SHENJI · Bohnen-Code-Pool',sub_xiaodou:'Community-Einladungscodes · Auto-Refresh · Ein-Klick-Kopie · Lokale Merkung',
xd_notice:'<b>Über den Bohnen-Code-Pool:</b> Codes werden aus öffentlich geteilten Bohnen-Einladungen (X / Weibo / Zhihu / LINUX DO) aggregiert, alle 5 Sekunden synchronisiert — inoffizielle Seite. "Vielleicht verfügbar" bedeutet nur, dass es noch keine Fehlermeldung aus der Community gibt — ein Code, eine Nutzung, wer zuerst kommt. "Ausprobiert"-Markierungen werden nur in diesem Browser gespeichert. Bitte die Regeln der Plattformen beachten.',
xd_badge:'Community-quelle · Inoffiziell',xd_slogan:'Mit dem Auge Gottes die Maschinerie aller Dinge sehen.',xd_hero_desc:'Aggregiert öffentlich geteilte Bohnen-Einladungscodes mit Auto-Refresh, Ein-Klick-Kopie und lokaler Merkung ausprobierter Codes.',
xd_refresh_now:'Jetzt aktualisieren',xd_open_source:'Original öffnen',xd_live:'Live-Sync',xd_loading:'Lädt…',xd_synced:'Synchronisiert: ',xd_fetch_fail:'Laden fehlgeschlagen, später erneut versuchen',
xd_stat_total:'Codes gesamt',xd_stat_avail:'Vielleicht verfügbar',xd_stat_used:'Genutzt / Fragwürdig',xd_stat_tried:'Lokal ausprobiert',
xd_search_ph:'Code, Autor suchen…',xd_status_all:'Alle Status',xd_status_avail:'Vielleicht verfügbar',xd_status_used:'Genutzt / Fragwürdig',xd_status_tried:'Lokal ausprobiert',xd_status_confirmed:'Bestätigt genutzt',
xd_sort_new:'Neueste zuerst',xd_sort_expiry:'Nach Ablaufdatum',xd_sort_replies:'Nach Antworten',
xd_copy:'Code kopieren',xd_mark_tried:'Ausprobiert',xd_undo_tried:'Rückgängig',xd_tried:'Als ausprobiert markiert',xd_untried:'Markierung entfernt',xd_refreshed:'Pool aktualisiert',
xd_expiry:'Gültig bis',xd_replies:' Antworten',xd_min_ago:' Min. her',xd_hour_ago:' Std. her',xd_day_ago:' Tagen her',xd_empty:'Keine passenden Codes, Filter ändern',
title_patrol:'Überwachungscenter',sub_patrol:'Sync, Links und Daten – drei Überwachungen auf einen Blick',
patrol_notice:'<b>Über das Überwachungscenter:</b> Diese Workbench ist eine lokale statische Seite. Git-Pushes und Web-Recherchen laufen im Hintergrund über WorkBuddy-Zeitsteuerungen und können nicht direkt vom Browser ausgelöst werden. Die Statuswerte unten stammen aus der Datendatei und lokalen Protokollen. „Befehl erzeugen" kopiert einen fertigen Befehl – in WorkBuddy eingefügt läuft die Überwachung sofort. Die Link-Erreichbarkeit wird tatsächlich im Browser geprüft; Ergebnisse werden nur lokal gespeichert.',
patrol_stat_total:'Einträge gesamt',patrol_stat_offers:'Gratis-Kontingente',patrol_stat_resources:'Server / Domains',patrol_stat_bad:'Link-Probleme',
patrol_sync_title:'① Geplante Sync-Überwachung',patrol_sync_sub:'Prüft lokale Änderungen und committet/pusht automatisch zu GitHub; läuft stündlich zu :00/:15/:30/:45 im Hintergrund.',
patrol_sync_repo:'Repository',patrol_sync_branch:'Branch',patrol_sync_freq:'Intervall',patrol_sync_freq_val:'Stündlich :00/:15/:30/:45',patrol_sync_last:'Letzter Sync',
patrol_btn_sync:'Sync-Befehl erzeugen',patrol_btn_history:'Lokale Laufprotokolle',
patrol_link_title:'② Link-Erreichbarkeit',patrol_link_sub:'Prüft die Websites der Plattformen tatsächlich aus dem Browser (abhängig von der CORS-Richtlinie der Zielseite – nur als Hinweis); Ergebnisse nur lokal gespeichert.',
patrol_btn_link_run:'Link-Prüfung starten',patrol_btn_stop:'Stopp',patrol_scope_offers:'Gratis-Kontingente',patrol_scope_resources:'Server / Domains',patrol_scope_all:'Alle',
patrol_link_empty:'Noch nicht geprüft. Klicken Sie auf „Link-Prüfung starten"; die Ergebnisse werden lokal gespeichert.',patrol_link_checked:'Geprüft um',
patrol_state_ok:'Erreichbar',patrol_state_bad:'Nicht erreichbar',patrol_state_wait:'Prüfung läuft',
patrol_badge_auto:'Automatisch (Hintergrund)',patrol_badge_ok:'Alles okay',patrol_badge_issue:'{n} Probleme',patrol_badge_none:'Nicht geprüft',
patrol_no_targets:'Keine Links in dieser Kategorie',patrol_stopped:'Gestoppt',patrol_link_done:'Prüfung fertig: {n} insgesamt, {b} nicht erreichbar',patrol_no_records:'Noch keine lokalen Protokolle',
patrol_update_title:'③ Tägliche Daten-Updates',patrol_update_sub:'Durchsucht das Web nach neuen Gratis-Tokens, Ressourcen, Rankings und News, entfernt Duplikate und bereinigt abgelaufene Einträge; läuft täglich um 09:00 im Hintergrund.',
patrol_update_next:'Zeitplan',patrol_update_last:'Letztes Update',patrol_update_daily:'Täglich 09:00',patrol_update_none:'Noch keine Update-Protokolle',
patrol_btn_update:'Update-Befehl erzeugen',patrol_btn_goto_log:'Vollständiges Protokoll ansehen',
login_or:'oder eine andere Methode',wechat_login:'WeChat Ein-Tap-Login',login_tip:'Die Workbench ist auch ohne Login nutzbar — Daten bleiben im lokalen Browser. Nach dem Login synchronisieren Daten in die Cloud und folgen Ihnen auf jedes Gerät.',login_user:'Angemeldeter Nutzer',
deadline_expired:'✕ Frist abgelaufen',deadline_today:'Heute fällig',deadline_tomorrow:'Morgen fällig',deadline_left:'( noch ',deadline_days:' Tage)',deadline_long:'Langzeit gültig',
toast_record_created:'Laufender Eintrag erstellt — füllen Sie nach der Registrierung das Ergebnis aus',toast_gh_ai:'Projekt-Zusammenfassungsbefehl kopiert, in ein WorkBuddy-Gespräch einfügen',
toast_sk_install:'Install-Befehl kopiert — lesen Sie SKILL.md vor dem Ausführen',toast_sk_ai:'Skill-Bewertungsbefehl kopiert, in ein WorkBuddy-Gespräch einfügen',
toast_tu_ai:'Lernbefehl kopiert, in ein WorkBuddy-Gespräch einfügen',toast_deleted:'Gelöscht',toast_record_saved:'Eintrag lokal gespeichert',toast_login_required:"Bitte melden Sie sich zuerst an, um eigene Projekte zu verwalten",
toast_ai:'Assistenzbefehl kopiert, in ein WorkBuddy-Gespräch einfügen',toast_profile_saved:'Profil lokal gespeichert, Bookmark aktualisiert',
toast_copied:'In die Zwischenablage kopiert',toast_copy_fail:'Kopieren fehlgeschlagen, bitte manuell auswählen',toast_bookmarklet:'Ziehen Sie diese Schaltfläche zuerst in die Browser-Lesezeichenleiste',
toast_contact:'Nach dem Kopieren in WeChat / QQ einfügen, um Kontakte hinzuzufügen. Anche per Screenshot speichern.',toast_tutorial_added:'Tutorial hinzugefügt',toast_skill_added:'Skill hinzugefügt',toast_custom_added:'Hinzugefügt',
toast_export:'Backup heruntergeladen',toast_import_ok:'Backup importiert',toast_import_fail:'Dateiformat ungültig',toast_login_ok:'Login erfolgreich, Cloud-Daten synchronisiert',
toast_logout:'Abgemeldet',toast_code_sent:'Verifizierungscode gesendet',toast_tutorial_fields:'Bitte Titel, Zusammenfassung und Link eingeben',toast_skill_fields:'Bitte Name, Beschreibung und Link eingeben',toast_custom_fields:'Bitte Plattform-Name, Titel und Link eingeben',
confirm_del_skill:'Dieses eigene Skill löschen?',confirm_del_tutorial:'Dieses eigene Tutorial löschen?',confirm_del_record:'Diesen Eintrag löschen?',confirm_del_custom:'Diesen Eintrag löschen?',
boot_skip:'Überspringen SKIP ›',boot_enter:'SHENJI öffnen →',boot_brand:'SHENJI',boot_slogan:'Mit dem Auge des Gottes die Mechanismen aller Dinge betrachten',boot_init:'SHENJI-Kernel wird initialisiert',lang_title:'Oberflächensprache',
nav_news:'KI-News',nav_projects:'Projekte',title_news:'KI-News',sub_news:'Tägliche Websuche nach KI-Nachrichten des Tages, automatische Deduplikation',title_projects:'Projekte',sub_projects:'Live-KI-Projekte, ein Klick entfernt',notice_news:'KI-News: Jeden Tag suchen wir im Web nach KI-Nachrichten und -updates des Tages, entfernen Duplikate automatisch und fügen sie diesem Bereich hinzu, sortiert in umgekehrter Chronologie. Neue KI-Nachrichten erscheinen hier automatisch.',notice_projects:'Projekte: Eine Sammlung von Live-KI-Projektwerken, ein Klick zum Öffnen. Klicken Sie auf "Projekt hinzufügen", um jederzeit neue Projekte hinzuzufügen; hinzugefügte Projekte werden automatisch in die Cloud synchronisiert.',stat_news:'Nachrichten gesamt',stat_news_today:'Neu heute',stat_news_sources:'Quellen',stat_projects:'Projekte gesamt',stat_projects_custom:'Eigene Projekte',search_news:'Nachrichtentitel, Zusammenfassung suchen…',search_projects:'Projektname, Tags suchen…',news_range_all:'Alle Zeit',news_range_today:'Heute',news_range_7d:'Letzte 7 Tage',news_source:'Quelle',news_view:'Original ansehen',news_empty:'Noch keine Nachrichten. Neue Einträge erscheinen automatisch nach der täglichen Aktualisierung.',projects_empty:'Noch keine Projekte. Klicken Sie auf "Projekt hinzufügen", um zu beginnen.',btn_add_project:'Projekt hinzufügen',project_modal_title:'Projekt hinzufügen',p_name:'Projektname',p_name_ph:'Projektnamen eingeben',p_desc:'Beschreibung',p_desc_ph:'Projekt kurz beschreiben',p_url:'Projekt-URL',p_url_ph:'Projektlink eingeben',p_tags:'Tags (kommagetrennt)',p_tags_ph:'Mehrere Tags mit Komma trennen',project_open:'Projekt öffnen',custom_tag:'Eigen',toast_project_fields:'Bitte Projektname, Beschreibung und URL eingeben',toast_project_added:'Projekt hinzugefügt',src_orig:'Original',src_web:'Web-Ergänzung',src_webupd:'Web-Update',src_user:'Vom Nutzer',type_cloud:'Cloud-Server',type_vm:'Cloud-VM',type_serverless:'Serverless',type_hosting:'Hosting-Plattform',type_domain:'Domain',type_vhost:'Virtueller Host',type_db:'Datenbank',cd_daily:'Täglich',cd_monthly:'Monatlich',cd_once:'Einmalig',cd_perm:'Dauerhaft',cd_usage:'Nutzungsbasiert',cd_weekly:'Wöchentlich',cd_year:'Jährlich',cd_12m:'12 Monate',cd_6m:'6 Monate',cd_12mperm:'12 Monate + dauerhaft',cd_permonce:'Dauerhaft + einmalig',cd_45d:'Alle 45 Tage erneuern',cd_renewyear:'Jährlich erneuern',cd_13m:'1-3 Monate',reg_domestic:'Inland',reg_overseas:'Ausland',reg_domintl:'Inland / International',reg_ovdom:'Ausland / im Inland nutzbar',lv_beginner:'Anfänger',lv_intermediate:'Fortgeschritten',lv_advanced:'Erweitert',lv_high:'Hoch',lv_b2i:'Anfänger → Fortgeschritten',lv_b2a:'Anfänger → Erweitert',lg_zh:'Chinesisch',lg_en:'Englisch',tk_download:'Download & Install',tk_web:'Web-Eingang',tk_selfhost:'Open-Source-Selbsthosting',nav_airdrop:'Kostenlose Airdrops',title_airdrop:'Kostenlose Airdrop-Projekte',sub_airdrop:'Ohne Eigenkapital · transparente Regeln · Anleitung & Sicherheitshinweise',notice_airdrop:'<b>Kostenlose Airdrop-Projekte:</b> Es werden nur Projekte erfasst, die ohne Eigenkapital zugänglich und deren Regeln transparent und überprüfbar sind – mit Anleitung zur Abhebung und Sicherheitshinweisen. Täglich um 00:00 Uhr werden neue Airdrops im Web gesucht, nach Deduplikation hinzugefügt und erst nach erfolgreicher Selbstprüfung synchronisiert. <b>Das Hinzufügen von Projekten ist Admin-exklusiv</b> (5-mal auf den Markennamen links oben tippen, um den Admin-Modus zu aktivieren); Besucher können nur nutzen. Airdrops bergen Risiken – lesen Sie vor der Teilnahme stets die offiziellen Regeln und achten Sie auf gefälschte Seiten.',stat_airdrop:'Aufgelistet',stat_airdrop_claim:'Abhebung läuft',stat_airdrop_custom:'Eigene Projekte',search_airdrop:'Projektname, Kette, Tags suchen…',airdrop_empty:'Noch keine Airdrops. Neue Einträge erscheinen automatisch nach der täglichen Aktualisierung.',btn_add_airdrop:'＋ Airdrop hinzufügen',airdrop_modal_title:'Airdrop-Projekt hinzufügen',a_name:'Projektname *',a_name_ph:'z. B. AS Aster Stufe 6',a_desc:'Beschreibung *',a_desc_ph:'Was das Projekt macht und warum es ohne Kapital teilnehmbar ist',a_url:'Offizielle / Abhebe-URL *',a_url_ph:'Offiziellen Link eingeben',a_chain:'Kette / Netzwerk',a_chain_ph:'z. B. BSDC / ETH / SOL',a_reward:'Belohnung',a_reward_ph:'z. B. 64.000.000 ASTER',a_claim:'Abhebemethode',a_claim_ph:'z. B. Wallet verbinden und abheben',a_deadline:'Abhebefrist',a_steps_t:'Anleitung zur Abhebung',a_safety_t:'Sicherheitshinweise',a_tags:'Tags (kommagetrennt)',a_tags_ph:'airdrop, kostenlos, aktiv',toast_airdrop_fields:'Bitte Projektname, Beschreibung und URL eingeben',toast_airdrop_added:'Airdrop-Projekt hinzugefügt',confirm_del_airdrop:'Dieses eigene Airdrop-Projekt löschen?',toast_admin_only:'Nur Administratoren können das. Admin-Modus zuerst aktivieren',
skcat_agent:'Agent-Entwicklung / Workflows',skcat_cloud:'Cloud-Services / Ops',skcat_fe:'Frontend-Design',skcat_fe_ds:'Frontend-Design / Design-System',skcat_be:'Backend-Entwicklung / Rust',skcat_mm:'Multimedia-Erstellung',skcat_sec:'Sicherheitsaudit',skcat_dev:'Entwicklungsingenieurwesen',skcat_opt:'Skill-Optimierung / Agent',skcat_eff_cloud:'Effizienz / Cloud-Drive',skcat_eff_collab:'Effizienz / Kollaboration',skcat_mem:'Effizienz und Speicher',skcat_data:'Datenforschung',skcat_office:'Dokumentenarbeit',skcat_browser:'Browser-Automatisierung',skcat_game:'Spieleentwicklung / Effekte',skcat_mkt:'Marketing & Growth',skcat_video_agent:'Videoproduktion / Agent',skcat_video_cam:'Videoproduktion / Kameraführung',skcat_res:'Ressourcenverzeichnis',tucat_aigc:'AIGC Kreativität & Visuelles Design',tucat_biz:'AI-Businessstrategie & Produkt',tucat_gov:'AI-Sicherheit, Governance & Ethik',tucat_wf:'AI-Workflows & Automatisierung',tucat_agent:'Agent-Entwicklung',tucat_agent_gc:'Agent-Entwicklung / Google Cloud',tucat_agent_mcp:'Agent-Entwicklung & MCP',tucat_agent_pat:'Agent-Entwicklung & Design Patterns',tucat_emb:'Embodied AI & Hardware-AI',tucat_llm:'LLM-Anwendung & Entwicklung',tucat_ml:'Grundlagen Maschinelles Lernen',tucat_gpu:'Tiefes Lernen / GPU-Rechnung',
fmt_nb_mini:'Notebook-Minikurs',fmt_nb:'Notebook-Kurs',fmt_yt:'YouTube-Video',fmt_col:'Kolumne',fmt_col_pod:'Kolumne / Podcast',fmt_zhrepo:'Chinesischer Kurs + Repo',fmt_gpulab:'Cloud GPU Lab',fmt_lab:'Interaktives Lab',fmt_recipe:'Code-Rezepte',fmt_spec:'Online-Spezialkurs',fmt_book:'Online-Buch',fmt_manual:'Online-Handbuch',fmt_course:'Online-Kurs',fmt_courselab:'Online-Kurs + Lab',fmt_sec:'Sicherheitsleitfaden',fmt_doc:'Offizielle Dokumente',fmt_fw:'Offizielles Framework',fmt_guide:'Praxisleitfaden',fmt_article:'Praxisartikel',fmt_oszh:'Open-Source-Chinesischkurs',fmt_os:'Open-Source-Tutorial',fmt_oslib:'Open-Source-Tutorial-Bibliothek',fmt_osdoc:'Open-Source-Dokumente',fmt_oscourse:'Open-Source-Kurs',fmt_osproj:'Open-Source-Projekt',fmt_doct:'Dokumentations-Tutorial',fmt_docc:'Dokumentationskurs',fmt_law:'Rechtskommentar',fmt_series:'Videoreihe',fmt_video:'Videokurs',fmt_res:'Ressourcenleitfaden',fmt_uni:'Universitätskurs',mg_c_light:'1. C-End-Leichtvermögen-Monetarisierung',mg_b_service:'2. B-End-Schwerdienste & Lösungen',mg_b_content:'2. Inhalt- & Traffic-Monetarisierung',mg_model:'3. Mainstream-Businessmodelle',mg_b_svc2:'3. B-End-Service-Monetarisierung',mg_brand:'4. Persönliche Marken-Monetarisierung',mg_advice:'4. Kern-Durchbruch-Empfehlungen',
admin_builtin:'Integriert',admin_custom:'Eigen',admin_total:'Gesamt',admin_overview:'Workbench-Übersicht',admin_overview_desc:'Live-Statistik der integrierten und eigenen Einträge aller Bereiche',admin_search:'Globale Suche',admin_search_desc:'Namen, Zusammenfassungen, Tags und URLs in allen Bereichen suchen',admin_search_ph:'Suchbegriff eingeben, um alle Bereiche zu durchsuchen…',admin_search_hint:'Oben einen Suchbegriff eingeben, um Einträge in allen Bereichen zu finden',admin_search_none:'Keine passenden Einträge gefunden',admin_search_found:'Gefunden',admin_locate:'Öffnen',admin_manage:'Eigene Inhalte verwalten',admin_manage_desc:'Eigene Einträge in allen Bereichen verwalten; integrierte Einträge sind schreibgeschützt',admin_custom_empty:'Noch keine eigenen Einträge. Administratormodus aktivieren und in den Bereichen „＋ Hinzufügen“ nutzen.',admin_health:'Daten-Gesundheitscheck',admin_health_desc:'Doppelte IDs, ungültige Links und fehlende Pflichtfelder prüfen',admin_health_run:'Prüfung starten',admin_health_running:'Alle Bereiche werden geprüft…',admin_health_ok:'Keine Probleme gefunden. Daten sind gesund.',admin_health_found:'Gefundene Probleme',admin_health_dup:'Doppelte ID',admin_health_url:'Ungültiger Link',admin_health_missing:'Fehlendes Pflichtfeld',admin_gate_title:'Administratorprüfung',admin_gate_desc:'Dieser Bereich ist nur für Administratoren. Bitte Admin-Passwort eingeben.',admin_gate_ph:'Admin-Passwort eingeben',admin_gate_submit:'Prüfen & Öffnen',admin_gate_wrong:'Falsches Passwort, bitte erneut eingeben',admin_gate_ok:'Bestätigt. Administratormodus aktiviert.',
nav_admin:'Verwaltung',ps_registered:'Registriert',ps_completeness:'Profilvollständigkeit',ps_cloud:'Cloud-Sync',admin_entry_sub:'Admin-Bereich · Verifizierung nötig',reg_avatar:'Avatar',reg_avatar_tip:'Wähle unten einen Standard-Avatar oder klicke links zum Hochladen (optional)',adm_title:'Admin-Konsole',adm_nav_cap:'Module',adm_tab_overview:'Übersicht',adm_tab_content:'Inhalte',adm_tab_search:'Suche',adm_tab_fancy:'Fancy-Nummern',adm_tab_health:'Gesundheit',adm_tab_users:'Benutzerregistrierungen',adm_users_title:'Benutzerregistrierungen',adm_users_desc:'Nicknames, E-Mails und Registrierungszeiten der registrierten Nutzer auf diesem Gerät ansehen, mit Suche und Löschung',adm_users_count:'Registriert',adm_users_latest:'Letzte Registrierung',adm_users_col_name:'Nickname',adm_users_col_email:'E-Mail',adm_users_col_time:'Registrierungszeit',adm_users_col_ops:'Aktionen',adm_users_search:'Nickname oder E-Mail suchen',adm_users_empty:'Noch keine registrierten Nutzer',adm_users_del:'Löschen',adm_users_del_confirm:'Diesen Nutzer löschen? Das Konto kann sich danach nicht mehr anmelden.',adm_users_del_done:'Nutzer gelöscht',adm_users_note:'Registrierungsdaten werden nur in diesem Browser gespeichert; beim Leeren der Browserdaten verfallen sie. Für geräteübergreifendes Managen cloud-Service aktivieren.',adm_tab_backup:'Backup',adm_console_ver:'Konsole v2',adm_state_on:'Aktiv',adm_state_off:'Inaktiv',adm_state_all:'Alle Status',adm_filter_all:'Alle Bereiche',adm_add:'Eintrag hinzufügen',adm_batch_del:'Stapellöschung',adm_col_name:'Name',adm_col_section:'Bereich',adm_col_state:'Status',adm_col_link:'Link',adm_col_ops:'Aktionen',adm_no_items:'Keine passenden Einträge',adm_edit:'Bearbeiten',adm_enable:'Aktivieren',adm_disable:'Deaktivieren',adm_save:'Speichern',adm_saved:'Änderungen gespeichert',adm_toggled:'Status geändert',adm_select_first:'Zuerst zu löschende Einträge auswählen',adm_confirm_batch:'{n} ausgewählte Einträge löschen? Dies kann nicht rückgängig gemacht werden.',adm_content_desc:'Einträge filtern, bearbeiten, aktivieren und stapelweise löschen',adm_backup_hint:'Backup enthält Profil, Registrierungen und alle eigenen Einträge. Import überschreibt aktuelle Daten - zuerst exportieren.',admin_state_on:'Admin-Modus aktiv',admin_state_off:'Admin-Modus inaktiv',admin_state_desc_on:'Eigene Einträge bearbeitbar',admin_state_desc_off:'Nur Lesen - Schalter oben rechts aktivieren',admin_fancy_title:'Fancy-Nummern-Einstellungen',admin_fancy_desc:'Nummern, Beschreibung und Hinweis fuer den Fancy-Pool festlegen. Aenderungen wirken sofort (nur in diesem Browser gespeichert).',admin_fancy_numbers:'Nummernliste (eine pro Zeile, auch mit Komma trennbar)',admin_fancy_intro:'Pool-Beschreibung',admin_fancy_note:'Hinweis',admin_fancy_save:'Einstellungen speichern',admin_fancy_saved:'Einstellungen gespeichert',admin_fancy_empty:'Bitte zuerst mindestens eine Nummer eingeben',admin_fancy_ph:'z. B. 100000',admin_fancy_preview:'Aktuelle Vorschau',reg_age:'Alter',reg_age_ph:'Alter eingeben',reg_qq:'QQ-Nummer',reg_qq_ph:'Ihre QQ-Nummer',reg_wechat:'WeChat-ID',reg_wechat_ph:'Ihre WeChat-ID'

},
it:{
doc_title:'SHENJI · GOD AI — Con lo sguardo del dio, contemplare le meccaniche di tutto',
meta_desc:'SHENJI Resource Workbench: quote Token gratuite, server e domini gratuiti, classifiche GitHub, tutorial e Skill AI, progetti airdrop e notizie AI quotidiane, aggiornate ogni giorno.',
brand_name:'SHENJI · GOD AI',brand_en:'SHENJI · GOD AI',brand_slo:'Con lo sguardo del dio, contemplare le meccaniche di tutto',
slogan:'Con lo sguardo del dio, contemplare le meccaniche di tutto',
nav_offers:'Tutte le risorse Token gratuite',nav_xiaodou:'Pool codici Fagiolo',nav_resources:'Server / Domini',nav_github:'Classifica GitHub',nav_skills:'Collezione Skill',
nav_tutorials:'Tutorial AI',nav_monetization:'Monetizzazione AI',nav_profile:'Profilo',nav_records:'Registri',nav_patrol:'Centro di monitoraggio',nav_log:'Cronologia aggiornamenti',
side_update:'Aggiornamento automatico ogni giorno alle 09:00',side_saved:'Dati salvati localmente · Non caricati',side_lastupdate:'Ultimo aggiornamento',upd_tip_tpl:'{n} elementi aggiornati · {date}',
side_contact:'Contatti · Clicca per copiare',side_wechat:'WeChat',side_qq:'QQ',side_copy:'Copia',
btn_login:'☁ Login Sincrono',admin_on:'Modalità admin attivata',admin_off:'Modalità admin disattivata',emoji_title:'Emoji',emoji_hint:'Clicca un emoji per inserirlo alla fine del nome; puoi continuare a digitare',pf_nickname_hint:'Emoji supportati, fino a 32 caratteri',pf_nickname_max:'Il nome consente fino a 32 caratteri (emoticon inclusi)',emoji_close:'Chiudi',emoji_cat_common:'Comune',emoji_cat_symbols:'Simboli',btn_logout:'Esci',btn_contact:'✆ Contatti',btn_export:'⬇ Esporta backup',btn_share:'Condividi',share_btn_tip:'Condividi la workbench con gli amici',share_title:'Condividi · Scansiona per aprire',share_desc:'Scansiona il QR o copia il link qui sotto per condividere la SHENJI Workbench — gli amici la aprono subito dallo smartphone.',share_copy:'Copia link',share_download:'Scarica QR',
btn_import:'⬆ Importa backup',btn_add_offer:'＋ Aggiungi offerta',btn_add_resource:'＋ Aggiungi risorsa',
btn_add_skill:'＋ Aggiungi Skill',btn_add_tutorial:'＋ Aggiungi tutorial',
title_offers:'Quota Token gratuita',sub_offers:'Canali aggregati · Supporto alla registrazione · Salvataggio automatico',
title_resources:'Server / VPS / Domini gratuiti',sub_resources:'Livelli gratuiti permanenti, crediti di prova e domini gratuiti in un posto solo',
title_github:'Classifica GitHub Trending',sub_github:'Progetti Trending di oggi e della settimana, aggiornati ogni giorno',
title_skills:'Grande collezione Skill',sub_skills:'Agent Skills selezionati in dieci settori · Scoperti e selezionati ogni giorno',
title_tutorials:'Tutorial AI',sub_tutorials:'Mappe di apprendimento in sei settori · Tutorial di qualità globale, aggiornati ogni giorno',
title_monetization:'Panoramica di monetizzazione AI e percorsi',sub_monetization:'Quattro blocchi · 15 percorsi · Tool e tutorial globali',
title_profile:'Profilo',sub_profile:'Compila una volta, riutilizza su tutte le piattaforme',
title_records:'Registri di registrazione',sub_records:'Account, API Key e archivio documenti',
title_log:'Cronologia aggiornamenti',sub_log:'Scoperta e unione automatica di nuove offerte ogni giorno',
notice_offers:'<b>Sulla registrazione automatica:</b>Codici SMS, verifica dell\'identità e controlli anti-bot devono essere eseguiti da te — la workbench non può sostituirti. Autocompila i campi possibili, ricorda account e Key di ogni piattaforma e genera comandi di supporto alla registrazione. Le offerte scadute vengono segnate in rosso「Scaduta/Scadenza」e spostate in fondo; le attività quotidiane aggiungono offerte sostitutive. I registri compilati non vengono mai cancellati. I dati restano solo nel browser locale e non vengono caricati.',
notice_resources:'<b>Insidie delle risorse gratuite:</b>「Gratuito permanente」di solito ha condizioni — verifica di carta di credito, limiti di stock regionali, recupero per inattività o passaggio a pay-per-use alla scadenza. Imposta subito allarmi di budget; non mettere dati unici su server gratuiti. I domini gratuiti .tk di Freenom sono stati chiusi nel 2024 — evita chi promette ancora di ottenerli.',
notice_github:'<b>Snapshot giornaliero della classifica:</b>I dati sono raccolti dalle liste GitHub Trending di oggi e della settimana, aggiornati automaticamente alle 09:00 ogni giorno.「Oggi +N / Settimana +N」è il numero di nuovi Star nel periodo della classifica, non il totale. Clicca su una scheda per aprire il repo, oppure usa「AI legge il progetto」per generare un comando di sintesi in cinese.',
notice_skills:'<b>Controlla prima di installare:</b>Una Skill è un pacchetto di capacità eseguibile — leggeri SKILL.md e le dipendenze nel repo prima di installare; preferisci repo ufficiali e progetti con alti numeri di installazione reali su skills.sh. Ogni elenco ha il comando di installazione, clicca per copiare. Le attività quotidiane seleziono per reputazione, manutenzione e installazioni: le Skill nuove e di qualità vengono aggiunte automaticamente, i cloni che usurpano nomi, non mantenuti o chiaramente di bassa qualità vengono rimossi e registrati nella cronologia.',
notice_tutorials:'<b>Mappe di apprendimento AI in sei settori:</b>Priorità a corsi ufficiali, MOOC universitari, progetti open source e materiali cinesi immediatamente praticabili, ciascuno con istituzione, livello, formato e lingua. Alcuni corsi sono「free to audit」ma i certificati sono a pagamento, e le esercitazioni di codice possono chiamare API a pagamento — imposta un limite di quota prima di iniziare. Le attività quotidiane continuano ad aggiungere tutorial da tutto il mondo in queste sei categorie.',
notice_monetization:'<b>Panoramica di monetizzazione AI e classificazione dei percorsi:</b>Organizza 15 percorsi in quattro blocchi:「Asset leggeri del côté C / Servizi pesanti del côté B / Modelli di pricing / Consigli per il breakthrough」. Ogni percorso riporta modalità di monetizzazione, logica di base, risorse di tool globally deployable e tutorial pratici, con un elenco separato con<b>i link di download ufficiali dei tool/software gratuiti utilizzati</b>(solo pagine di download ufficiali, ingressi ufficiali o repo open source; l\'ambito della versione gratuita è quello indicato dal sito ufficiale). Il framework dei percorsi proviene dal tuo testo originale, le risorse complementari da materiali di qualità pubblicati globalmente, aggiornati automaticamente ogni giorno. I ricavi dipendono dalla persona — giudica con ragionamento e opera in compliance.',
notice_records:'Cliccare「Apri sito」su una scheda offerta crea automaticamente un registro in corso; dopo la registrazione cliccare「Inserisci esito registrazione」per salvare account, API Key e link dei documenti. Tutti i registri possono essere esportati come backup.',
stat_tokens:'Canali Token gratuiti',stat_ending:'Scade entro 7 giorni',stat_expired:'Scaduti (segnatura automatica)',stat_done:'Registrati',
stat_resources:'Risorse gratuite',stat_forever:'Gratuito permanente / a vita',stat_res_expired:'Risorse scadute',stat_updates:'Aggiornamenti dei dati',
stat_gh:'Progetti di tendenza',stat_gh_today:'Lista di oggi',stat_gh_week:'Lista della settimana',stat_stars:'Star totali',
stat_skills:'Skill',stat_cats:'Settori coperti',stat_pick:'Ufficiale / Top selezionati',stat_community:'Preferiti dalla community',
stat_tutorials:'Tutorial',stat_tu_zh:'Tutorial in cinese',stat_tu_authority:'Selezione autorevole',
stat_tracks:'Percorsi di monetizzazione',stat_groups:'Blocchi di classificazione',stat_tools:'Download di tool gratuiti',stat_res:'Risorse e tutorial',
search_offers:'Cerca piattaforma, offerta, tag…',search_res:'Cerca piattaforma, configurazione, estensione dominio…',search_gh:'Cerca progetto, descrizione, tag…',
search_sk:'Cerca skill, repo, funzione, tag…',search_tu:'Cerca tutorial, istituzione, tag…',search_mo:'Cerca percorso, monetizzazione, tag…',
region_all:'Tutte le regioni',region_domestic:'Nazionale',region_overseas:'Estero',region_dom_int:'Nazionale/Intl',region_overseas_dom:'Estero/supporta Cina',
cadence_all:'Tutte le frequenze',cadence_daily:'Giornaliero',cadence_monthly:'Mensele',cadence_once:'Una sola volta',cadence_forever:'Permanente',cadence_usage:'A uso',
status_all:'Tutti gli stati',status_ending:'In scadenza',status_active:'Attivo',status_registered:'Registrato',status_unregistered:'Non registrato',
res_status_available:'Disponibile',res_status_expired:'Scaduta',
type_all:'Tutti i tipi',type_cloud:'Cloud server',type_host:'Cloud host',type_serverless:'Serverless',type_hosting:'Piattaforma di hosting',type_domain:'Dominio',
period_all:'Tutti i periodi',period_today:'Lista di oggi',period_week:'Lista della settimana',
lang_all:'Tutte le lingue',level_all:'Tutti i livelli',level_beginner:'Principiante',level_intermediate:'Intermedio',level_advanced:'Avanzato',level_high:'Esperto',
tu_lang_zh:'Cinese',tu_lang_en:'Inglese',format_all:'Tutti i formati',
tier_all:'Tutti i livelli',tier_100:'★ Selezione ufficiale',tier_50:'Consigliato',tier_20:'Pratico',tier_10:'In osservazione',tu_tier_100:'★ Autorevole',
sort_quota:'Ordina per quota',sort_deadline:'Ordina per scadenza',sort_name:'Ordina per nome',sort_config:'Ordina per configurazione',
sort_rank:'Ordina per posizione',sort_stars:'Ordina per Star',sort_gain:'Ordina per crescita',sort_tier:'Ordina per livello',sort_cat:'Ordina per categoria',
sort_tu_name:'Ordina per titolo',sort_tu_org:'Ordina per istituzione',sort_mo_group:'Ordina per blocco',sort_mo_name:'Ordina per percorso',
all_fields:'Tutti i settori',all_groups:'Tutti i blocchi',
meta_cycle:'Ciclo',meta_cadence:'Frequenza',meta_region:'Regione',meta_deadline:'Scadenza',meta_sync:'Sincronizzato',meta_claim:'Modalità di ritiro',
meta_installs:'Installazioni: ',meta_discovered:'Aggiunto: ',meta_difficulty:'Livello: ',meta_format:'Formato: ',meta_tutorial_lang:'Lingua: ',meta_duration:'Durata: ',
meta_mo_difficulty:'Livello: ',meta_mo_source:'Fonte: ',mo_way:'Monetizzazione: ',mo_logic:'Logica di base: ',
mo_tools:'Download tool / software gratuiti (',mo_res:'Risorse · Tutorial pratici (',mo_tracks:' percorsi',mo_open:'Apri ↗',mo_download:'Scarica ↗',
mo_group_1:'Per individui / freelance / piccole team',mo_group_2:'Per fondatori / team tecnici / aziende',mo_group_3:'Come pricing e fatturazione',mo_group_4:'Evitare insidie e lungimiranza',
mo_group_name_1:'I. Monetizzazione C-side a basso capitale',mo_group_name_2:'II. Servizi pesanti B-side e soluzioni',mo_group_name_3:'III. Modelli di monetizzazione mainstream',mo_group_name_4:'IV. Consigli chiave per il superamento',
unit_wan:'Mln',see_readme:'Vedi README del repo',manual_add:'Aggiunto manualmente',see_page:'Vedi pagina dell’offerta',official_deadline:'Sulla base delle indicazioni ufficiali',source_custom:'Personalizzato',
chip_expired:'✕ Scaduta/Scadenza',chip_ending:'In scadenza',chip_done:'✓ Registrato',gh_today:'Oggi',gh_week:'Settimana',
label_star:'★',label_forks:'⑂',label_gain:'↑',label_lang:'Lingua: ',label_install_hint:'Clicca per copiare il comando di installazione',
open_site:'Apri sito ↗',view_record:'Vedi registro',fill_record:'Inserisci esito registrazione',ai_register:'AI supporto alla registrazione',del:'Cancella',
gh_open:'Apri repo ↗',gh_ai:'AI legge il progetto',sk_open:'Apri repo ↗',sk_install:'Copia comando di installazione',sk_ai:'AI lo usa per me',
tu_open:'Apri tutorial ↗',tu_ai:'AI mi insegna',
empty_offers:'Nessun progetto corrisponde ai filtri. Prova filtri diversi.',empty_res:'Nessuna risorsa corrisponde ai filtri. Prova filtri diversi.',
empty_gh:'Nessun progetto corrisponde ai filtri. Prova filtri diversi.',empty_sk:'Nessuna Skill corrisponde ai filtri. Prova filtri diversi.',
empty_tu:'Nessun tutorial corrisponde ai filtri. Prova filtri diversi.',empty_mo:'Nessun percorso corrisponde ai filtri. Prova filtri diversi.',
profile_title:'Profilo di registrazione',profile_sub:'Compila una volta — i bookmark di autocompiling e il supporto AI alla registrazione usaranno queste informazioni. Salvato solo in locale.',
save_profile:'Salva profilo',copy_profile:'Copia tutto il profilo',
bookmark_title:'Bookmark di autocompiling',bookmark_sub:'Trascina il seguente pulsante nella barra dei segnalibri del browser. Poi, su qualsiasi pagina di registrazione, clicca per autocompilare i dati salvati come email, telefono, nome utente e altri (le password non vengono scritte — inseriscile manualmente).',
bookmark_link:'✦ Trascinami tra i segnalibri · Autocompila',copy_bookmarklet:'Copia codice bookmark',bookmark_compat:'Compatibile con Chrome / Edge / QQ Browser',
hint_password:'Le password non vengono scritte nel bookmark di autocompiling; inseriscile manualmente sulla pagina di registrazione.',
profile_name:'Nome / Denominazione',profile_name_ph:'Mario Rossi',profile_email:'Email principale',profile_email_ph:'name@example.com',
profile_backupEmail:'Email di backup',profile_backupEmail_ph:'backup@example.com',profile_phone:'Numero di telefono',profile_phone_ph:'13800000000',
profile_username:'Nome utente',profile_username_ph:'myname',profile_github:'Nome utente GitHub',profile_github_ph:'octocat',
profile_region:'Regione',profile_region_ph:'Cina / Stati Uniti',profile_inviteCode:'Codice invito / Note',profile_inviteCode_ph:'opzionale, riutilizzabile su più piattaforme',
records_title:'Registri di registrazione',table_platform:'Piattaforma',table_status:'Stato',table_account:'Account',table_apikey:'API Key',
table_baseurl:'Base URL',table_quota:'Quota ritirata',table_doc:'Link documenti / Note',table_action:'Azioni',
no_records:'Nessun registro di registrazione ancora. Clicca「Apri sito」su una scheda offerta per crearne uno automaticamente.',
st_pending:'In attesa',st_progress:'In corso',st_registered:'Registrato',st_failed:'Falliito',edit:'Modifica',doc_link:'Link documenti ↗',custom_activity:'Offerta personalizzata',
log_title:'Cronologia aggiornamenti dei dati',log_sub:'Ricerca automatica quotidiana su tutto il web per offerte Token gratuiti, risorse server/domini gratuiti, progetti GitHub di tendenza, Agent Skill, tutorial AI globali e risorse percorsi di monetizzazione AI, aggregate e aggiornate per categoria; gli elementi scaduti sono segnati e sostituiti automaticamente, le Skill di bassa qualità sono pulite. La cronologia è conservata in basso; il profilo di registrazione personale non è influenzato dagli aggiornamenti.',log_source:'Fonte: ',uncategorized:'Senza categoria',free_tool:'Strumento gratuito',custom_repo:'Personalizzato',
modal_edit:'Modifica',modal_cancel:'Annulla',modal_contact:'Contatti',contact_wechat:'WeChat',contact_qq:'QQ',contact_close:'Chiudi',qr_link_title:'I miei codici QR',qr_link_sub:'Amici · Supporto · Gruppo gratuito · tocca per ingrandire',qr_link_go:'Vedi ›',qr_link_tip:'Tocca per vedere il codice QR e scansionarlo',qr_modal_title:'I miei codici QR',qr_wx_title:'QR carta personale',qr_wx_sub:'Scansiona per aggiungere amici',qr_pr_title:'QR per ricompensa',qr_pr_sub:'Scansiona per supportare',qr_qq_title:'Gruppo QQ risorse gratuite',qr_qq_sub:'Gruppo QQ Shenji-SHENJI per risorse gratuite: 532897887',qr_tip:'Salva i codici QR e scansionali con WeChat per aggiungere, supportare o entrare nel gruppo QQ delle risorse gratuite.',
record_title:'Registro di registrazione',rec_status:'Stato',rec_account:'Account',rec_account_ph:'Email / Telefono',rec_apikey:'API Key',rec_apikey_ph:'Incolla dopo la creazione',
rec_baseurl:'Base URL',rec_baseurl_ph:'https://api.xxx.com/v1',rec_quota:'Quota ritirata',rec_quota_ph:'es. 100M token/giorno',
rec_date:'Data registrazione',rec_doc:'Link documenti / Percorso locale',rec_doc_ph:'Link o percorso di screenshot, documenti o prove',rec_notes:'Note',rec_notes_ph:'Problemi, codici, coupon d\'invito ecc.',save_record:'Salva registro',
tutorial_modal_title:'Aggiungi tutorial personalizzato',t_title:'Titolo tutorial *',t_title_ph:'es. Corso introduttivo ufficiale XXX',t_cat:'Settore',t_org:'Istituzione / Autore',t_org_ph:'es. Hugging Face',
t_level:'Livello',t_level_1:'Principiante',t_level_2:'Principiante→Intermedio',t_level_3:'Intermedio',t_level_4:'Avanzato',
t_format:'Formato',t_format_doc:'Corso di documenti',t_format_video:'Corso video',t_format_doc2:'Doc ufficiali',t_format_oss:'Tutorial open source',t_format_article:'Articolo pratico',t_format_book:'Libro online',t_format_course:'Corso universitario',
t_lang:'Lingua',t_duration:'Durata / Tempo',t_duration_ph:'es. circa 6 ore',t_url:'URL tutorial *',t_url_ph:'https://',t_desc:'Sintesi in una riga *',t_desc_ph:'Copre cosa questo tutorial',
t_tags:'Tag (separati da virgola)',t_tags_ph:'prompts, pratica',t_tier:'Livello',t_notes:'Note',add_tutorial:'Aggiungi tutorial',
skill_modal_title:'Aggiungi Skill personalizzato',s_name:'Nome Skill *',s_name_ph:'es. my-skill',s_cat:'Settore',s_cat_other:'Altro',s_desc:'Descrizione *',s_desc_ph:'Una riga su cosa fa questo Skill',
s_repo:'Repo di origine',s_repo_ph:'owner/repo',s_install:'Comando di installazione',s_install_ph:'npx skills add owner/repo',s_url:'URL repo / documenti *',s_url_ph:'https://',
s_tags:'Tag (separati da virgola)',s_tags_ph:'efficienza, devtools',s_tier:'Livello',s_notes:'Note',add_skill:'Aggiungi Skill',
custom_modal_res:'Aggiungi risorsa personalizzata',custom_modal_act:'Aggiungi offerta personalizzata',c_provider:'Nome piattaforma *',c_provider_ph:'es. XX Cloud',c_title:'Titolo offerta *',
c_title_res_ph:'es. Host 1 core 1G gratuito permanente',c_title_act_ph:'es. 10M token per nuovi utenti',c_type:'Tipo di risorsa',c_type_cloud:'Cloud server',c_type_host:'Cloud host',c_type_serverless:'Serverless',c_type_hosting:'Piattaforma di hosting',c_type_domain:'Dominio',
c_quota_res:'Config / Quota gratuita',c_quota_act:'Quota gratuita',c_quota_ph:'Descrizione quota',c_cadence:'Ciclo',c_cadence_1:'Permanente',c_cadence_12:'12 mesi',c_cadence_6:'6 mesi',c_cadence_3:'1-3 mesi',c_cadence_once:'Una sola volta',c_cadence_daily:'Giornaliero',c_cadence_monthly:'Mensele',c_cadence_usage:'A uso',
c_url:'URL registrazione / offerta *',c_url_ph:'https://',c_deadline:'Scadenza',c_method:'Modalità di ritiro',c_method_ph:'es. registrazione via email',c_notes:'Note',add_resource:'Aggiungi risorsa',add_activity:'Aggiungi offerta',
login_title:'Login · Sincronizzazione cloud',login_app:'SHENJI Resource Workbench',login_sub:'Dopo il login, profilo, registri e contenuti personalizzati si sincronizzano automaticamente in cloud — coerenti su tutti i dispositivi.',reg_title:"Registrati / Accedi · Sincronizzazione cloud",tab_email:"Email",tab_wechat:"WeChat",tab_phone:"Telefono",login_email_ph:"Indirizzo email (QQ Mail supportata)",email_login:"Registrati / Accedi",login_email_tip:"Nessun telefono necessario. La prima verifica email crea automaticamente l'account - puoi impostare anche una password (poi accedi con account e password); dopo averla fatta, ricevi il codice sulla stessa email. Limiti di frequenza e tentativi impediscono registrazioni di massa.",login_email_pass_ph:"Password (impostata alla registrazione, opzionale)",login_wechat_tip:"Apri in WeChat per l’autorizzazione con un tocco; su PC appare un codice QR. Dopo l’autorizzazione registrazione e accesso sono automatici.",login_phone_tip:"L’accesso con telefono è facoltativo. Email o WeChat sono più comodi e non richiedono verifiche via telefono.",login_err_email:"Inserisci un indirizzo email valido",login_locked:"Troppi tentativi, riprova tra {n} minuti",login_throttle:"Richieste troppo frequenti, riprova tra {n} secondi",login_no_cloud:"Servizio cloud non pronto, riprova più tardi",nav_center:"Area personale",pf_nickname:"Nickname",pf_nickname_ph:"Il tuo nickname",pf_group_identity:"Identità",pf_group_contact:"Contatti",pf_group_accounts:"Account piattaforma",pf_group_region:"Regione",pf_avatar:"URL immagine avatar",pf_avatar_ph:"https://example.com/avatar.png (facoltativo)",pf_bio:"Biografia",pf_bio_ph:"Breve presentazione (facoltativo)",acct_guest_title:"Non autenticato",acct_guest_sub:"Accedi per vedere qui le informazioni dell'account, il metodo di accesso e lo stato della sincronizzazione cloud.",acct_btn_login:"Registrati / Accedi",acct_unnamed:"Nessun nickname impostato",acct_signed_in:"Autenticato",acct_provider:"Metodo di accesso",acct_uid:"ID account",acct_cloud_on:"Sincronizzazione cloud attiva",acct_cloud_off:"Sincronizzazione cloud inattiva",avatar_edit:"Tocca per caricare",avatar_err_type:"Scegli un file immagine",avatar_err_size:"L'immagine non deve superare {n}MB",avatar_ok:"Avatar aggiornato",id_allocating:"Assegnazione...",fancy_pool_title:"Pool ID premium",fancy_pool_desc:"Questi numeri non vengono assegnati automaticamente e sono riservati a un futuro sistema ID premium: numeri corti (1-5 cifre) e numeri con schema (ripetuti, consecutivi, ABAB, ecc.).",fancy_pool_intro:"Il pool ID premium raccoglie i numeri esclusi dall'assegnazione automatica. Il tuo account riceve un numero normale da 100000 in poi, in ordine; i numeri con schema vengono saltati automaticamente.",fancy_pool_note:"In futuro un sistema ID premium potrebbe offrirli per selezione, riscatto o vantaggi membership. Attualmente solo visualizzazione, acquisto non disponibile.",region_prov_ph:"Seleziona provincia",region_city_ph:"Seleziona città",region_dist_ph:"Seleziona distretto",
login_phone:'Numero di telefono',send_code:'Ottieni codice',login_code:'Codice SMS',phone_login:'Login',login_err_phone:'Inserisci un numero di telefono valido di 11 cifre',login_err_code:'Inserisci il codice',login_err_otp:'Ottieni prima il codice',toast_auth_cb:'Il callback di autorizzazione non ha un metodo di login valido',tab_pwd:'Account e password',login_pwd_email_ph:'Indirizzo email',login_pwd_pass_ph:'Password (almeno 6 caratteri)',login_pwd_nick_ph:'Nickname (obbligatorio alla registrazione)',login_pwd_submit:'Registrati / Accedi',login_pwd_tip:'Sistema account locali: account e password sono salvati solo in questo browser (localStorage), non vengono uploadati sul cloud e non servono codici di verifica. Le password sono salvate in codifica Base64 (non crittografate). Alla registrazione è obbligatorio un nickname; dopo il controllo delle doppie email il login avviene automaticamente.',login_pwd_err_email:'Inserisci un indirizzo email valido',login_pwd_err_pass:'La password deve avere almeno 6 caratteri',login_pwd_err_wrong:'Email o password errati',login_pwd_err_nick:'Inserisci un nickname (obbligatorio alla registrazione)',login_pwd_ok_login:'Login eseguito (account locale)',login_pwd_ok_register:'Registrazione completata, benvenuto (account locale)',
title_xiaodou:'SHENJI · Pool codici Fagiolo',sub_xiaodou:'Codici invito della community · Auto-aggiornamento · Copia in un tap · Memorizzato in locale',
xd_notice:'<b>Informazioni sul Pool codici Fagiolo:</b> I codici sono raccolti da inviti condivisi pubblicamente dalla community (X / Weibo / Zhihu / LINUX DO), sincronizzati ogni 5 secondi; pagina non ufficiale. "Forse disponibile" significa solo che non ci sono segnalazioni di malfunzionamento: un codice, un uso, chi arriva prima. Le marcature "Provato" sono salvate solo in questo browser. Rispetta le regole delle piattaforme.',
xd_badge:'Fonte community · Non ufficiale',xd_slogan:'Con l\'occhio di Dio, vedi il meccanismo di tutte le cose.',xd_hero_desc:'Raccoglie codici invito Fagiolo condivisi, auto-aggiornamento, copia in un tap e memorizzazione locale dei codici provati.',
xd_refresh_now:'Aggiorna ora',xd_open_source:'Apri originale',xd_live:'Sync live',xd_loading:'Caricamento…',xd_synced:'Sincronizzato: ',xd_fetch_fail:'Caricamento fallito, riprova più tardi',
xd_stat_total:'Codici totali',xd_stat_avail:'Forse disponibile',xd_stat_used:'Usato / Dubbio',xd_stat_tried:'Provato in locale',
xd_search_ph:'Cerca codice, autore…',xd_status_all:'Tutti gli stati',xd_status_avail:'Forse disponibile',xd_status_used:'Usato / Dubbio',xd_status_tried:'Provato in locale',xd_status_confirmed:'Confermato usato',
xd_sort_new:'Più recenti',xd_sort_expiry:'Per scadenza',xd_sort_replies:'Per risposte',
xd_copy:'Copia codice',xd_mark_tried:'Provato',xd_undo_tried:'Annulla',xd_tried:'Segnato come provato',xd_untried:'Marcatura rimossa',xd_refreshed:'Pool aggiornato',
xd_expiry:'Valido fino al',xd_replies:' risposte',xd_min_ago:' min fa',xd_hour_ago:' ore fa',xd_day_ago:' giorni fa',xd_empty:'Nessun codice corrisponde al filtro',
title_patrol:'Centro di monitoraggio',sub_patrol:'Sincronizzazione · link · dati, tre controlli a colpo d\'occhio',
patrol_notice:'<b>Informazioni sul centro di monitoraggio:</b> Questa workbench è una pagina statica locale. I push git e le ricerche sul web girano in background tramite le attività pianificate di WorkBuddy e non possono essere avviati direttamente dal browser. Gli stati qui sotto provengono dal file dati e dai record locali. "Genera comando" copia un comando pronto: incollalo in WorkBuddy per eseguire subito un controllo. La verifica della raggiungibilità dei link gira davvero nel browser e i risultati sono salvati solo in locale.',
patrol_stat_total:'Voci totali',patrol_stat_offers:'Quote gratuite',patrol_stat_resources:'Server / Domini',patrol_stat_bad:'Link problematici',
patrol_sync_title:'① Monitoraggio sync pianificato',patrol_sync_sub:'Controlla le modifiche locali e fa commit/push automatico su GitHub; gira in background ogni ora ai minuti :00/:15/:30/:45.',
patrol_sync_repo:'Repository',patrol_sync_branch:'Branch',patrol_sync_freq:'Frequenza',patrol_sync_freq_val:'Ogni ora :00/:15/:30/:45',patrol_sync_last:'Ultima sincronizzazione',
patrol_btn_sync:'Genera comando di sync',patrol_btn_history:'Cronologia esecuzioni locali',
patrol_link_title:'② Monitoraggio disponibilità link',patrol_link_sub:'Sonda davvero i siti delle piattaforme dal browser (dipende dalle policy CORS dei siti di destinazione — solo indicativo); risultati salvati solo in locale.',
patrol_btn_link_run:'Avvia controllo link',patrol_btn_stop:'Ferma',patrol_scope_offers:'Quote gratuite',patrol_scope_resources:'Server / Domini',patrol_scope_all:'Tutti',
patrol_link_empty:'Non ancora controllato. Clicca "Avvia controllo link" per eseguire; i risultati vengono salvati in locale.',patrol_link_checked:'Controllato alle',
patrol_state_ok:'Raggiungibile',patrol_state_bad:'Non raggiungibile',patrol_state_wait:'Controllo in corso',
patrol_badge_auto:'Auto (background)',patrol_badge_ok:'Tutto okay',patrol_badge_issue:'{n} problemi',patrol_badge_none:'Non controllato',
patrol_no_targets:'Nessun link in questa categoria',patrol_stopped:'Fermato',patrol_link_done:'Controllo completato: {n} totali, {b} non raggiungibili',patrol_no_records:'Nessuna cronologia locale',
patrol_update_title:'③ Aggiornamento dati giornaliero',patrol_update_sub:'Cerca nel web nuove quote gratuite, risorse, classifiche e notizie, rimuove i duplicati e pulisce le voci scadute; gira ogni giorno alle 09:00 in background.',
patrol_update_next:'Pianificazione',patrol_update_last:'Ultimo aggiornamento',patrol_update_daily:'Ogni giorno 09:00',patrol_update_none:'Nessun log di aggiornamento',
patrol_btn_update:'Genera comando di aggiornamento',patrol_btn_goto_log:'Vedi log completo',
login_or:'oppure un altro metodo',wechat_login:'Login WeChat con un solo clic',login_tip:'La workbench è usabile anche senza login — i dati restano nel browser locale. Dopo il login i dati si sincronizzano in cloud e ti seguono su ogni dispositivo.',login_user:'Utente registrato',
deadline_expired:'✕ Scaduta',deadline_today:'Scade oggi',deadline_tomorrow:'Scade domani',deadline_left:'( ',deadline_days:' giorni rimasti)',deadline_long:'Valido a lungo termine',
toast_record_created:'Registro in corso creato — torna a inserire l\'esito dopo la registrazione',toast_gh_ai:'Comando di sintesi del progetto copiato, incolla in una conversazione WorkBuddy',
toast_sk_install:'Comando di installazione copiato — leggi SKILL.md prima di eseguire',toast_sk_ai:'Comando di valutazione della Skill copiato, incolla in una conversazione WorkBuddy',
toast_tu_ai:'Comando di apprendimento copiato, incolla in una conversazione WorkBuddy',toast_deleted:'Cancellato',toast_record_saved:'Registro salvato in locale',toast_login_required:"Accedi prima per gestire i progetti personalizzati",
toast_ai:'Comando di supporto copiato, incolla in una conversazione WorkBuddy',toast_profile_saved:'Profilo salvato in locale, bookmark aggiornato',
toast_copied:'Copiato negli appunti',toast_copy_fail:'Copia fallita, seleziona manualmente',toast_bookmarklet:'Trascina prima questo pulsante nella barra dei segnalibri del browser',
toast_contact:'Dopo la copia, incolla in WeChat / QQ per aggiungere contatti. Puoi anche salvare con una screenshot.',toast_tutorial_added:'Tutorial aggiunto',toast_skill_added:'Skill aggiunta',toast_custom_added:'Aggiunto',
toast_export:'Backup scaricato',toast_import_ok:'Backup importato',toast_import_fail:'Formato file non valido',toast_login_ok:'Login effettuato, dati cloud sincronizzati',
toast_logout:'Uscito dal login',toast_code_sent:'Codice di verifica inviato',toast_tutorial_fields:'Compila titolo, sintesi e link',toast_skill_fields:'Compila nome, descrizione e link',toast_custom_fields:'Compila nome piattaforma, titolo e link',
confirm_del_skill:'Cancellare questa Skill personalizzata?',confirm_del_tutorial:'Cancellare questo tutorial personalizzato?',confirm_del_record:'Cancellare questo registro?',confirm_del_custom:'Cancellare questo elemento?',
boot_skip:'Salta SKIP ›',boot_enter:'Entra in SHENJI →',boot_brand:'SHENJI',boot_slogan:'Con lo sguardo del dio, contemplare le meccaniche di tutto',boot_init:'Inizializzando il kernel SHENJI',lang_title:'Lingua dell\'interfaccia',
nav_news:'Notizie AI',nav_projects:'Progetti',title_news:'Notizie AI',sub_news:'Ricerca quotidiana nel web delle notizie AI del giorno, deduplicazione automatica',title_projects:'Progetti',sub_projects:'Progetti AI attivi, a un clic di distanza',notice_news:'Notizie AI: Ogni giorno si cerca nel web le notizie e gli aggiornamenti AI del giorno, si rimuovono i duplicati e si aggiungono a questa sezione, in ordine cronologico inverso. Nuove notizie AI appariranno qui automaticamente.',notice_projects:'Progetti: Una raccolta di opere di progetti AI attivi, aperture a un clic. Clicca "Aggiungi progetto" per aggiungere nuovi progetti in qualsiasi momento; i progetti aggiunti vengono sincronizzati automaticamente nel cloud.',stat_news:'Notizie totali',stat_news_today:'Nuove oggi',stat_news_sources:'Fonti',stat_projects:'Progetti totali',stat_projects_custom:'Progetti personali',search_news:'Cerca titoli, riepiloghi delle notizie…',search_projects:'Cerca nome progetto, tag…',news_range_all:'Tutto il periodo',news_range_today:'Oggi',news_range_7d:'Ultimi 7 giorni',news_source:'Fonte',news_view:'Vedi originale',news_empty:'Nessuna notizia ancora. I nuovi elementi appariranno automaticamente dopo gli aggiornamenti quotidiani.',projects_empty:'Nessun progetto ancora. Clicca "Aggiungi progetto" per iniziare.',btn_add_project:'Aggiungi progetto',project_modal_title:'Aggiungi progetto',p_name:'Nome progetto',p_name_ph:'Inserisci il nome del progetto',p_desc:'Descrizione',p_desc_ph:'Descrivi brevemente il progetto',p_url:'URL progetto',p_url_ph:'Inserisci il link del progetto',p_tags:'Tag (separati da virgole)',p_tags_ph:'Separa più tag con le virgole',project_open:'Apri progetto',custom_tag:'Personale',toast_project_fields:'Compila nome, descrizione e URL del progetto',toast_project_added:'Progetto aggiunto',src_orig:'Originale',src_web:'Aggiunta dal web',src_webupd:'Aggiornamento dal web',src_user:'Fornito dall’utente',type_cloud:'Server cloud',type_vm:'VM cloud',type_serverless:'Serverless',type_hosting:'Piattaforma di hosting',type_domain:'Dominio',type_vhost:'Host virtuale',type_db:'Database',cd_daily:'Giornaliero',cd_monthly:'Mensile',cd_once:'Una volta',cd_perm:'Permanente',cd_usage:'Autilizzo',cd_weekly:'Settimanale',cd_year:'Annuale',cd_12m:'12 mesi',cd_6m:'6 mesi',cd_12mperm:'12 mesi + permanente',cd_permonce:'Permanente + una volta',cd_45d:'Rinnovo ogni 45 giorni',cd_renewyear:'Rinnovo annuale',cd_13m:'1-3 mesi',reg_domestic:'Nazionale',reg_overseas:'Estero',reg_domintl:'Nazionale / Internazionale',reg_ovdom:'Estero / disponibile in Italia',lv_beginner:'Iniziale',lv_intermediate:'Intermedio',lv_advanced:'Avanzato',lv_high:'Alto',lv_b2i:'Iniziale → Intermedio',lv_b2a:'Iniziale → Avanzato',lg_zh:'Cinese',lg_en:'Inglese',tk_download:'Scarica e installa',tk_web:'Ingresso web',tk_selfhost:'Open source autogestito',nav_airdrop:'Airdrop gratuiti',title_airdrop:'Progetti di airdrop gratuiti',sub_airdrop:'Participazione senza capitale · regole trasparenti · guida al ritiro e consigli di sicurezza',notice_airdrop:'<b>Progetti di airdrop gratuiti：</b> Vengono elencati solo i progetti accessibili senza capitale, con regole trasparenti e verificabili, corredati di guida al ritiro e consigli di sicurezza. Ogni giorno alle 00:00 si cercano nuovi airdrop in tutto il web, si eliminano i duplicati prima di aggiungerli e si sincronizzano solo dopo il superamento della verifica automatica. <b>L’aggiunta di progetti è riservata agli amministratori</b> (tappa 5 volte il nome del brand in alto a sinistra per attivare la modalità amministratore); i visitatori possono solo sfogliare. Gli airdrop comportano rischi: leggi sempre le regole ufficiali prima di partecipare e attenzione alle pagine fraudolente.',stat_airdrop:'Airdrop elencati',stat_airdrop_claim:'Ritiro in corso',stat_airdrop_custom:'Progetti personali',search_airdrop:'Cerca nome progetto, catena, tag…',airdrop_empty:'Nessun airdrop ancora. I nuovi elementi appariranno automaticamente dopo gli aggiornamenti quotidiani.',btn_add_airdrop:'＋ Aggiungi airdrop',airdrop_modal_title:'Aggiungi progetto airdrop',a_name:'Nome del progetto *',a_name_ph:'es. AS Aster fase 6',a_desc:'Descrizione *',a_desc_ph:'Di cosa si occupa il progetto e perché può essere partecipato gratuitamente',a_url:'URL ufficiale / di ritiro *',a_url_ph:'Inserisci il link ufficiale',a_chain:'Catena / rete',a_chain_ph:'es. BSDC / ETH / SOL',a_reward:'Ricompense',a_reward_ph:'es. 64.000.000 ASTER',a_claim:'Modalità di ritiro',a_claim_ph:'es. connessione del wallet e ritiro',a_deadline:'Scadenza del ritiro',a_steps_t:'Guida al ritiro',a_safety_t:'Consigli di sicurezza',a_tags:'Tag (separati da virgole)',a_tags_ph:'airdrop, gratuito, attivo',toast_airdrop_fields:'Compila nome, descrizione e URL del progetto',toast_airdrop_added:'Progetto airdrop aggiunto',confirm_del_airdrop:'Eliminare questo progetto airdrop personale?',toast_admin_only:'Operazione riservata agli amministratori. Attiva prima la modalità amministratore',
skcat_agent:'Sviluppo Agent / Flussi di lavoro',skcat_cloud:'Servizi cloud / Ops',skcat_fe:'Design front-end',skcat_fe_ds:'Design front-end / Sistemi di design',skcat_be:'Sviluppo back-end / Rust',skcat_mm:'Creazione multimediale',skcat_sec:'Verifica di sicurezza',skcat_dev:'Ingegneria dello sviluppo',skcat_opt:'Ottimizzazione skill / Agent',skcat_eff_cloud:'Efficienza / Cloud drive',skcat_eff_collab:'Efficienza / Collaborazione',skcat_mem:'Efficienza e memoria',skcat_data:'Ricerca dati',skcat_office:'Lavoro documentale',skcat_browser:'Automazione del browser',skcat_game:'Sviluppo giochi / Effetti',skcat_mkt:'Marketing e crescita',skcat_video_agent:'Produzione video / Agent',skcat_video_cam:'Produzione video / Movimenti di camera',skcat_res:'Indice delle risorse',tucat_aigc:'AIGC creatività e design visivo',tucat_biz:'Strategia aziendale AI e prodotto',tucat_gov:'Sicurezza AI, governance ed etica',tucat_wf:'Flussi di lavoro AI e automazione',tucat_agent:'Sviluppo Agent',tucat_agent_gc:'Sviluppo Agent / Google Cloud',tucat_agent_mcp:'Sviluppo Agent e MCP',tucat_agent_pat:'Sviluppo Agent e pattern di design',tucat_emb:'AI incorporata e AI su hardware',tucat_llm:'Applicazioni e sviluppo di modelli grandi',tucat_ml:'Fondamenti di machine learning',tucat_gpu:'Deep learning / Calcolo GPU',
fmt_nb_mini:'Minicorso Notebook',fmt_nb:'Corso Notebook',fmt_yt:'Video YouTube',fmt_col:'Colonna',fmt_col_pod:'Colonna / Podcast',fmt_zhrepo:'Corso cinese + repository di codice',fmt_gpulab:'Cloud GPU Lab',fmt_lab:'Lab interattivo',fmt_recipe:'Rette di codice',fmt_spec:'Corso speciale online',fmt_book:'Libro online',fmt_manual:'Manuale online',fmt_course:'Corso online',fmt_courselab:'Corso online + Lab',fmt_sec:'Guida alla sicurezza',fmt_doc:'Documenti ufficiali',fmt_fw:'Framework ufficiale',fmt_guide:'Guida pratica',fmt_article:'Articolo pratico',fmt_oszh:'Corso cinese open source',fmt_os:'Tutorial open source',fmt_oslib:'Libreria di tutorial open source',fmt_osdoc:'Documenti open source',fmt_oscourse:'Corso open source',fmt_osproj:'Progetto open source',fmt_doct:'Tutorial da documenti',fmt_docc:'Corso da documenti',fmt_law:'Commento normativo',fmt_series:'Serie di video',fmt_video:'Corso video',fmt_res:'Guida alle risorse',fmt_uni:'Corso universitario',mg_c_light:'1. Monetizzazione C-side a asset leggeri',mg_b_service:'2. Servizi pesanti e soluzioni B-side',mg_b_content:'2. Monetizzazione contenuti e traffico',mg_model:'3. Modelli di monetizzazione commerciali',mg_b_svc2:'3. Monetizzazione servizi B-side',mg_brand:'4. Monetizzazione del brand personale',mg_advice:'4. Consigli chiave per il passo avanti',
nav_admin:'Gestione',ps_registered:'Registrati',ps_completeness:'Completezza profilo',ps_cloud:'Sincronizzazione cloud',admin_entry_sub:'Area admin · verifica richiesta',admin_gate_title:'Verifica amministratore',admin_gate_ph:'Inserisci password di amministratore',admin_gate_submit:'Verifica e accedi',admin_gate_wrong:'Password errata, riprova',admin_gate_ok:'Verifica riuscita, accesso consentito',reg_avatar:'Avatar',reg_avatar_tip:"Scegli un avatar predefinito qui sotto o clicca sull'avatar a sinistra per caricarne uno tuo (facoltativo)",adm_title:'Console di amministrazione',adm_nav_cap:'Moduli',adm_tab_overview:'Panoramica',adm_tab_content:'Gestione contenuti',adm_tab_search:'Ricerca globale',adm_tab_fancy:'Numeri speciali',adm_tab_health:'Controllo salute',adm_tab_users:'Registrazioni utente',adm_users_title:'Registrazioni utente',adm_users_desc:'Visualizza nickname, email e orari di registrazione degli utenti registrati su questo dispositivo, con ricerca e eliminazione',adm_users_count:'Registrati',adm_users_latest:'Ultima registrazione',adm_users_col_name:'Nickname',adm_users_col_email:'Email',adm_users_col_time:'Ora registrazione',adm_users_col_ops:'Azioni',adm_users_search:'Cerca nickname o email',adm_users_empty:'Nessun utente registrato',adm_users_del:'Elimina',adm_users_del_confirm:'Eliminare questo utente? Il account non potrà più accedere.',adm_users_del_done:'Utente eliminato',adm_users_note:'I dati di registrazione sono salvati solo in questo browser; cancellando i dati del browser si perdono. Attiva il cloud service per la gestione multi-device.',adm_tab_backup:'Backup',adm_console_ver:'Console v2',adm_state_on:'Attivo',adm_state_off:'Disattivo',adm_state_all:'Tutti gli stati',adm_filter_all:'Tutte le sezioni',adm_add:'Aggiungi voce',adm_batch_del:'Elimina multipla',adm_col_name:'Nome',adm_col_section:'Sezione',adm_col_state:'Stato',adm_col_link:'Link',adm_col_ops:'Azioni',adm_no_items:'Nessuna voce trovata',adm_edit:'Modifica',adm_enable:'Attiva',adm_disable:'Disattiva',adm_save:'Salva',adm_saved:'Modifiche salvate',adm_toggled:'Stato aggiornato',adm_select_first:'Seleziona prima le voci da eliminare',adm_confirm_batch:'Eliminare {n} voci selezionate? Questa azione non può essere annullata.',adm_content_desc:'Filtra, modifica, attiva e elimina le voci personalizzate',adm_backup_hint:'Il backup include profilo, registrazioni e contenuti personalizzati. L\'importazione sovrascrive i dati attuali.',admin_state_on:'Modalità admin attiva',admin_state_off:'Modalità admin inattiva',admin_state_desc_on:'Puoi modificare ed eliminare le voci personalizzate',admin_state_desc_off:'Sola lettura · attiva l\'interruttore in alto a destra',admin_fancy_title:'Impostazioni numeri speciali',admin_fancy_desc:'Configura numeri, descrizione e nota del pool di numeri speciali. Le modifiche sono immediate (salvate solo in questo browser).',admin_fancy_numbers:'Elenco numeri (uno per riga, anche separati da virgola)',admin_fancy_intro:'Descrizione del pool',admin_fancy_note:'Nota',admin_fancy_save:'Salva impostazioni',admin_fancy_saved:'Impostazioni salvate',admin_fancy_empty:'Inserisci almeno un numero',admin_fancy_ph:'es. 100000',admin_fancy_preview:'Anteprima attuale',reg_age:'Età',reg_age_ph:'La tua età',reg_qq:'Numero QQ',reg_qq_ph:'Il tuo numero QQ',reg_wechat:'ID WeChat',reg_wechat_ph:'Il tuo ID WeChat'

},
admin_builtin:'Integrati',admin_custom:'Personalizzati',admin_total:'Totale',admin_overview:'Panoramica Workbench',admin_overview_desc:'Statistiche in tempo reale delle voci integrate e personalizzate di tutte le sezioni',admin_search:'Ricerca globale',admin_search_desc:'Cerca nomi, riepiloghi, tag e URL in tutte le sezioni',admin_search_ph:'Digita una parola chiave per cercare in tutte le sezioni…',admin_search_hint:'Inserisci una parola chiave qui sopra per cercare le voci in tutte le sezioni',admin_search_none:'Nessuna voce trovata',admin_search_found:'Trovate',admin_locate:'Vai a',admin_manage:'Gestisci contenuti personalizzati',admin_manage_desc:'Gestisci le voci personalizzate in tutte le sezioni; le voci integrate sono di sola lettura',admin_custom_empty:'Nessuna voce personalizzata. Attiva la modalità amministratore e usa il pulsante ＋ Aggiungi nelle sezioni.',admin_health:'Controllo integrità dati',admin_health_desc:'Controlla ID duplicati, link non validi e campi chiave mancanti',admin_health_run:'Avvia controllo',admin_health_running:'Controllo di tutte le sezioni…',admin_health_ok:'Nessun problema trovato. I dati sono integri.',admin_health_found:'Problemi trovati',admin_health_dup:'ID duplicato',admin_health_url:'Link non valido',admin_health_missing:'Campo chiave mancante',admin_gate_title:'Verifica amministratore',admin_gate_desc:'Il sistema di gestione è riservato agli amministratori. Inserisci la password.',admin_gate_ph:'Inserisci password amministratore',admin_gate_submit:'Verifica e accedi',admin_gate_wrong:'Password errata, riprova',admin_gate_ok:'Verificato. Modalità amministratore attiva.',
};
var LANG_NAMES={zh:'中文',en:'English',th:'ไทย',ja:'日本語',ko:'한국어',de:'Deutsch',it:'Italiano'};
var currentLang='zh';
function t(k){var d=I18N[currentLang];return d&&d[k]!=null?d[k]:(I18N.zh[k]!=null?I18N.zh[k]:k);}
/* 值翻译：将 data.js 中的中文枚举值映射到翻译键，用于切换语言时翻译数据值 */
var VAL_MAP={
  '原文':'src_orig','网络补充':'src_web','网络更新':'src_webupd','用户原文':'src_user',
  '云服务器':'type_cloud','云服务器/托管':'type_cloud','云主机':'type_vm','Serverless':'type_serverless','托管平台':'type_hosting','域名':'type_domain','域名/DNS':'type_domain','虚拟主机':'type_vhost','数据库':'type_db',
  '每日':'cd_daily','每月':'cd_monthly','一次性':'cd_once','永久':'cd_perm','按量':'cd_usage','每周':'cd_weekly','一年':'cd_year','12个月':'cd_12m','6个月':'cd_6m','12个月 + 永久':'cd_12mperm','永久 + 一次性':'cd_permonce','每45天续期':'cd_45d','每年续期':'cd_renewyear','1-3个月':'cd_13m',
  '国内':'reg_domestic','海外':'reg_overseas','国内/国际':'reg_domintl','海外/国内可用':'reg_ovdom',
  '入门':'lv_beginner','进阶':'lv_intermediate','高级':'lv_advanced','高阶':'lv_high','入门→进阶':'lv_b2i','入门→高级':'lv_b2a',
  '中文':'lg_zh','英文':'lg_en',
  '下载安装':'tk_download','网页入口':'tk_web','开源自托管':'tk_selfhost',
  'Agent 开发 / 工作流':'skcat_agent','云服务 / 运维':'skcat_cloud','前端设计':'skcat_fe','前端设计 / 设计系统':'skcat_fe_ds','后端开发 / Rust':'skcat_be','多媒体创作':'skcat_mm','安全审计':'skcat_sec','开发工程':'skcat_dev','技能优化 / Agent':'skcat_opt','效率 / 云盘':'skcat_eff_cloud','效率 / 协作':'skcat_eff_collab','效率记忆':'skcat_mem','数据科研':'skcat_data','文档办公':'skcat_office','浏览器自动化':'skcat_browser','游戏开发 / 游戏特效':'skcat_game','营销增长':'skcat_mkt','视频制作 / Agent':'skcat_video_agent','视频制作 / 运镜':'skcat_video_cam','资源目录':'skcat_res',
  'AIGC创意与视觉设计':'tucat_aigc','AI商业战略与产品':'tucat_biz','AI安全、治理与伦理':'tucat_gov','AI工作流与自动化':'tucat_wf','Agent 开发':'tucat_agent','Agent 开发 / Google Cloud':'tucat_agent_gc','Agent 开发与 MCP':'tucat_agent_mcp','Agent 开发与设计模式':'tucat_agent_pat','具身智能与硬件AI':'tucat_emb','大模型应用与开发':'tucat_llm','机器学习基础':'tucat_ml','深度学习 / GPU 计算':'tucat_gpu',
  'Notebook 微课程':'fmt_nb_mini','Notebook 课程':'fmt_nb','YouTube 视频':'fmt_yt','专栏':'fmt_col','专栏 / 播客':'fmt_col_pod','中文课程 + 代码仓库':'fmt_zhrepo','云 GPU Lab':'fmt_gpulab','交互实验室':'fmt_lab','代码食谱':'fmt_recipe','在线专项课':'fmt_spec','在线书':'fmt_book','在线手册':'fmt_manual','在线课程':'fmt_course','在线课程 + Lab':'fmt_courselab','安全指南':'fmt_sec','官方文档':'fmt_doc','官方框架':'fmt_fw','实战指南':'fmt_guide','实战文章':'fmt_article','开源中文课程':'fmt_oszh','开源教程':'fmt_os','开源教程库':'fmt_oslib','开源文档':'fmt_osdoc','开源课程':'fmt_oscourse','开源项目':'fmt_osproj','文档教程':'fmt_doct','文档课程':'fmt_docc','法规解读':'fmt_law','视频系列':'fmt_series','视频课程':'fmt_video','资源指南':'fmt_res','高校课程':'fmt_uni',
  '一、C端轻资产变现':'mg_c_light','二、B端重服务与解决方案':'mg_b_service','二、内容与流量变现':'mg_b_content','三、主流商业化收费模式':'mg_model','三、B 端服务变现':'mg_b_svc2','四、个人品牌变现':'mg_brand','四、核心破局建议':'mg_advice'
};
function trVal(v){var k=VAL_MAP[v];return k?t(k):v;}
function loadLang(){try{return localStorage.getItem('tw_lang')||'zh';}catch(e){return 'zh';}}
function setLang(l){
  if(!I18N[l])return;
  currentLang=l;
  try{localStorage.setItem('tw_lang',l);}catch(e){}
  document.documentElement.lang=l;
  applyI18n();
}
function applyI18n(){
  document.title=t('doc_title');
  /* P2：搜索与社交分享卡片随语言同步 */
  var _desc=t('meta_desc');
  var _meta=function(sel,val){var el=document.querySelector(sel);if(el)el.setAttribute('content',val);};
  _meta('meta[name="description"]',_desc);
  _meta('meta[property="og:title"]',t('doc_title'));
  _meta('meta[property="og:description"]',_desc);
  _meta('meta[name="twitter:title"]',t('doc_title'));
  _meta('meta[name="twitter:description"]',_desc);
  var _lo={zh:'zh_CN',en:'en_US',th:'th_TH',ja:'ja_JP',ko:'ko_KR',de:'de_DE',it:'it_IT'};
  _meta('meta[property="og:locale"]',_lo[currentLang]||'zh_CN');
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'),function(el){el.textContent=t(el.dataset.i18n);});
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-html]'),function(el){el.innerHTML=t(el.dataset.i18nHtml);});
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-ph]'),function(el){el.setAttribute('placeholder',t(el.dataset.i18nPh));});
  Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-title]'),function(el){el.setAttribute('title',t(el.dataset.i18nTitle));});
  // 当前视图的大标题/副标题没有 data-i18n 标记（由 setView 动态设置），切语言时需手动刷新
  if(typeof TITLES!=='undefined'&&TITLES[currentView]){
    var vt=document.getElementById('view-title'),vs=document.getElementById('view-sub');
    if(vt)vt.textContent=t(TITLES[currentView][0]);
    if(vs)vs.textContent=t(TITLES[currentView][1]);
  }
  render();
}

/* ---------- 云服务（多端同步） ---------- */
var CLOUD_CONFIG={
  endpoint:'https://shenji-resource-workbench-09920.app.workbuddy.host',
  oauthRelayBaseUrl:'https://www.workbuddy.cn/v2/as/genie-baas/oauth',
  publishableKey:'wbpk_WhPhZ7Qwl3c30UiTRebwZj_EvFKzu4mKTf0ox1vODZE21cBWLf4XKCw'
};
var cloud=null,cloudReady=false,loggedIn=false,currentUser=null,sdkLoading=null;
var KIND_MAP={
  tw_profile_v1:'profile',
  tw_records_v1:'records',
  tw_custom_v1:'custom_offers',
  tw_custom_res_v1:'custom_resources',
  tw_custom_sk_v1:'custom_skills',
  tw_custom_tu_v1:'custom_tutorials',
  tw_projects_v1:'custom_projects',
  tw_favs_v1:'favorites'
};
var KIND_TO_KEY={};
Object.keys(KIND_MAP).forEach(function(k){KIND_TO_KEY[KIND_MAP[k]]=k;});

/* 云服务按应用保留域名做严格 Origin 校验；独立域名下直接走本地账号，不发注定失败的请求 */
function cloudOriginOK(){
  var o=(location.origin||'').toLowerCase();
  return o==='https://shenji-resource-workbench-09920.app.workbuddy.host'||
         /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
}
function ensureCloud(){
  if(!cloudOriginOK())return Promise.resolve(null);
  if(cloudReady)return Promise.resolve(cloud);
  if(sdkLoading)return sdkLoading;
  sdkLoading=new Promise(function(resolve){
    function init(){
      try{
        cloud=WorkBuddyCloud.createWorkBuddyCloud({
          endpoint:CLOUD_CONFIG.endpoint,
          oauthRelayBaseUrl:CLOUD_CONFIG.oauthRelayBaseUrl,
          publishableKey:CLOUD_CONFIG.publishableKey
        });
        cloudReady=true;resolve(cloud);
      }catch(e){resolve(null);}
    }
    if(window.WorkBuddyCloud){init();}
    else{
      var s=document.createElement('script');
      s.src='https://cdn.jsdelivr.net/npm/@tencent-ai/workbuddy-cloud-sdk@dev/lib/index.global.js';
      s.onload=init;s.onerror=function(){resolve(null);};
      document.head.appendChild(s);
    }
  });
  return sdkLoading;
}

/* 云端同步：拉取当前用户全部数据写入本地 */
function cloudPull(){
  if(!cloudReady||!loggedIn||!cloud)return;
  cloud.database.from('sync_data').select('kind,data').then(function(res){
    if(res.error||!res.data)return;
    res.data.forEach(function(row){
      var k=KIND_TO_KEY[row.kind];
      if(k){try{localStorage.setItem(k,JSON.stringify(row.data));}catch(e){}}
    });
    render();
  });
}
/* 云端同步：推送单类数据到云端（upsert） */
function cloudPush(kind,value){
  if(!cloudReady||!loggedIn||!cloud)return;
  var ownerName=currentUser?currentUser.name:null;
  cloud.database.from('sync_data').select('id').eq('kind',kind).maybeSingle().then(function(res){
    if(res.error)return;
    if(res.data&&res.data.id){
      cloud.database.from('sync_data').update({data:value,owner_name:ownerName}).eq('id',res.data.id);
    }else{
      cloud.database.from('sync_data').insert({kind:kind,data:value,owner_name:ownerName});
    }
  });
}

/* 注册同步队列：云服务不可用时暂存 localStorage，恢复后自动补传（按邮箱去重） */
var REG_SYNC_QUEUE_KEY='tw_reg_sync_queue_v1';
function regSyncQueue(){try{return JSON.parse(localStorage.getItem(REG_SYNC_QUEUE_KEY)||'[]');}catch(e){return [];}}
function regSyncEnqueue(item){
  var q=regSyncQueue();
  for(var i=0;i<q.length;i++){if(String(q[i].email||'')===String(item.email||''))return;}
  q.push(item);
  try{localStorage.setItem(REG_SYNC_QUEUE_KEY,JSON.stringify(q));}catch(e){}
}
function regSyncDequeue(email){
  var q=regSyncQueue().filter(function(it){return String(it.email||'')!==String(email||'');});
  try{localStorage.setItem(REG_SYNC_QUEUE_KEY,JSON.stringify(q));}catch(e){}
}
/* 注册数据同步到云端 reg_users 表：邮箱唯一，已存在则跳过（幂等）
   createdAt 传入真实注册时间（ISO 字符串），缺省由数据库 now() 生成；
   失败按指数退避重试 3 次（1s/2s/4s），最终失败入队，云服务就绪后自动补传 */
function cloudSyncRegUser(email,name,source,createdAt,retry){
  if(retry===undefined)retry=0;
  var payload={email:email,name:name||null,source:source||'local'};
  if(createdAt)payload.created_at=createdAt;
  function attempt(){
    if(!cloudReady||!cloud||!cloud.database){
      regSyncEnqueue({email:email,name:payload.name,source:payload.source,created_at:payload.created_at||null});
      return;
    }
    cloud.database.from('reg_users').select('id').eq('email',email).maybeSingle().then(function(res){
      if(res.error)return fail();
      if(res.data&&res.data.id){regSyncDequeue(email);return;} /* 云端已有该邮箱注册记录，跳过 */
      cloud.database.from('reg_users').insert(payload).then(function(r){
        if(r.error&&r.error.code==='23505'){regSyncDequeue(email);return;} /* 并发下唯一约束冲突，忽略 */
        if(r.error)return fail();
        regSyncDequeue(email); /* 同步成功，出队 */
      });
    });
  }
  function fail(){
    if(retry<3){setTimeout(function(){cloudSyncRegUser(email,name,source,createdAt,retry+1);},1000*Math.pow(2,retry));}
    else{regSyncEnqueue({email:email,name:payload.name,source:payload.source,created_at:payload.created_at||null});}
  }
  attempt();
}
/* 云服务就绪后，补传队列中积压的注册同步 */
function flushRegSyncQueue(){
  if(!cloudReady||!cloud||!cloud.database)return;
  var q=regSyncQueue();
  if(!q.length)return;
  q.forEach(function(item){cloudSyncRegUser(item.email,item.name,item.source,item.created_at,3);});
}
/* 从云端拉取全部注册用户（后台管理展示用）；返回 Promise，失败时 reject */
function cloudFetchRegUsers(){
  if(!cloudReady||!cloud||!cloud.database)return Promise.reject(new Error('cloud_off'));
  return cloud.database.from('reg_users').select('email,name,source,created_at').order('created_at',{ascending:false}).then(function(res){
    if(res.error)throw res.error;
    return res.data||[];
  });
}
/* 从云端删除指定邮箱的注册记录 */
function cloudDelRegUser(email){
  if(!cloudReady||!cloud||!cloud.database)return Promise.reject(new Error('cloud_off'));
  return cloud.database.from('reg_users').delete().eq('email',email).then(function(res){
    if(res.error)throw res.error;
  });
}

/* 注册/登录：邮箱 OTP（推荐）+ 手机号 OTP + 微信；含防批量风控 */
var pendingOtp=null;          // 手机号 OTP challenge
var pendingEmailOtp=null;     // 邮箱 OTP challenge
var K_AUTH_GUARD='tw_auth_guard_v1'; // 风控计数（本机）
var EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var PHONE_RE=/^1\d{10}$/;

/* ---- 防批量风控：失败计数锁定 + 发送倒计时 ---- */
function getAuthGuard(){
  var g={fails:0,lockUntil:0};
  try{var s=localStorage.getItem(K_AUTH_GUARD);if(s)g=JSON.parse(s);}catch(e){}
  return g;
}
function setAuthGuard(g){try{localStorage.setItem(K_AUTH_GUARD,JSON.stringify(g));}catch(e){}}
function isLocked(){
  var g=getAuthGuard();
  if(g.lockUntil&&Date.now()<g.lockUntil){return true;}
  if(g.lockUntil&&Date.now()>=g.lockUntil){g.fails=0;g.lockUntil=0;setAuthGuard(g);}
  return false;
}
function noteFail(){
  var g=getAuthGuard();g.fails=(Number(g.fails)||0)+1;
  if(g.fails>=5){g.lockUntil=Date.now()+15*60*1000;g.fails=0;}
  setAuthGuard(g);
  return g;
}
function noteSuccess(){setAuthGuard({fails:0,lockUntil:0});}
function guardRemain(){
  var g=getAuthGuard();
  return g.lockUntil?Math.max(1,Math.ceil((g.lockUntil-Date.now())/60000)):0;
}
/* 发送按钮倒计时：同一邮箱/手机号 60 秒内只能发一次 */
function startCountdown(btn,sec){
  if(!btn)return;
  var original=btn.textContent,left=sec;
  btn.disabled=true;
  btn.textContent=left+'s';
  var iv=setInterval(function(){
    left--;
    if(left<=0){clearInterval(iv);btn.disabled=false;btn.textContent=original;}
    else btn.textContent=left+'s';
  },1000);
}
function checkSendThrottle(key){
  var k='tw_send_'+key;
  var last=0;try{last=Number(localStorage.getItem(k))||0;}catch(e){}
  if(Date.now()-last<60000){return Math.ceil((60000-(Date.now()-last))/1000);}
  try{localStorage.setItem(k,String(Date.now()));}catch(e){}
  return 0;
}

/* ---- 邮箱验证码：注册 / 登录（免密码，支持 QQ 邮箱等任意邮箱） ---- */
function sendEmailCode(email){
  var err=document.getElementById('login-email-err');
  err.textContent='';
  if(!EMAIL_RE.test(email)){err.textContent=t('login_err_email');return;}
  if(isLocked()){err.textContent=t('login_locked').replace('{n}',guardRemain());return;}
  var wait=checkSendThrottle('email:'+email.toLowerCase());
  if(wait>0){err.textContent=t('login_throttle').replace('{n}',wait);return;}
  var btn=document.getElementById('send-email-code-btn');
  ensureCloud().then(function(c){
    if(!c){err.textContent=t('login_no_cloud');return;}
    c.auth.sendOtp({email:email}).then(function(res){
      if(res.error){err.textContent=res.error.message;noteFail();return;}
      pendingEmailOtp={email:email,verificationId:res.data.verificationId,isExistingUser:res.data.isExistingUser};
      startCountdown(btn,60);
      toast(t('toast_code_sent'));
    });
  });
}
function submitEmailLogin(email,code,pass){
  var err=document.getElementById('login-email-err');
  err.textContent='';
  if(isLocked()){err.textContent=t('login_locked').replace('{n}',guardRemain());return;}
  if(!pendingEmailOtp||pendingEmailOtp.email!==email){err.textContent=t('login_err_otp');return;}
  if(!code){err.textContent=t('login_err_code');return;}
  var isNew=!pendingEmailOtp.isExistingUser;
  /* 填写了密码：登录时校验本地密码，注册时注册成功后保存 */
  if(pass){
    if(pass.length<6){err.textContent=t('login_pwd_err_pass');return;}
    var accounts=getLocalAccounts();
    var exist=null;
    for(var i=0;i<accounts.length;i++){if(accounts[i].email===email){exist=accounts[i];break;}}
    if(exist&&!checkPass(pass, exist.pass)){err.textContent=t('login_pwd_err_wrong');return;}
  }
  ensureCloud().then(function(c){
    if(!c){err.textContent=t('login_no_cloud');return;}
    c.auth.verifyOtp({email:pendingEmailOtp.email,verificationId:pendingEmailOtp.verificationId,isExistingUser:pendingEmailOtp.isExistingUser,token:code}).then(function(res){
      if(res.error){err.textContent=res.error.message;noteFail();return;}
      pendingEmailOtp=null;noteSuccess();
      /* 新用户注册且设置了密码：写入本地账号库，之后可用账号密码方式登录 */
      if(pass&&isNew){
        var accs=getLocalAccounts(),has=false;
        for(var j=0;j<accs.length;j++){if(accs[j].email===email){has=true;break;}}
        if(!has){
          var nick=(document.getElementById('reg-nickname')||{}).value;
          accs.push({name:nick&&nick.trim()?nick.trim():'',email:email,pass:encodePass(pass),createdAt:new Date().toISOString()});
          saveLocalAccounts(accs);
        }
      }
      onLoginSuccess(res.data.user);
    });
  });
}

/* ---- 手机号验证码（可选） ---- */
function sendPhoneCode(phone){
  var err=document.getElementById('login-phone-err');
  err.textContent='';
  if(!PHONE_RE.test(phone)){err.textContent=t('login_err_phone');return;}
  if(isLocked()){err.textContent=t('login_locked').replace('{n}',guardRemain());return;}
  var wait=checkSendThrottle('phone:'+phone);
  if(wait>0){err.textContent=t('login_throttle').replace('{n}',wait);return;}
  var btn=document.getElementById('send-phone-code-btn');
  ensureCloud().then(function(c){
    if(!c){err.textContent=t('login_no_cloud');return;}
    c.auth.sendOtp({phone:phone}).then(function(res){
      if(res.error){err.textContent=res.error.message;noteFail();return;}
      pendingOtp={phone:phone,verificationId:res.data.verificationId,isExistingUser:res.data.isExistingUser};
      startCountdown(btn,60);
      toast(t('toast_code_sent'));
    });
  });
}
function submitPhoneLogin(phone,code){
  var err=document.getElementById('login-phone-err');
  err.textContent='';
  if(isLocked()){err.textContent=t('login_locked').replace('{n}',guardRemain());return;}
  if(!pendingOtp||pendingOtp.phone!==phone){err.textContent=t('login_err_otp');return;}
  ensureCloud().then(function(c){
    if(!c){err.textContent=t('login_no_cloud');return;}
    c.auth.verifyOtp({phone:pendingOtp.phone,verificationId:pendingOtp.verificationId,isExistingUser:pendingOtp.isExistingUser,token:code}).then(function(res){
      if(res.error){err.textContent=res.error.message;noteFail();return;}
      pendingOtp=null;noteSuccess();onLoginSuccess(res.data.user);
    });
  });
}
function wechatLogin(){
  ensureCloud().then(function(c){
    if(!c)return;
    c.auth.signInWithOAuth({provider:'wechat',redirectTo:location.origin}).then(function(res){
      if(res.error){toast(res.error.message);return;}
      location.assign(res.data.url);
    });
  });
}

/* ---- 账号密码注册 / 登录（纯前端本地账号，参考 hellogithub-dark 方式） ----
   账号存 localStorage：tw_local_accounts = [{name,email,pass,createdAt}]
   密码 Base64 编码存储（非加密，仅避免明文直读）；当前登录用户存 tw_local_user。
   file:// 等 localStorage 不可用时降级为内存存储（当前会话有效）。 */
var LOCAL_ACCOUNTS_KEY='tw_local_accounts_v1';
var LOCAL_USER_KEY='tw_local_user_v1';
var localAccountsMem=null;  /* localStorage 不可用时的内存降级 */
function localStoreGet(k){
  try{return localStorage.getItem(k);}catch(e){
    if(localAccountsMem&&k===LOCAL_ACCOUNTS_KEY)return localAccountsMem;
    return null;
  }
}
function localStoreSet(k,v){
  try{localStorage.setItem(k,v);}catch(e){
    if(k===LOCAL_ACCOUNTS_KEY)localAccountsMem=v;
  }
}
function localStoreDel(k){
  try{localStorage.removeItem(k);}catch(e){
    /* localStorage 不可用：仅账号内存降级有意义，用户键无需内存态 */
  }
}
/* 同步 SHA-256（纯 JS，无外部依赖；用于本地密码派生与会话令牌，非服务端鉴权） */
function sha256Hex(ascii){
  var K=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,
    3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,
    3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,
    2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,
    666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,
    2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,
    430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,
    1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298];
  var H=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225];
  function rotr(x,n){return (x>>>n)|(x<<(32-n));}
  var bytes=[];
  for(var i=0;i<ascii.length;i++){
    var c=ascii.charCodeAt(i);
    if(c<128)bytes.push(c);
    else if(c<2048){bytes.push(192|(c>>6),128|(c&63));}
    else if(c<55296||c>=57344){bytes.push(224|(c>>12),128|((c>>6)&63),128|(c&63));}
    else {i++;var cp=0x10000+(((c&1023)<<10)|(ascii.charCodeAt(i)&1023));
      bytes.push(240|(cp>>18),128|((cp>>12)&63),128|((cp>>6)&63),128|(cp&63));}
  }
  var bitLen=bytes.length*8;
  bytes.push(128);
  while(bytes.length%64!==56)bytes.push(0);
  var hi=Math.floor(bitLen/0x100000000),lo=bitLen>>>0;
  bytes.push((hi>>>24)&255,(hi>>>16)&255,(hi>>>8)&255,hi&255,(lo>>>24)&255,(lo>>>16)&255,(lo>>>8)&255,lo&255);
  var W=new Array(64);
  for(var off=0;off<bytes.length;off+=64){
    for(var t=0;t<16;t++)W[t]=(bytes[off+4*t]<<24)|(bytes[off+4*t+1]<<16)|(bytes[off+4*t+2]<<8)|bytes[off+4*t+3];
    for(var t=16;t<64;t++){
      var s0=rotr(W[t-15],7)^rotr(W[t-15],18)^(W[t-15]>>>3);
      var s1=rotr(W[t-2],17)^rotr(W[t-2],19)^(W[t-2]>>>10);
      W[t]=(W[t-16]+s0+W[t-7]+s1)>>>0;
    }
    var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for(var t=0;t<64;t++){
      var S1=rotr(e,6)^rotr(e,11)^rotr(e,25);
      var ch=(e&f)^((~e)&g);
      var t1=(h+S1+ch+K[t]+W[t])>>>0;
      var S0=rotr(a,2)^rotr(a,13)^rotr(a,22);
      var maj=(a&b)^(a&c)^(b&c);
      var t2=(S0+maj)>>>0;
      h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
    }
    H[0]=(H[0]+a)>>>0;H[1]=(H[1]+b)>>>0;H[2]=(H[2]+c)>>>0;H[3]=(H[3]+d)>>>0;
    H[4]=(H[4]+e)>>>0;H[5]=(H[5]+f)>>>0;H[6]=(H[6]+g)>>>0;H[7]=(H[7]+h)>>>0;
  }
  var out='';
  for(var i=0;i<8;i++)out+=('00000000'+H[i].toString(16)).slice(-8);
  return out;
}
var LOCAL_PASS_SALT='shenji-local-v2-2026';

function encodePass(p){return 'sha256$'+sha256Hex(LOCAL_PASS_SALT+'|'+String(p));}
function checkPass(p,stored){
  if(!stored)return false;
  if(String(stored).indexOf('sha256$')===0)return stored===encodePass(p);
  /* 兼容旧版 Base64 记录：校验通过后自动迁移为加盐哈希 */
  var old;try{old=btoa(unescape(encodeURIComponent(String(p))));}catch(e){old=String(p);}
  if(stored===old)return true;
  return false;
}
function getLocalAccounts(){
  var s=localStoreGet(LOCAL_ACCOUNTS_KEY);
  if(!s)return [];
  try{var a=JSON.parse(s);return Array.isArray(a)?a:[];}catch(e){return [];}
}
function saveLocalAccounts(list){localStoreSet(LOCAL_ACCOUNTS_KEY,JSON.stringify(list));}
function getLocalUser(){
  var s=localStoreGet(LOCAL_USER_KEY);
  if(!s)return null;
  try{var u=JSON.parse(s);return u&&u.email?u:null;}catch(e){return null;}
}
function saveLocalUser(u){localStoreSet(LOCAL_USER_KEY,JSON.stringify(u));}
function clearLocalUser(){localStoreDel(LOCAL_USER_KEY);}

/* 本地账号注册 / 登录提交：邮箱已存在则登录，不存在则注册 */
function submitPwdAuth(email,pass){
  var err=document.getElementById('login-pwd-err');
  var msg=document.getElementById('login-pwd-msg');
  if(err)err.textContent='';
  if(msg)msg.textContent='';
  if(!EMAIL_RE.test(email)){if(err)err.textContent=t('login_pwd_err_email');return;}
  if(!pass||pass.length<6){if(err)err.textContent=t('login_pwd_err_pass');return;}
  var accounts=getLocalAccounts();
  var exist=null;
  for(var i=0;i<accounts.length;i++){if(accounts[i].email===email){exist=accounts[i];break;}}
  if(exist){
    /* 登录：校验密码 */
    if(!checkPass(pass, exist.pass)){if(err)err.textContent=t('login_pwd_err_wrong');return;}
    var u={name:exist.name||'',email:exist.email,platform:'本地账号'};
    saveLocalUser(u);
    onLocalLoginSuccess(u,t('login_pwd_ok_login'));
  }else{
    /* 注册：昵称必填、邮箱查重（查重已在上面完成） */
    var nick=(document.getElementById('reg-nickname')||{}).value;
    if(!nick||!nick.trim()){if(err)err.textContent=t('login_pwd_err_nick');return;}
    accounts.push({name:nick.trim(),email:email,pass:encodePass(pass),createdAt:new Date().toISOString()});
    saveLocalAccounts(accounts);
    cloudSyncRegUser(email,nick.trim(),'local',accounts[accounts.length-1].createdAt); /* 注册数据同步到云端（含真实注册时间） */
    var nu={name:nick.trim(),email:email,platform:'本地账号'};
    saveLocalUser(nu);
    onLocalLoginSuccess(nu,t('login_pwd_ok_register'));
  }
}
/* 本地账号登录成功后的统一入口：与云端登录共用登录态与 UI，但不触发云端同步 */
function onLocalLoginSuccess(user,toastMsg){
  loggedIn=true;currentUser=user;pendingOtp=null;pendingEmailOtp=null;
  try{collectRegProfile();}catch(e){}
  closeLoginModal();updateLoginUI();
  toast(toastMsg||t('toast_login_ok'));
  try{if(currentView!=='profile')setView('profile');else renderAccountCard();}catch(e){}
}
/* 退出登录时，若当前为本地账号则一并清除本地登录态 */
function isLocalAccount(){
  return !!(currentUser&&(currentUser.platform==='本地账号'||(!currentUser.app_metadata&&!currentUser.provider)));
}
/* 切换登录方式 */
function switchAuthTab(tab){
  ['email','pwd','wechat','phone'].forEach(function(x){
    var p=document.getElementById('pane-'+x);if(p)p.style.display=x===tab?'':'none';
  });
  Array.prototype.forEach.call(document.querySelectorAll('.auth-tab'),function(b){
    b.classList.toggle('active',b.dataset.tab===tab);
  });
}
function onLoginSuccess(user){
  loggedIn=true;currentUser=user;pendingOtp=null;
  try{collectRegProfile();}catch(e){}
  closeLoginModal();updateLoginUI();
  cloudPull();toast(t('toast_login_ok'));
  if(user&&user.email)cloudSyncRegUser(user.email,user.name,'cloud',user.created_at||user.createdAt||null); /* 云端注册同步 */
  try{if(currentView!=='profile')setView('profile');else renderAccountCard();}catch(e){}
  setTimeout(function(){cloudPull();allocateId();},600);
}
function signOut(){
  if(isLocalAccount()){clearLocalUser();}
  else if(cloudReady&&cloud&&cloud.auth){cloud.auth.signOut();}
  loggedIn=false;currentUser=null;
  updateLoginUI();toast(t('toast_logout'));
  try{if(currentView==='profile')renderAccountCard();}catch(e){}
}

/* OAuth 回调处理（微信等，启动时先于渲染执行） */
function handleAuthCallback(){
  var url=new URL(location.href);
  if(!url.searchParams.has('code')&&!url.searchParams.has('error'))return Promise.resolve();
  var provider=url.searchParams.get('provider');
  return ensureCloud().then(function(c){
    if(!c)return;
    var handler=null;
    if(provider==='wechat'&&c.auth&&c.auth.handleWechatWebCallback)handler=c.auth.handleWechatWebCallback;
    if(!handler){toast(t('toast_auth_cb'));return;}
    handler.call(c.auth).then(function(res){
      if(res.error){toast(res.error.message);}
      else if(res.data&&res.data.user){
        var keys=['code','state','provider'];
        for(var i=0;i<keys.length;i++)url.searchParams.delete(keys[i]);
        history.replaceState(null,'',url.pathname+url.search+url.hash);
        onLoginSuccess(res.data.user);
      }
    });
  });
}

/* 登录 UI */
function openLoginModal(){
  var m=document.getElementById('login-modal');
  if(!m)return;
  try{fillRegProfile();}catch(e){}
  document.getElementById('login-error').textContent='';
  var pe=document.getElementById('login-email');if(pe){pe.value='';}
  var ec=document.getElementById('email-code');if(ec){ec.value='';}
  var eep=document.getElementById('login-email-pass');if(eep){eep.value='';}
  var ee=document.getElementById('login-email-err');if(ee){ee.textContent='';}
  document.getElementById('login-phone').value='';
  document.getElementById('login-code').value='';
  document.getElementById('login-phone-err').textContent='';
  var phe=document.getElementById('login-phone-error');if(phe){phe.textContent='';}
  var pe2=document.getElementById('login-pwd-email');if(pe2){pe2.value='';}
  var pp=document.getElementById('login-pwd-pass');if(pp){pp.value='';}
  var pe3=document.getElementById('login-pwd-err');if(pe3){pe3.textContent='';}
  var pm2=document.getElementById('login-pwd-msg');if(pm2){pm2.textContent='';}
  switchAuthTab('email');
  if(isLocked()){
    var ee2=document.getElementById('login-email-err');
    if(ee2)ee2.textContent=t('login_locked').replace('{n}',guardRemain());
  }
  var _co=document.getElementById('cloud-origin-note');
  if(!_co){
    _co=document.createElement('div');_co.id='cloud-origin-note';_co.className='lm-err';
    _co.style.cssText='color:var(--muted);font-size:12px;line-height:1.6;margin:6px 0';
    var _le=document.getElementById('login-error');
    if(_le&&_le.parentNode)_le.parentNode.insertBefore(_co,_le);
  }
  if(_co){
    _co.style.display=cloudOriginOK()?'none':'block';
    if(!cloudOriginOK())_co.innerHTML='当前为独立域名，云端登录与多端同步请使用 <a href="https://shenji-resource-workbench-09920.app.workbuddy.host/?sharecode=D3KACNHCUW" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline">应用同源同步版</a>；本地账号、我的清单与订阅功能不受影响。';
  }
  m.classList.add('show');
}
function closeLoginModal(){
  var m=document.getElementById('login-modal');
  if(m)m.classList.remove('show');
}
var ADMIN_KEY='tw_admin_mode_v1';
var ADMIN_PASS_HASH=3198762709;          /* 管理密码校验值（兼容原密码，纯静态前端门禁仅防误触） */
var ADMIN_UNLOCK_KEY='tw_admin_unlock_v1'; /* 会话级：关闭标签页后需重新验证 */
var ADMIN_TOKEN_PREFIX='shenji-adm-'+ADMIN_PASS_HASH+'-';
function adminPassHash(str){var h=5381;for(var i=0;i<str.length;i++)h=(((h*33)>>>0)+str.charCodeAt(i))>>>0;return h>>>0;}
function adminUnlocked(){try{var v=sessionStorage.getItem(ADMIN_UNLOCK_KEY)||'';return v.indexOf(ADMIN_TOKEN_PREFIX)===0;}catch(e){return false;}}
var GATED_VIEWS=['records','patrol','log','admin']; /* 访客不可见、需密码解锁的板块 */
function openAdminGate(after){
  if(adminUnlocked()){if(after)after();return;}
  var body='<div class="admin-gate">'+
    '<div class="ag-lock">🔒</div>'+
    '<div class="ag-desc">'+esc(t('admin_gate_desc'))+'</div>'+
    '<input type="password" class="tw-input" id="admin-gate-input" placeholder="'+esc(t('admin_gate_ph'))+'" autocomplete="current-password">'+
    '<div class="ag-err" id="admin-gate-err"></div>'+
    '</div>';
  var foot='<button class="btn" data-act="close-modal">'+esc(t('modal_cancel'))+'</button>'+
    '<button class="btn primary" data-act="admin-gate-submit">'+esc(t('admin_gate_submit'))+'</button>';
  openModal(t('admin_gate_title'),body,foot);
  adminGateAfter=after||null;
  setTimeout(function(){var el=document.getElementById('admin-gate-input');if(el){el.focus();el.addEventListener('keydown',function(e){if(e.key==='Enter')submitAdminGate();});}},80);
}
var adminGateAfter=null;
function submitAdminGate(){
  var inp=document.getElementById('admin-gate-input');
  var err=document.getElementById('admin-gate-err');
  var val=inp?inp.value:'';
  if(adminPassHash(val)!==ADMIN_PASS_HASH){
    if(err){err.textContent=t('admin_gate_wrong');err.classList.add('show');}
    if(inp){inp.value='';inp.focus();}
    return;
  }
  try{sessionStorage.setItem(ADMIN_UNLOCK_KEY,ADMIN_TOKEN_PREFIX+sha256Hex(ADMIN_TOKEN_PREFIX+String(Date.now())));}catch(e){}
  applyAdminVisibility();
  closeModal();toast(t('admin_gate_ok'));
  if(adminGateAfter){var cb=adminGateAfter;adminGateAfter=null;cb();}
}
function isAdminMode(){try{return localStorage.getItem(ADMIN_KEY)==='1'&&adminUnlocked();}catch(e){return false;}}
function applyAdminVisibility(){
  var admin=isAdminMode();
  document.body.classList.toggle('admin-mode',admin);
  var btn=document.getElementById('login-btn');
  var usr=document.getElementById('login-user');
  var out=document.getElementById('logout-btn');
  if(btn)btn.style.display=(admin&&!loggedIn)?'':'none';
  if(out)out.style.display=(admin&&loggedIn)?'':'none';
  if(usr){
    if(admin&&loggedIn){
      var pf=getProfile();
      var nm=pf.nickname||pf.name||(currentUser&&currentUser.name)||t('login_user');
      usr.textContent=nm;usr.style.display='';usr.title=t('nav_center');
      usr.style.cursor='pointer';
    }else{usr.style.display='none';}
  }
  var ex=document.querySelector('.top-actions [data-act="export"]');
  if(ex)ex.style.display=admin?'':'none';
  var im=document.querySelector('.top-actions [data-act="import"]');
  if(im)im.style.display=admin?'':'none';
  var ct=document.querySelector('.top-actions [data-act="contact"]');
  if(ct)ct.style.display=admin?'':'none';
  var add=document.querySelector('.top-actions [data-act="add-custom"]');
  if(add){
    var show=!(currentView==='github'||currentView==='log'||currentView==='monetization'||currentView==='news'||currentView==='airdrop');
    add.style.display=(admin&&show)?'':'none';
    add.textContent=currentView==='skills'?t('btn_add_skill'):(currentView==='tutorials'?t('btn_add_tutorial'):(currentView==='resources'?t('btn_add_resource'):t('btn_add_offer')));
  }
  var adAdd=document.querySelector('[data-act="add-airdrop"]');
  if(adAdd)adAdd.style.display=(admin&&currentView==='airdrop')?'':'none';
  var unlocked=adminUnlocked();
  Array.prototype.forEach.call(document.querySelectorAll('#nav button[data-view]'),function(b){
    if(GATED_VIEWS.indexOf(b.dataset.view)>=0)b.style.display=unlocked?'':'none';
  });
  var ae=document.getElementById('admin-entry');
  if(ae)ae.classList.toggle('unlocked',unlocked);
}
function updateLoginUI(){
  applyAdminVisibility();
  /* 未登录（注册账号）时只显示注册面板，个人资料卡与自动填表书签仅在登录后出现 */
  var pm=document.getElementById('profile-main');
  if(pm)pm.style.display=loggedIn?'':'none';
}
function initAdminGesture(){
  var bar=document.querySelector('.brand-bar');
  if(!bar)return;
  var n=0,timer=null;
  bar.addEventListener('click',function(){
    n++;clearTimeout(timer);
    timer=setTimeout(function(){n=0;},3000);
    if(n>=5){
      n=0;clearTimeout(timer);
      var on=!isAdminMode();
      if(on&&!adminUnlocked()){
        openAdminGate(function(){
          try{localStorage.setItem(ADMIN_KEY,'1');}catch(e){}
          applyAdminVisibility();toast(t('admin_on'));
        });
        return;
      }
      try{if(on)localStorage.setItem(ADMIN_KEY,'1');else localStorage.removeItem(ADMIN_KEY);}catch(e){}
      applyAdminVisibility();
      toast(t(on?'admin_on':'admin_off'));
    }
  });
}

var REGION_DATA={"北京市":{"北京市":["东城区","西城区","朝阳区","丰台区","石景山区","海淀区","门头沟区","房山区","通州区","顺义区","昌平区","大兴区","怀柔区","平谷区","密云区","延庆区"]},"天津市":{"天津市":["和平区","河东区","河西区","南开区","河北区","红桥区","东丽区","西青区","津南区","北辰区","武清区","宝坻区","滨海新区","宁河区","静海区","蓟州区"]},"上海市":{"上海市":["黄浦区","徐汇区","长宁区","静安区","普陀区","虹口区","杨浦区","闵行区","宝山区","嘉定区","浦东新区","金山区","松江区","青浦区","奉贤区","崇明区"]},"重庆市":{"重庆市":["万州区","涪陵区","渝中区","大渡口区","江北区","沙坪坝区","九龙坡区","南岸区","北碚区","綦江区","大足区","渝北区","巴南区","黔江区","长寿区","江津区","合川区","永川区","南川区","璧山区","铜梁区","潼南区","荣昌区","开州区","梁平区","武隆区","石柱县","秀山县","酉阳县","彭水县"]},"河北省":{"石家庄市":["长安区","桥西区","新华区","裕华区","井陉县","正定县","栾城区","鹿泉区","藁城区"],"唐山市":["路南区","路北区","古冶区","开平区","丰南区","丰润区","曹妃甸区","滦南县","乐亭县"],"秦皇岛市":["海港区","山海关区","北戴河区","抚宁区","青龙县","昌黎县","卢龙县"],"邯郸市":["邯山区","丛台区","复兴区","峰峰矿区","肥乡区","永年区","临漳县","成安县"],"邢台市":["桥东区","桥西区","任泽区","南和区","临城县","内丘县","柏乡县"],"保定市":["竞秀区","莲池区","满城区","清苑区","徐水区","涞水县","阜平县","定兴县"],"张家口市":["桥东区","桥西区","宣化区","下花园区","万全区","崇礼区","张北县","康保县"],"承德市":["双桥区","双滦区","鹰手营子矿区","承德县","兴隆县","滦平县"],"沧州市":["新华区","运河区","沧县","青县","东光县","海兴县","盐山县"],"廊坊市":["安次区","广阳区","固安县","永清县","香河县","大城县","文安县"],"衡水市":["桃城区","冀州区","枣强县","武邑县","武强县","饶阳县","安平县"]},"山西省":{"太原市":["小店区","迎泽区","杏花岭区","尖草坪区","万柏林区","晋源区","清徐县","阳曲县","娄烦县"],"大同市":["平城区","云冈区","云州区","新荣区","阳高县","天镇县","广灵县"],"阳泉市":["城区","矿区","郊区","平定县","盂县"],"长治市":["潞州区","上党区","屯留区","潞城区","襄垣县","平顺县","壶关县"],"晋城市":["城区","泽州县","高平市","阳城县","陵川县","沁水县"],"朔州市":["朔城区","平鲁区","山阴县","应县","右玉县","怀仁市"],"晋中市":["榆次区","太谷区","榆社县","左权县","和顺县","昔阳县","寿阳县","祁县"],"运城市":["盐湖区","临猗县","万荣县","闻喜县","稷山县","新绛县","绛县","垣曲县"],"忻州市":["忻府区","定襄县","五台县","代县","繁峙县","宁武县","静乐县"],"临汾市":["尧都区","曲沃县","翼城县","襄汾县","洪洞县","古县","安泽县"],"吕梁市":["离石区","文水县","交城县","兴县","临县","柳林县","石楼县","岚县"]},"内蒙古自治区":{"呼和浩特市":["回民区","玉泉区","赛罕区","新城区","土默特左旗","托克托县","和林格尔县"],"包头市":["东河区","昆都仑区","青山区","石拐区","白云鄂博矿区","九原区","土默特右旗"],"乌海市":["海勃湾区","海南区","乌达区"],"赤峰市":["红山区","元宝山区","松山区","阿鲁科尔沁旗","巴林左旗","巴林右旗","克什克腾旗"],"通辽市":["科尔沁区","科尔沁左翼中旗","科尔沁左翼后旗","开鲁县","库伦旗","奈曼旗"],"鄂尔多斯市":["东胜区","康巴什区","达拉特旗","准格尔旗","鄂托克前旗","鄂托克旗","杭锦旗"],"呼伦贝尔市":["海拉尔区","扎赉诺尔区","阿荣旗","莫力达瓦旗","鄂伦春旗","陈巴尔虎旗"],"巴彦淖尔市":["临河区","五原县","磴口县","乌拉特前旗","乌拉特中旗","乌拉特后旗","杭锦后旗"],"乌兰察布市":["集宁区","卓资县","化德县","商都县","兴和县","凉城县","察哈尔右翼前旗"],"兴安盟":["乌兰浩特市","阿尔山市","科尔沁右翼前旗","科尔沁右翼中旗","扎赉特旗","突泉县"],"锡林郭勒盟":["锡林浩特市","阿巴嘎旗","苏尼特左旗","苏尼特右旗","东乌珠穆沁旗","西乌珠穆沁旗","太仆寺旗"],"阿拉善盟":["阿拉善左旗","阿拉善右旗","额济纳旗"]},"辽宁省":{"沈阳市":["和平区","沈河区","皇姑区","大东区","铁西区","浑南区","于洪区","沈北新区","辽中区","新民市"],"大连市":["中山区","西岗区","沙河口区","甘井子区","旅顺口区","金普新区","普兰店区","瓦房店市","庄河市"],"鞍山市":["铁东区","铁西区","立山区","千山区","台安县","岫岩县","海城市"],"抚顺市":["新抚区","东洲区","望花区","顺城区","抚顺县","新宾县","清原县"],"本溪市":["平山区","溪湖区","明山区","南芬区","本溪县","桓仁县"],"丹东市":["元宝区","振兴区","振安区","宽甸县","东港市","凤城市"],"锦州市":["古塔区","凌河区","太和区","黑山县","义县","北镇市","凌海市"],"营口市":["站前区","西市区","鲅鱼圈区","老边区","盖州市","大石桥市"],"阜新市":["海州区","新邱区","太平区","清河门区","细河区","阜新县","彰武县"],"辽阳市":["白塔区","文圣区","宏伟区","弓长岭区","太子河区","辽阳县","灯塔市"],"盘锦市":["双台子区","兴隆台区","大洼区","盘山县"],"铁岭市":["银州区","清河区","铁岭县","西丰县","昌图县","调兵山市","开原市"],"朝阳市":["双塔区","龙城区","朝阳县","建平县","喀喇沁左翼蒙古族自治县","北票市","凌源市"],"葫芦岛市":["连山区","龙港区","南票区","绥中县","建昌县","兴城市"]},"吉林省":{"长春市":["南关区","宽城区","朝阳区","二道区","绿园区","双阳区","九台区","农安县","榆树市","德惠市"],"吉林市":["船营区","昌邑区","龙潭区","丰满区","永吉县","蛟河市","桦甸市","舒兰市","磐石市"],"四平市":["铁西区","铁东区","梨树县","伊通县","公主岭市","双辽市"],"辽源市":["龙山区","西安区","东丰县","东辽县"],"通化市":["东昌区","二道江区","通化县","辉南县","柳河县","梅河口市","集安市"],"白山市":["浑江区","江源区","抚松县","靖宇县","长白县","临江市"],"松原市":["宁江区","前郭县","长岭县","乾安县","扶余市"],"白城市":["洮北区","镇赉县","通榆县","洮南市","大安市"],"延边朝鲜族自治州":["延吉市","图们市","敦化市","珲春市","龙井市","和龙市","汪清县","安图县"]},"黑龙江省":{"哈尔滨市":["道里区","南岗区","道外区","平房区","松北区","香坊区","呼兰区","阿城区","双城区","依兰县","方正县","宾县","巴彦县","木兰县","通河县","延寿县","尚志市","五常市"],"齐齐哈尔市":["龙沙区","建华区","铁锋区","昂昂溪区","富拉尔基区","碾子山区","梅里斯达斡尔族区","龙江县","泰来县","甘南县"],"鸡西市":["鸡冠区","恒山区","滴道区","梨树区","城子河区","麻山区","鸡东县","虎林市","密山市"],"鹤岗市":["东山区","工农区","南山区","兴安区","向阳区","兴山区","萝北县","绥滨县"],"双鸭山市":["尖山区","岭东区","四方台区","宝山区","集贤县","友谊县","宝清县","饶河县"],"大庆市":["萨尔图区","龙凤区","让胡路区","红岗区","大同区","肇州县","肇源县","林甸县","杜尔伯特蒙古族自治县"],"伊春市":["伊春区","南岔区","友好区","西林区","翠峦区","新青区","美溪区","金山屯区","五营区","乌马河区","汤旺河区","带岭区","乌伊岭区","红星区","上甘岭区","铁力市","嘉荫县"],"佳木斯市":["前进区","向阳区","东风区","郊区","桦南县","桦川县","汤原县","抚远市","同江市","富锦市"],"七台河市":["桃山区","新兴区","茄子河区","勃利县"],"牡丹江市":["东安区","阳明区","爱民区","西安区","牡丹江区","绥芬河市","海林市","宁安市","穆棱市","东宁市","林口县"],"黑河市":["爱辉区","嫩江县","逊克县","孙吴县","北安市","五大连池市"],"绥化市":["北林区","望奎县","兰西县","青冈县","庆安县","明水县","绥棱县","安达市","肇东市","海伦市"],"大兴安岭地区":["加格达奇区","松岭区","新林区","呼中区","呼玛县","塔河县","漠河县"]},"江苏省":{"南京市":["玄武区","秦淮区","建邺区","鼓楼区","浦口区","栖霞区","雨花台区","江宁区","六合区","溧水区","高淳区"],"无锡市":["梁溪区","滨湖区","锡山区","惠山区","新吴区","江阴市","宜兴市"],"徐州市":["云龙区","鼓楼区","贾汪区","泉山区","铜山区","丰县","沛县","邳州市","新沂市"],"常州市":["天宁区","钟楼区","新北区","武进区","金坛区","溧阳市"],"苏州市":["姑苏区","虎丘区","吴中区","相城区","吴江区","工业园区","常熟市","张家港市","昆山市","太仓市"],"南通市":["崇川区","通州区","海门区","海安市","如东县","启东市","如皋市"],"连云港市":["海州区","连云区","赣榆区","东海县","灌云县","灌南县"],"淮安市":["清江浦区","淮安区","淮阴区","洪泽区","涟水县","盱眙县","金湖县"],"盐城市":["亭湖区","盐都区","大丰区","响水县","滨海县","阜宁县","射阳县","建湖县","东台市"],"扬州市":["广陵区","邗江区","江都区","仪征市","高邮市","宝应县"],"镇江市":["京口区","润州区","丹徒区","新区","丹阳市","扬中市","句容市"],"泰州市":["海陵区","高港区","姜堰区","兴化市","靖江市","泰兴市"],"宿迁市":["宿豫区","宿城区","沭阳县","泗阳县","泗洪县"]},"浙江省":{"杭州市":["上城区","拱墅区","西湖区","滨江区","萧山区","余杭区","富阳区","临安区","临平区","钱塘区","桐庐县","淳安县","建德市"],"宁波市":["海曙区","江北区","鄞州区","镇海区","北仑区","奉化区","象山县","宁海县","余姚市","慈溪市"],"温州市":["鹿城区","龙湾区","瓯海区","洞头区","永嘉县","平阳县","苍南县","文成县","泰顺县","瑞安市","乐清市","龙港市"],"嘉兴市":["南湖区","秀洲区","嘉善县","海盐县","海宁市","平湖市","桐乡市"],"湖州市":["吴兴区","南浔区","德清县","长兴县","安吉县"],"绍兴市":["越城区","柯桥区","上虞区","新昌县","诸暨市","嵊州市"],"金华市":["婺城区","金东区","武义县","浦江县","兰溪市","义乌市","东阳市","永康市"],"衢州市":["柯城区","衢江区","常山县","开化县","龙游县","江山市"],"舟山市":["定海区","普陀区","岱山县","嵊泗县"],"台州市":["椒江区","黄岩区","路桥区","三门县","天台县","仙居县","温岭市","临海市","玉环市"],"丽水市":["莲都区","青田县","缙云县","遂昌县","松阳县","云和县","庆元县","景宁县","龙泉市"]},"安徽省":{"合肥市":["瑶海区","庐阳区","蜀山区","包河区","长丰县","肥东县","肥西县","庐江县","巢湖市"],"芜湖市":["镜湖区","弋江区","鸠江区","三山区","芜湖县","繁昌县","南陵县","无为市"],"蚌埠市":["龙子湖区","蚌山区","禹会区","淮上区","怀远县","五河县","固镇县"],"淮南市":["大通区","田家庵区","谢家集区","八公山区","潘集区","凤台县","寿县"],"马鞍山市":["花山区","雨山区","博望区","当涂县","含山县","和县"],"淮北市":["相山区","杜集区","烈山区","濉溪县"],"铜陵市":["铜官区","义安区","郊区","枞阳县"],"安庆市":["迎江区","大观区","宜秀区","怀宁县","太湖县","潜山市","岳西县","望江县","宿松县","桐城市"],"黄山市":["屯溪区","黄山区","徽州区","歙县","休宁县","黟县","祁门县"],"滁州市":["琅琊区","南谯区","来安县","全椒县","定远县","凤阳县","天长市","明光市"],"阜阳市":["颍州区","颍东区","颍泉区","临泉县","太和县","阜南县","颍上县","界首市"],"宿州市":["埇桥区","砀山县","萧县","灵璧县","泗县"],"六安市":["金安区","裕安区","叶集区","霍邱县","舒城县","金寨县","霍山县"],"亳州市":["谯城区","涡阳县","蒙城县","利辛县"],"池州市":["贵池区","东至县","石台县","青阳县"],"宣城市":["宣州区","郎溪县","广德市","宁国市","泾县","绩溪县","旌德县"]},"福建省":{"福州市":["鼓楼区","台江区","仓山区","马尾区","晋安区","长乐区","闽侯县","连江县","罗源县","闽清县","永泰县","平潭县","福清市"],"厦门市":["思明区","海沧区","湖里区","集美区","同安区","翔安区"],"莆田市":["城厢区","涵江区","荔城区","秀屿区","仙游县"],"三明市":["梅列区","三元区","明溪县","清流县","宁化县","大田县","尤溪县","沙县","将乐县","泰宁县","建宁县","永安市"],"泉州市":["鲤城区","丰泽区","洛江区","泉港区","惠安县","安溪县","永春县","德化县","南安市","石狮市","晋江市"],"漳州市":["芗城区","龙文区","龙海区","长泰区","漳浦县","云霄县","诏安县","东山县","南靖县","平和县","华安县"],"南平市":["延平区","建阳区","顺昌县","浦城县","光泽县","松溪县","政和县","邵武市","武夷山市","建瓯市"],"龙岩市":["新罗区","永定区","长汀县","上杭县","武平县","连城县","漳平市"],"宁德市":["蕉城区","霞浦县","古田县","屏南县","寿宁县","周宁县","柘荣县","福安市","福鼎市"]},"江西省":{"南昌市":["东湖区","西湖区","青云谱区","青山湖区","新建区","红谷滩区","南昌县","进贤县","安义县"],"景德镇市":["昌江区","珠山区","浮梁县","乐平市"],"萍乡市":["安源区","湘东区","莲花县","上栗县","芦溪县"],"九江市":["浔阳区","濂溪区","柴桑区","武宁县","修水县","永修县","德安县","庐山市","共青城市","瑞昌市"],"新余市":["渝水区","分宜县"],"鹰潭市":["月湖区","余江区","贵溪市"],"赣州市":["章贡区","南康区","赣县区","信丰县","大余县","上犹县","崇义县","安远县","龙南县","定南县","全南县","宁都县","于都县","兴国县","会昌县","寻乌县","石城县","瑞金市"],"吉安市":["吉州区","青原区","吉安县","吉水县","峡江县","新干县","泰和县","遂川县","万安县","安福县","永新县","井冈山市"],"宜春市":["袁州区","万载县","上高县","宜丰县","靖安县","奉新县","铜鼓县","丰城市","樟树市","高安市"],"抚州市":["临川区","东乡区","南城县","黎川县","崇仁县","乐安县","宜黄县","金溪县","资溪县","广昌县"],"上饶市":["信州区","广丰区","广信区","玉山县","铅山县","横峰县","弋阳县","余干县","鄱阳县","万年县","婺源县","德兴市"]},"山东省":{"济南市":["历下区","市中区","槐荫区","天桥区","历城区","长清区","章丘区","济阳区","莱芜区","钢城区","平阴县","商河县"],"青岛市":["市南区","市北区","李沧区","崂山区","城阳区","黄岛区","即墨区","胶州市","平度市","莱西市"],"淄博市":["淄川区","张店区","博山区","临淄区","周村区","桓台县","高青县","沂源县"],"枣庄市":["市中区","薛城区","峄城区","台儿庄区","山亭区","滕州市"],"东营市":["东营区","河口区","垦利区","利津县","广饶县"],"烟台市":["芝罘区","福山区","牟平区","莱山区","蓬莱区","龙口市","莱阳市","莱州市","招远市","栖霞市","海阳市"],"潍坊市":["潍城区","寒亭区","坊子区","奎文区","临朐县","昌乐县","青州市","诸城市","寿光市","安丘市","高密市","昌邑市"],"济宁市":["任城区","兖州区","微山县","鱼台县","金乡县","嘉祥县","汶上县","泗水县","梁山县","曲阜市","邹城市"],"泰安市":["泰山区","岱岳区","宁阳县","东平县","新泰市","肥城市"],"威海市":["环翠区","文登区","荣成市","乳山市"],"日照市":["东港区","岚山区","五莲县","莒县"],"临沂市":["兰山区","罗庄区","河东区","沂南县","郯城县","沂水县","兰陵县","费县","平邑县","莒南县","蒙阴县","临沭县"],"德州市":["德城区","陵城区","宁津县","庆云县","临邑县","齐河县","夏津县","武城县","乐陵市","禹城市"],"聊城市":["东昌府区","茌平区","阳谷县","莘县","东阿县","冠县","高唐县","临清市"],"滨州市":["滨城区","沾化区","惠民县","阳信县","无棣县","博兴县","邹平市"],"菏泽市":["牡丹区","定陶区","曹县","单县","成武县","巨野县","郓城县","鄄城县","东明县"]},"河南省":{"郑州市":["中原区","二七区","管城区","金水区","上街区","惠济区","中牟县","巩义市","荥阳市","新密市","新郑市","登封市"],"开封市":["龙亭区","顺河回族区","鼓楼区","禹王台区","祥符区","杞县","通许县","尉氏县","兰考县"],"洛阳市":["老城区","西工区","瀍河区","涧西区","吉利区","洛龙区","孟津县","新安县","栾川县","嵩县","汝阳县","宜阳县","洛宁县","伊川县","偃师市"],"平顶山市":["新华区","卫东区","石龙区","湛河区","宝丰县","叶县","鲁山县","郏县","舞钢市","汝州市"],"安阳市":["文峰区","北关区","殷都区","龙安区","安阳县","汤阴县","滑县","内黄县","林州市"],"鹤壁市":["鹤山区","山城区","淇滨区","浚县","淇县"],"新乡市":["红旗区","卫滨区","凤泉区","牧野区","新乡县","获嘉县","原阳县","延津县","封丘县","长垣市","卫辉市","辉县市"],"焦作市":["解放区","山阳区","中站区","马村区","修武县","博爱县","武陟县","温县","济源市","沁阳市","孟州市"],"濮阳市":["华龙区","清丰县","南乐县","范县","台前县","濮阳县"],"许昌市":["魏都区","建安区","鄢陵县","襄城县","禹州市","长葛市"],"漯河市":["源汇区","郾城区","召陵区","舞阳县","临颍县"],"三门峡市":["湖滨区","陕州区","渑池县","卢氏县","义马市","灵宝市"],"南阳市":["宛城区","卧龙区","南召县","方城县","西峡县","镇平县","内乡县","淅川县","社旗县","唐河县","新野县","桐柏县","邓州市"],"商丘市":["梁园区","睢阳区","民权县","睢县","宁陵县","柘城县","虞城县","夏邑县","永城市"],"信阳市":["浉河区","平桥区","罗山县","光山县","新县","固始县","潢川县","淮滨县","息县"],"周口市":["川汇区","淮阳区","扶沟县","西华县","商水县","沈丘县","郸城县","太康县","鹿邑县","项城市"],"驻马店市":["驿城区","西平县","上蔡县","平舆县","正阳县","确山县","泌阳县","汝南县","遂平县","新蔡县"]},"湖北省":{"武汉市":["江岸区","江汉区","硚口区","汉阳区","武昌区","青山区","洪山区","东西湖区","汉南区","蔡甸区","江夏区","黄陂区","新洲区"],"黄石市":["黄石港区","西塞山区","下陆区","铁山区","阳新县","大冶市"],"十堰市":["茅箭区","张湾区","郧阳区","郧西县","竹山县","竹溪县","房县","丹江口市"],"宜昌市":["西陵区","伍家岗区","点军区","猇亭区","夷陵区","远安县","兴山县","秭归县","长阳县","五峰县","宜都市","当阳市","枝江市"],"襄阳市":["襄城区","樊城区","襄州区","南漳县","谷城县","保康县","老河口市","枣阳市","宜城市"],"鄂州市":["梁子湖区","华容区","鄂城区"],"荆门市":["东宝区","掇刀区","沙洋县","钟祥市","京山市"],"孝感市":["孝南区","孝昌县","大悟县","云梦县","应城市","安陆市","汉川市"],"荆州市":["沙市区","荆州区","公安县","监利县","江陵县","石首市","洪湖市","松滋市"],"黄冈市":["黄州区","团风县","红安县","罗田县","英山县","浠水县","蕲春县","武穴市","麻城市"],"咸宁市":["咸安区","嘉鱼县","通城县","崇阳县","通山县","赤壁市"],"随州市":["曾都区","随县","广水市"],"恩施州":["恩施市","利川市","建始县","巴东县","宣恩县","咸丰县","来凤县","鹤峰县"],"仙桃市":["仙桃市"],"潜江市":["潜江市"],"天门市":["天门市"],"神农架林区":["神农架林区"]},"湖南省":{"长沙市":["芙蓉区","天心区","岳麓区","开福区","雨花区","望城区","长沙县","浏阳市","宁乡市"],"株洲市":["荷塘区","芦淞区","石峰区","天元区","渌口区","攸县","茶陵县","炎陵县","醴陵市"],"湘潭市":["雨湖区","岳塘区","湘潭县","湘乡市","韶山市"],"衡阳市":["珠晖区","雁峰区","石鼓区","蒸湘区","南岳区","衡阳县","衡南县","衡山县","衡东县","祁东县","耒阳市","常宁市"],"邵阳市":["双清区","大祥区","北塔区","邵东县","新邵县","邵阳县","隆回县","洞口县","绥宁县","新宁县","城步县","武冈市"],"岳阳市":["岳阳楼区","云溪区","君山区","岳阳县","华容县","湘阴县","平江县","汨罗市","临湘市"],"常德市":["武陵区","鼎城区","安乡县","汉寿县","澧县","临澧县","桃源县","石门县","津市市"],"张家界市":["永定区","武陵源区","慈利县","桑植县"],"益阳市":["资阳区","赫山区","南县","桃江县","安化县","沅江市"],"郴州市":["北湖区","苏仙区","桂阳县","宜章县","永兴县","嘉禾县","临武县","汝城县","桂东县","资兴市"],"永州市":["零陵区","冷水滩区","祁阳县","东安县","双牌县","道县","江永县","宁远县","蓝山县","新田县","江华县"],"怀化市":["鹤城区","中方县","沅陵县","辰溪县","溆浦县","会同县","麻阳县","新晃县","芷江县","靖州县","通道县","洪江市"],"娄底市":["娄星区","双峰县","新化县","冷水江市","涟源市"],"湘西州":["吉首市","泸溪县","凤凰县","花垣县","保靖县","古丈县","永顺县","龙山县"]},"广东省":{"广州市":["越秀区","海珠区","荔湾区","天河区","白云区","黄埔区","花都区","番禺区","南沙区","从化区","增城区"],"深圳市":["福田区","罗湖区","南山区","宝安区","龙岗区","盐田区","龙华区","坪山区","光明区","大鹏新区"],"珠海市":["香洲区","斗门区","金湾区"],"汕头市":["龙湖区","金平区","濠江区","潮阳区","潮南区","澄海区","南澳县"],"佛山市":["禅城区","南海区","顺德区","三水区","高明区"],"韶关市":["浈江区","武江区","曲江区","始兴县","仁化县","翁源县","乳源县","乐昌市","南雄市"],"河源市":["源城区","紫金县","龙川县","连平县","和平县","东源县"],"梅州市":["梅江区","梅县区","大埔县","丰顺县","五华县","平远县","蕉岭县","兴宁市"],"惠州市":["惠城区","惠阳区","博罗县","惠东县","龙门县"],"汕尾市":["城区","海丰县","陆河县","陆丰市"],"东莞市":["东莞市"],"中山市":["中山市"],"江门市":["蓬江区","江海区","新会区","台山市","开平市","鹤山市","恩平市"],"阳江市":["江城区","阳东区","阳西县","阳春市"],"湛江市":["赤坎区","霞山区","坡头区","麻章区","遂溪县","徐闻县","廉江市","雷州市","吴川市"],"茂名市":["茂南区","茂港区","电白区","信宜市","化州市","高州市"],"肇庆市":["端州区","鼎湖区","高要区","广宁县","怀集县","封开县","德庆县","四会市"],"清远市":["清城区","清新区","佛冈县","阳山县","连山县","连南县","英德市","连州市"],"潮州市":["湘桥区","潮安区","饶平县"],"揭阳市":["榕城区","揭东区","揭西县","惠来县","普宁市"],"云浮市":["云城区","云安区","新兴县","郁南县","罗定市"]},"广西壮族自治区":{"南宁市":["兴宁区","青秀区","江南区","西乡塘区","良庆区","邕宁区","武鸣区","隆安县","马山县","上林县","宾阳县","横州市"],"柳州市":["城中区","鱼峰区","柳南区","柳北区","柳江区","柳城县","鹿寨县","融安县","融水县","三江县"],"桂林市":["秀峰区","叠彩区","象山区","七星区","雁山区","临桂区","阳朔县","灵川县","全州县","兴安县","永福县","灌阳县","龙胜县","资源县","平乐县","荔浦市"],"梧州市":["万秀区","长洲区","龙圩区","苍梧县","藤县","蒙山县","岑溪市"],"北海市":["海城区","银海区","铁山港区","合浦县"],"防城港市":["港口区","防城区","上思县","东兴市"],"钦州市":["钦南区","钦北区","灵山县","浦北县"],"贵港市":["港北区","港南区","覃塘区","平南县","桂平市"],"玉林市":["玉州区","福绵区","容县","陆川县","博白县","兴业县","北流市"],"百色市":["右江区","阳圩区","田阳區","田东县","平果市","德保县","那坡县","凌云县","乐业县","田林县","西林县","隆林县","靖西市"],"贺州市":["八步区","平桂区","昭平县","钟山县","富川县"],"河池市":["金城江区","宜州区","南丹县","天峨县","凤山县","东兰县","罗城县","环江县","巴马县","都安县","大化县"],"来宾市":["兴宾区","忻城县","象州县","武宣县","金秀县","合山市"],"崇左市":["江州区","扶绥县","宁明县","龙州县","大新县","天等县","凭祥市"]},"海南省":{"海口市":["龙华区","琼山区","美兰区","秀英区"],"三亚市":["海棠区","吉阳区","天涯区","崖州区"],"三沙市":["西沙区","南沙区"],"儋州市":["儋州市"],"五指山市":["五指山市"],"琼海市":["琼海市"],"文昌市":["文昌市"],"万宁市":["万宁市"],"东方市":["东方市"],"定安县":["定安县"],"屯昌县":["屯昌县"],"澄迈县":["澄迈县"],"临高县":["临高县"],"白沙黎族自治县":["白沙黎族自治县"],"昌江黎族自治县":["昌江黎族自治县"],"乐东黎族自治县":["乐东黎族自治县"],"陵水黎族自治县":["陵水黎族自治县"],"保亭黎族苗族自治县":["保亭黎族苗族自治县"],"琼中黎族苗族自治县":["琼中黎族苗族自治县"]},"四川省":{"成都市":["锦江区","青羊区","金牛区","武侯区","成华区","龙泉驿区","青白江区","新都区","温江区","双流区","郫都区","新津区","都江堰市","彭州市","邛崃市","崇州市","简阳市"],"自贡市":["自流井区","贡井区","大安区","沿滩区","荣县","富顺县"],"攀枝花市":["东区","西区","仁和区","米易县","盐边县"],"泸州市":["江阳区","纳溪区","龙马潭区","泸县","合江县","叙永县","古蔺县"],"德阳市":["旌阳区","罗江区","中江县","广汉市","什邡市","绵竹市"],"绵阳市":["涪城区","游仙区","安州区","三台县","盐亭县","梓潼县","北川县","平武县","江油市"],"广元市":["利州区","昭化区","朝天区","旺苍县","青川县","剑阁县","苍溪县"],"遂宁市":["船山区","安居区","蓬溪县","射洪市","大英县"],"内江市":["市中区","东兴区","威远县","资中县","隆昌市"],"乐山市":["市中区","沙湾区","五通桥区","金口河区","犍为县","井研县","夹江县","沐川县","峨边县","马边县","峨眉山市"],"南充市":["顺庆区","高坪区","嘉陵区","南部县","营山县","蓬安县","仪陇县","西充县","阆中市"],"眉山市":["东坡区","彭山区","仁寿县","洪雅县","丹棱县","青神县"],"宜宾市":["翠屏区","南溪区","叙州区","江安县","长宁县","高县","筠连县","珙县","兴文县","屏山县"],"广安市":["广安区","前锋区","岳池县","武胜县","邻水县","华蓥市"],"达州市":["通川区","达川区","宣汉县","开江县","大竹县","渠县","万源市"],"雅安市":["雨城区","名山区","荥经县","汉源县","石棉县","天全县","芦山县","宝兴县"],"巴中市":["巴州区","恩阳区","通江县","南江县","平昌县"],"资阳市":["雁江区","安岳县","乐至县"],"阿坝州":["马尔康市","汶川县","理县","茂县","松潘县","九寨沟县","金川县","小金县","黑水县","壤塘县","若尔盖县","红原县"],"甘孜州":["康定市","泸定县","丹巴县","九龙县","雅江县","道孚县","炉霍县","甘孜县","新龙县","德格县","白玉县","石渠县","色达县","理塘县","巴塘县","乡城县","稻城县","得荣县"],"凉山州":["西昌市","木里县","盐源县","德昌县","会理县","会东县","宁南县","普格县","布拖县","金阳县","昭觉县","喜德县","冕宁县","越西县","甘洛县","美姑县","雷波县"]},"贵州省":{"贵阳市":["南明区","云岩区","花溪区","乌当区","白云区","观山湖区","开阳县","息烽县","修文县","清镇市"],"六盘水市":["钟山区","六枝特区","水城县","盘州市"],"遵义市":["红花岗区","汇川区","播州区","桐梓县","绥阳县","正安县","道真县","务川县","凤冈县","湄潭县","余庆县","习水县","赤水市","仁怀市"],"安顺市":["西秀区","平坝区","普定县","镇宁县","关岭县","紫云县"],"毕节市":["七星关区","大方县","黔西县","金沙县","织金县","纳雍县","威宁县","赫章县"],"铜仁市":["碧江区","万山区","江口县","玉屏县","石阡县","思南县","印江县","德江县","沿河县","松桃县"],"黔西南州":["兴义市","兴仁市","普安县","晴隆县","贞丰县","望谟县","册亨县","安龙县"],"黔东南州":["凯里市","黄平县","施秉县","三穗县","镇远县","岑巩县","天柱县","锦屏县","剑河县","台江县","黎平县","榕江县","从江县","雷山县","麻江县","丹寨县"],"黔南州":["都匀市","福泉市","荔波县","贵定县","瓮安县","独山县","平塘县","罗甸县","长顺县","龙里县","惠水县","三都县"]},"云南省":{"昆明市":["五华区","盘龙区","官渡区","西山区","东川区","呈贡区","晋宁区","富民县","宜良县","嵩明县","石林县","禄劝县","寻甸县","安宁市"],"曲靖市":["麒麟区","沾益区","马龙区","陆良县","师宗县","罗平县","富源县","会泽县","宣威市"],"玉溪市":["红塔区","江川区","澄江市","通海县","华宁县","易门县","峨山县","新平县","元江县"],"保山市":["隆阳区","施甸县","腾冲市","龙陵县","昌宁县"],"昭通市":["昭阳区","鲁甸县","巧家县","盐津县","大关县","永善县","绥江县","镇雄县","彝良县","威信县","水富市"],"丽江市":["古城区","玉龙县","永胜县","华坪县","宁蒗县"],"普洱市":["思茅区","宁洱县","墨江县","景谷县","景东县","镇沅县","江城县","孟连县","澜沧县","西盟县"],"临沧市":["临翔区","凤庆县","云县","永德县","镇康县","双江县","耿马县","沧源县"],"楚雄州":["楚雄市","双柏县","牟定县","南华县","姚安县","大姚县","永仁县","元谋县","武定县","禄丰市"],"红河州":["蒙自市","个旧市","开远市","弥勒市","建水县","石屏县","泸西县","元阳县","红河县","金平县","绿春县","河口县","屏边县"],"文山州":["文山市","砚山县","丘北县","广南县","马关县","富宁县","西畴县","麻栗坡县"],"西双版纳州":["景洪市","勐海县","勐腊县"],"大理州":["大理市","漾濞县","祥云县","宾川县","弥渡县","南涧县","巍山县","永平县","云龙县","洱源县","剑川县","鹤庆县"],"德宏州":["芒市","瑞丽市","梁河县","盈江县","陇川县"],"怒江州":["泸水市","福贡县","贡山县","兰坪县"],"迪庆州":["香格里拉市","德钦县","维西县"]},"西藏自治区":{"拉萨市":["城关区","堆龙德庆区","达孜区","林周县","当雄县","尼木县","曲水县","墨竹工卡县"],"日喀则市":["桑珠孜区","南木林县","江孜县","定日县","萨迦县","拉孜县","昂仁县","谢通门县","白朗县","仁布县","康马县","定结县","仲巴县","亚东县","吉隆县","聂拉木县","萨嘎县","岗巴县"],"昌都市":["卡若区","江达县","贡觉县","类乌齐县","丁青县","察雅县","八宿县","左贡县","芒康县","洛隆县","边坝县"],"林芝市":["巴宜区","工布江达县","米林县","墨脱县","波密县","察隅县","朗县"],"山南市":["乃东区","扎囊县","贡嘎县","桑日县","琼结县","曲松县","措美县","洛扎县","加查县","隆子县","错那县","浪卡子县"],"那曲市":["色尼区","嘉黎县","比如县","聂荣县","安多县","申扎县","索县","班戈县","巴青县","尼玛县","双湖县"],"阿里地区":["噶尔县","普兰县","札达县","日土县","革吉县","改则县","措勤县"]},"陕西省":{"西安市":["新城区","碑林区","莲湖区","灞桥区","未央区","雁塔区","阎良区","临潼区","长安区","高陵区","鄠邑区","蓝田县","周至县"],"铜川市":["王益区","印台区","耀州区","宜君县"],"宝鸡市":["渭滨区","金台区","陈仓区","凤翔区","岐山县","扶风县","眉县","陇县","千阳县","麟游县","凤县","太白县"],"咸阳市":["秦都区","杨凌区","渭城区","三原县","泾阳县","乾县","礼泉县","彬州市","兴平市","武功县"],"渭南市":["临渭区","华州区","潼关县","大荔县","合阳县","澄城县","白水县","蒲城县","富平县","韩城市","华阴市"],"延安市":["宝塔区","安塞区","延长县","延川县","子长市","志丹县","吴起县","甘泉县","富县","洛川县","宜川县","黄龙县","黄陵县"],"汉中市":["汉台区","南郑区","城固县","洋县","西乡县","勉县","宁强县","略阳县","镇巴县","留坝县","佛坪县"],"榆林市":["榆阳区","横山区","神木市","府谷县","靖边县","定边县","绥德县","米脂县","佳县","吴堡县","清涧县","子洲县"],"安康市":["汉滨区","汉阴县","石泉县","宁陕县","紫阳县","岚皋县","平利县","镇坪县","旬阳市","白河县"],"商洛市":["商州区","洛南县","丹凤县","商南县","山阳县","镇安县","柞水县"]},"甘肃省":{"兰州市":["城关区","七里河区","西固区","安宁区","红古区","永登县","皋兰县","榆中县"],"嘉峪关市":["嘉峪关市"],"金昌市":["金川区","永昌县"],"白银市":["白银区","平川区","靖远县","会宁县","景泰县"],"天水市":["秦州区","麦积区","清水县","秦安县","甘谷县","武山县","张家川县"],"武威市":["凉州区","民勤县","古浪县","天祝县"],"张掖市":["甘州区","肃南县","民乐县","临泽县","高台县","山丹县"],"平凉市":["崆峒区","泾川县","灵台县","崇信县","华亭市","庄浪县","静宁县"],"酒泉市":["肃州区","瓜州县","敦煌市","金塔县","玉门市","阿克塞县","肃北县"],"庆阳市":["西峰区","庆城县","环县","华池县","合水县","正宁县","宁县","镇原县"],"定西市":["安定区","通渭县","陇西县","渭源县","临洮县","漳县","岷县"],"陇南市":["武都区","成县","文县","宕昌县","康县","西和县","礼县","徽县","两当县"],"临夏州":["临夏市","临夏县","康乐县","永靖县","广河县","和政县","东乡县","积石山县"],"甘南州":["合作市","临潭县","卓尼县","舟曲县","迭部县","玛曲县","碌曲县","夏河县"]},"青海省":{"西宁市":["城东区","城中区","城西区","城北区","湟中区","大通县","湟源县"],"海东市":["乐都区","平安区","民和县","互助县","化隆县","循化县"],"海北州":["海晏县","祁连县","刚察县","门源县"],"黄南州":["同仁市","尖扎县","泽库县","河南县"],"海南州":["共和县","同德县","贵德县","海兴县","贵南县"],"果洛州":["玛沁县","班玛县","甘德县","达日县","久治县","玛多县"],"玉树州":["玉树市","杂多县","称多县","治多县","囊谦县","曲麻莱县"],"海西州":["德令哈市","格尔木市","乌兰县","都兰县","天峻县","茫崖市"]},"宁夏回族自治区":{"银川市":["兴庆区","西夏区","金凤区","永宁县","贺兰县","灵武市"],"石嘴山市":["大武口区","惠农区","平罗县"],"吴忠市":["利通区","红寺堡区","盐池县","同心县","青铜峡市"],"固原市":["原州区","西吉县","隆德县","泾源县","彭阳县"],"中卫市":["沙坡头区","中宁县","海原县"]},"新疆维吾尔自治区":{"乌鲁木齐市":["天山区","沙依巴克区","新市区","水磨沟区","头屯河区","达坂城区","米东区","乌鲁木齐县"],"克拉玛依市":["独山子区","克拉玛依区","白碱滩区","乌尔禾区"],"吐鲁番市":["高昌区","鄯善县","托克逊县"],"哈密市":["伊州区","巴里坤县","伊吾县"],"昌吉州":["昌吉市","阜康市","呼图壁县","玛纳斯县","奇台县","吉木萨尔县","木垒县"],"博尔塔拉州":["博乐市","阿拉山口市","精河县","温泉县"],"巴音郭楞州":["库尔勒市","轮台县","尉犁县","若羌县","且末县","焉耆县","和静县","和硕县","博湖县"],"阿克苏地区":["阿克苏市","温宿县","库车市","沙雅县","新和县","拜城县","乌什县","阿瓦提县","柯坪县"],"克孜勒苏州":["阿图什市","阿克陶县","乌恰县","阿合奇县"],"喀什地区":["喀什市","疏附县","疏勒县","英吉沙县","泽普县","莎车县","叶城县","麦盖提县","岳普湖县","伽师县","巴楚县","塔什库尔干县"],"和田地区":["和田市","和田县","墨玉县","皮山县","洛浦县","策勒县","于田县","民丰县"],"伊犁州":["伊宁市","奎屯市","霍尔果斯市","伊宁县","察布查尔县","霍城县","巩留县","新源县","昭苏县","特克斯县","尼勒克县"],"塔城地区":["塔城市","乌苏市","沙湾县","额敏县","托里县","裕民县","和布克赛尔县"],"阿勒泰地区":["阿勒泰市","布尔津县","富蕴县","福海县","哈巴河县","青河县","吉木乃县"],"石河子市":["石河子市"],"阿拉尔市":["阿拉尔市"],"图木舒克市":["图木舒克市"],"五家渠市":["五家渠市"],"北屯市":["北屯市"],"铁门关市":["铁门关市"],"双河市":["双河市"],"可克达拉市":["可克达拉市"],"昆玉市":["昆玉市"],"胡杨河市":["胡杨河市"]},"香港特别行政区":{"香港特别行政区":["中西区","湾仔区","东区","南区","油尖旺区","深水埗区","九龙城区","黄大仙区","观塘区","葵青区","荃湾区","屯门区","元朗区","北区","大埔区","沙田区","西贡区","离岛区"]},"澳门特别行政区":{"澳门特别行政区":["花地玛堂区","圣安多尼堂区","大堂区","望德堂区","风顺堂区","嘉模堂区","圣方济各堂区"]},"台湾省":{"台北市":["中正区","大同区","中山区","松山区","大安区","南港区","士林区","北投区","内湖区","文山区"],"新北市":["板桥区","三重区","中和区","永和区","新庄区","新店区","五股区","泰山区","林口区","芦洲区","土城区","三峡区","莺歌区","三重区"],"桃园市":["桃园区","中坜区","平镇区","八德区","杨梅区","芦竹区","大溪区","龟山区","龙潭区","观音区","新屋区","复兴区"],"台中市":["中区","东区","南区","北区","西屯区","南屯区","北屯区","丰原区","大里区","太平区"],"台南市":["中西区","东区","南区","北区","安平区","安南区","永康区","仁德区","归仁区","新营区"],"高雄市":["高雄市","新兴区","前金区","苓雅区","盐埕区","鼓山区","旗津区","前镇区","小港区","左营区","楠梓区","三民区","凤山区","冈山区"]}};
var PROFILE_FIELDS=[
  {k:'nickname',label:'pf_nickname',ph:'pf_nickname_ph'},
  {k:'bio',label:'pf_bio',ph:'pf_bio_ph'},
  {k:'name',label:'profile_name',ph:'profile_name_ph'},
  {k:'email',label:'profile_email',ph:'profile_email_ph'},
  {k:'backupEmail',label:'profile_backupEmail',ph:'profile_backupEmail_ph'},
  {k:'phone',label:'profile_phone',ph:'profile_phone_ph'},
  {k:'username',label:'profile_username',ph:'profile_username_ph'},
  {k:'github',label:'profile_github',ph:'profile_github_ph'},
  {k:'inviteCode',label:'profile_inviteCode',ph:'profile_inviteCode_ph'}
];

var EMOJI_GROUPS=[
  {name:'常用',nameKey:'emoji_cat_common',items:['😀','😃','😄','😁','😅','😂','🤣','😊','😍','🥰','😘','😗','😎','🤩','🤔','😴','😭','😡','😠','😱','😨','🥺','😅','😉','😌','😇','🤗','🤝','👍','👎','👏','🙏','💪','🔥','✨','🎉','🎊','💯','❤️','🧡','💛','💚','💙','💜','🤍','🖤','⭐','🌟','💡','📚','🎯','🚀','☕','🍵','🌸','🌻','🐱','🐶','🐼','🦊','🐸','🐧','🍎','🍔','🍕','🍰','🍫','🍇','🍉','🍑','🍓','🥑','🍗','🍟','🍜','🍣','🍦','🍭','🎈','🎁','🎮','🎸','⚽','🏀','🎸','🎨','📷','💻','📱','🔧','🏠','🚗','✈️','🌈','☀️','🌙','⛅','🌧️','❄️','🌸','🍀','🌷','🌹','🌺','🌼']},
  {name:'符号',nameKey:'emoji_cat_symbols',items:['✨','⭐','🌟','💫','🔥','💧','🌊','⚡','☀️','🌙','🌈','❄️','🌸','🍀','🌷','🌹','🌺','🌼','🍁','🍂','🍃','✨','✅','❌','✔️','➕','➖','➗','✖️','💯','🔴','🟠','🟡','🟢','🔵','🟣','⚫','⚪','🟤','🔺','🔻','🔸','🔹','🔶','🔷','🔳','🔲','▪️','▫️','⬛','⬜','🟥','🟧','🟨','🟩','🟦','🟪']}
];

function getProfile(){return load(K_PROFILE,{});}
var AVATAR_MAX_MB=2;
function saveProfile(p){save(K_PROFILE,p);updateLoginUI();}
function handleAvatarUpload(input){
  var f=input&&input.files&&input.files[0];
  if(!f)return;
  if(!/^image\//.test(f.type)){toast(t('avatar_err_type'));input.value='';return;}
  if(f.size>AVATAR_MAX_MB*1024*1024){toast(t('avatar_err_size').replace('{n}',AVATAR_MAX_MB));input.value='';return;}
  var reader=new FileReader();
  reader.onload=function(ev){
    var img=new Image();
    img.onload=function(){
      var max=256,w=img.width,h=img.height;
      if(w>h){if(w>max){h=Math.round(h*max/w);w=max;}}
      else{if(h>max){w=Math.round(w*max/h);h=max;}}
      var cv=document.createElement('canvas');cv.width=w;cv.height=h;
      cv.getContext('2d').drawImage(img,0,0,w,h);
      var data=cv.toDataURL('image/jpeg',0.82);
      var p=getProfile();p.avatar=data;saveProfile(p);
      try{renderAccountCard();}catch(e){}
      toast(t('avatar_ok'));
    };
    img.onerror=function(){toast(t('avatar_err_type'));};
    img.src=ev.target.result;
  };
  reader.readAsDataURL(f);
  input.value='';
}
function closeEmojiPicker(){
  var panel=document.getElementById('emoji-panel');
  if(panel){panel.parentNode&&panel.parentNode.removeChild(panel);}
  var eb=document.querySelector('.emoji-btn.active'); if(eb)eb.classList.remove('active');
}
function openEmojiPicker(btn,group){
  closeEmojiPicker();
  btn.classList.add('active');
  var panel=document.createElement('div');
  panel.className='emoji-panel';
  panel.id='emoji-panel';
  var gi=0;
  EMOJI_GROUPS.forEach(function(g,i){if(g.name===group)gi=i;});
  var html='<div class="emoji-panel-head"><div class="emoji-panel-title">'+esc(t('emoji_title'))+'</div>'+
    '<button type="button" class="emoji-close" data-act="close-emoji" aria-label="'+esc(t('emoji_close'))+'">✕</button></div>'+
    '<div class="emoji-tabs">';
  EMOJI_GROUPS.forEach(function(g,i){
    html+='<button type="button" class="emoji-tab'+(i===gi?' active':'')+'" data-emoji-tab="'+i+'">'+esc(t(g.nameKey||('emoji_cat_'+g.name)))+'</button>';
  });
  html+='</div><div class="emoji-grid">';
  EMOJI_GROUPS[gi].items.forEach(function(e){html+='<button type="button" data-emoji="'+e+'" aria-label="'+esc(e)+'">'+e+'</button>';});
  html+='</div><div class="emoji-hint">'+esc(t('emoji_hint'))+'</div>';
  panel.innerHTML=html;
  document.body.appendChild(panel);
  var r=btn.getBoundingClientRect();
  var pw=panel.offsetWidth,ph=panel.offsetHeight;
  var left=Math.min(Math.max(8,r.left),Math.max(8,window.innerWidth-pw-8));
  var top=r.bottom+6;
  if(top+ph>window.innerHeight-8)top=Math.max(8,r.top-ph-6);
  panel.style.left=left+'px';panel.style.top=top+'px';
  panel.addEventListener('click',function(e){
    var tb=e.target.closest('[data-emoji-tab]');
    if(tb){
      var idx=Number(tb.dataset.emojiTab);
      var cur=panel.querySelector('.emoji-grid');
      var html2='';
      EMOJI_GROUPS[idx].items.forEach(function(em){html2+='<button type="button" data-emoji="'+em+'" aria-label="'+esc(em)+'">'+em+'</button>';});
      cur.innerHTML=html2;
      Array.prototype.forEach.call(panel.querySelectorAll('.emoji-tab'),function(x){x.classList.toggle('active',x===tb);});
      return;
    }
    var cl=e.target.closest('[data-act="close-emoji"]');
    if(cl){closeEmojiPicker();return;}
    var b=e.target.closest('[data-emoji]');
    if(!b)return;
    insertEmoji(b.dataset.emoji);
  });
  // 点击面板外或按钮自身时关闭（打开那次点击目标在按钮内，会被跳过）
  document.addEventListener('click',function outer(e){
    if(panel.contains(e.target)||btn.contains(e.target))return;
    closeEmojiPicker();
    document.removeEventListener('click',outer);
  });
}
function insertEmoji(em){
  var input=document.getElementById('pf-nickname');
  if(!input)return;
  var start=input.selectionStart!=null?input.selectionStart:input.value.length;
  var end=input.selectionEnd!=null?input.selectionEnd:input.value.length;
  var val=input.value;
  var nv=val.slice(0,start)+em+val.slice(end);
  // 按码点计数，避免 emoji 被 maxlength 误截
  if(Array.from(nv).length>32){
    toast(t('pf_nickname_max'));
    return;
  }
  input.value=nv;
  var pos=start+Array.from(em).length;
  try{input.setSelectionRange(pos,pos);}catch(e){}
  closeEmojiPicker();
  updateNickCounter();
  input.focus();
}
function updateNickCounter(){
  var input=document.getElementById('pf-nickname');
  if(!input)return;
  var cnt=Array.from(input.value).length;
  var el=document.getElementById('pf-nickname-count');
  if(el)el.textContent=cnt+'/32';
  var wrap=document.getElementById('pf-nickname-counter');
  if(wrap)wrap.classList.toggle('warn',cnt>=28);
}
function isFancyNo(n){
  var s=String(n);
  if(s.length<6)return true; // 1-5位短号全部进靓号池
  var i,allSame=true,asc=true,desc=true,abab=true,aabb=true;
  for(i=1;i<s.length;i++){
    if(s.charAt(i)!==s.charAt(0))allSame=false;
    if(+s.charAt(i)!==+s.charAt(i-1)+1)asc=false;
    if(+s.charAt(i)!==+s.charAt(i-1)-1)desc=false;
  }
  if(s.length===6){if(s.substr(0,2)!==s.substr(2,2)||s.substr(2,2)!==s.substr(4,2))abab=false;}else abab=false;
  if(s.length===6){aabb=(s.charAt(0)===s.charAt(1)&&s.charAt(2)===s.charAt(3)&&s.charAt(4)===s.charAt(5));}else aabb=false;
  return allSame||asc||desc||abab||aabb;
}
function accountId(){
  if(!currentUser)return '';
  return currentUser.id||currentUser.uid||currentUser.user_id||currentUser.sub||currentUser.email||currentUser.phone||'';
}
function accountEmail(){return currentUser&&(currentUser.email||currentUser.user_metadata&&currentUser.user_metadata.email)||'';}
function accountProvider(){
  if(!currentUser)return '';
  if(currentUser.platform==='本地账号')return 'local';
  if(currentUser.app_metadata&&currentUser.app_metadata.provider)return currentUser.app_metadata.provider;
  if(currentUser.provider)return currentUser.provider;
  if(accountEmail())return 'email';
  if(currentUser.phone)return 'phone';
  return 'wechat';
}
function renderAccountCard(){
  var box=document.getElementById('account-card');
  if(!box)return;
  var p=getProfile();
  var nick=p.nickname||p.name||'';
  var initial=Array.from(nick||accountEmail()||accountId()||'?')[0]||'?';
  var av=p.avatar?'<img src="'+esc(avatarSrc(p.avatar))+'" alt="">':esc(initial);
  var avatarClick='data-act="pick-avatar" data-edit="'+esc(t('avatar_edit'))+'" aria-label="'+esc(t('avatar_edit'))+'"';
  var avatarHtml='<div class="acct-av'+(loggedIn?'':' acct-av-guest')+'" '+avatarClick+'>'+av+'</div>';
  if(!loggedIn){
    box.innerHTML='<div class="acct-eyebrow">'+esc(t('nav_center'))+'</div>'+
      '<div class="acct-head">'+avatarHtml+'<div class="acct-info"><h3>'+esc(t('acct_guest_title'))+'</h3>'+
      '<div class="acct-guest">'+esc(t('acct_guest_sub'))+'</div></div></div>'+
      '<div class="acct-actions"><button class="btn primary" data-act="login">'+esc(t('acct_btn_login'))+'</button>'+
      '<button class="btn" data-act="show-fancy">'+esc(t('fancy_pool_title'))+'</button></div>'+fancyPoolHtml();
    return;
  }
  var prov=accountProvider();
  var provName=prov==='wechat'?t('tab_wechat'):(prov==='phone'?t('tab_phone'):(prov==='email'?t('tab_email'):(prov==='local'?t('tab_pwd'):prov)));
  var myNo=p.idNo||'';
  box.innerHTML='<div class="acct-eyebrow">'+esc(t('acct_signed_in'))+'</div>'+
    '<div class="acct-head">'+avatarHtml+'<div class="acct-info"><h3>'+esc(nick||t('acct_unnamed'))+'</h3>'+
    '<div class="aid">'+esc(accountEmail()||currentUser.phone||accountId())+'</div>'+
    '<div class="acct-meta"><span class="acct-chip on">'+esc(t('acct_signed_in'))+'</span>'+
    '<span class="acct-chip">'+esc(t('acct_provider'))+' '+esc(provName)+'</span>'+
    '<span class="acct-chip">'+esc(t('acct_uid'))+' <span class="id-badge">'+esc(myNo||t('id_allocating'))+'</span></span>'+
    '<span class="acct-chip'+(cloudReady?' on':'')+'">'+esc(t(cloudReady?'acct_cloud_on':'acct_cloud_off'))+'</span></div></div></div>'+
    '<div class="acct-actions"><button class="btn" data-act="show-fancy">'+esc(t('fancy_pool_title'))+'</button>'+
    '<button class="btn" data-act="logout">'+esc(t('btn_logout'))+'</button></div>'+fancyPoolHtml();
}
function fancyPoolHtml(){
  var f=getFancy();
  return '<div class="fancy-pool"><div class="fancy-pool-title">'+esc(t('fancy_pool_title'))+'</div>'+
    '<div class="fancy-pool-desc">'+esc(f.intro||t('fancy_pool_desc'))+'</div>'+
    '<div class="fancy-chips">'+f.numbers.map(function(n){return '<span class="fancy-chip'+(n.length<6?' short':'')+'">'+esc(n)+'</span>';}).join('')+'</div></div>';
}
function allocateId(){
  if(!loggedIn||!cloudReady||!cloud||!cloud.database)return;
  var uid=accountId();
  if(!uid)return;
  var pf=getProfile();
  if(pf.idNo)return; // 已分配，幂等
  var nick=pf.nickname||pf.name||null;
  var mail=accountEmail()||null;
  cloud.database.rpc('allocate_user_id',{p_uid:uid,p_nickname:nick,p_email:mail}).then(function(res){
    if(res.error||res.data==null)return;
    var p=getProfile();p.idNo=String(res.data);saveProfile(p);
    try{renderAccountCard();}catch(e){}
  });
}
function getRecords(){return load(K_RECORDS,{});}
function getCustom(){return load(K_CUSTOM,[]);}
function getCustomRes(){return load(K_CUSTOM_RES,[]);}
function getCustomSkills(){return load(K_CUSTOM_SK,[]);}
function getCustomTutorials(){return load(K_CUSTOM_TU,[]);}
function getCustomProjects(){return load(K_PROJECTS,[]);}
function getCustomAirdrops(){return load(K_CUSTOM_AD,[]);}
/* 靓号池配置：管理员可在管理系统中自定义号码、说明与备注 */
var DEFAULT_FANCY_NUMBERS=['100000','111111','123456','121212','654321','100001','666666','888888','123123'];
function getFancy(){
  var v=load(K_FANCY,null);
  if(!v||typeof v!=='object')v={};
  if(!Array.isArray(v.numbers)||!v.numbers.length)v.numbers=DEFAULT_FANCY_NUMBERS.slice();
  return {numbers:v.numbers,intro:v.intro||'',note:v.note||''};
}
function saveFancy(v){save(K_FANCY,v);}
function allAirdrops(){return (DATA.airdrops||[]).concat(getCustomAirdrops());}
function allSkills(){return (DATA.skills||[]).concat(getCustomSkills());}
function allTutorials(){return (DATA.tutorials||[]).concat(getCustomTutorials());}
function allProjects(){return (DATA.projects||[]).concat(getCustomProjects());}
function allOffers(){return DATA.offers.concat(DATA.resources||[]).concat(getCustom()).concat(getCustomRes());}
function findOffer(id){return allOffers().filter(function(o){return o.id===id;})[0];}
function isExpired(o){
  if(o.statusTag==='expired')return true;
  var n=daysLeft(o.deadline);
  return n!==null&&n<0;
}
function effectiveStatus(o){
  if(isExpired(o))return 'expired';
  return o.statusTag||'active';
}
/* ===== 过期自动失效：每分钟轮检全部活动，过期状态一旦变化立即自动重绘标注，
   无需用户切视图/筛选等手动操作。仅当签名确实变化时才重绘，不打扰用户输入。 ===== */
var expirySigCache='',expiryTimer=null;
function offerExpirySig(){
  var items=DATA.offers.concat(getCustom()).concat(DATA.resources||[]).concat(getCustomRes());
  var out=[];
  for(var i=0;i<items.length;i++){var o=items[i];out.push(o.id+':'+(isExpired(o)?'1':'0'));}
  return out.join('|');
}
function startExpiryWatch(){
  if(expiryTimer)return;
  try{expirySigCache=offerExpirySig();}catch(e){expirySigCache='';}
  expiryTimer=setInterval(function(){
    try{
      var s=offerExpirySig();
      if(s!==expirySigCache){expirySigCache=s;render();}
    }catch(e){}
  },60000);
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* 对外备注：剥离采集时的工作流前缀（日期+复核/收录/官网实测…：），
   并剔除仅供内部协同的句子，保留面向用户的实质说明。数据层每晚会被自动更新覆盖，
   因此在这里统一过滤，确保前台永不外泄内部笔记。 */
function publicNotes(n){
  var s=String(n==null?'':n).trim();
  if(!s)return '';
  /* 前缀两种写法：①"2026-11-25 复核：..." ②"官方定价页 2026-11-25 复核；..." 或"…官网实测可访问；..." */
  s=s.replace(/^\s*(?:[^，。；;]{0,14}?[ \u200b])?\d{4}-\d{2}-\d{2}\s*(?:官网[^：:；;]{0,10})?(?:复核|收录|确认|实测|导航)(?:官方文档|官网|活动页)?\s*(?:[：:]|可访问\s*[；;])?\s*/,'');
  var parts=s.match(/[^。；;]+[。；;]?/g)||[];
  return parts.filter(function(part){
    return !/应标记|见新条目|待办|TODO|待确认|内部评测/.test(part);
  }).join('').trim();
}

/* ===== 统一图文卡片 · 代码生成封面（零外部依赖、永不死图） ===== */
var MC_ICONS={
  offer:['🎁','⚡','💎','🪙','🔥','🚀','✨','🎯','🧧','💠'],
  resource:['🧰','🔧','🌐','🛠️','📦','🧩','⚙️','🗂️','💡','🔑'],
  github:['⭐','💻','🐙','📈','🧪','🤖','📊','⚡','🔥','🛰️'],
  skill:['🛠️','🧠','🤖','🧩','⚙️','🔧','💻','📦','🎛️','🪄'],
  tutorial:['📚','🎓','🧭','📖','🎬','🧪','💻','📐','🔬','✨'],
  money:['💰','📈','🚀','💼','🧭','🎯','💡','🪙','📊','🔥'],
  news:['📰','🗞️','🔔','🌐','⚡','📢','🔥','💡','🤖','📡'],
  project:['🚀','🏗️','✨','🎨','🧪','🌟','💡','🛰️','🎯','🔥'],
  airdrop:['🪂','🪙','🎁','🚀','💎','💫','🎯','⛽','✨','📡']
};
var MC_GRADS=[
  'linear-gradient(135deg,#3a2e12,#6b5220)',
  'linear-gradient(135deg,#1f2d3a,#2c4a5e)',
  'linear-gradient(135deg,#2e1f38,#4a2f5e)',
  'linear-gradient(135deg,#1e3328,#2d5a42)',
  'linear-gradient(135deg,#3a2218,#6b3a22)',
  'linear-gradient(135deg,#1f2a3a,#3a4a6b)',
  'linear-gradient(135deg,#382a1f,#5e4630)',
  'linear-gradient(135deg,#2a1f38,#46305e)'
];
function mcHash(s){var h=0;s=String(s||'');for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))|0;}return Math.abs(h);}
function isVideoFormat(f){return /视频|Video|YouTube|影片|動画|영상/i.test(String(f||''));}
/* 分享码保护已关闭，静态资源直接按相对路径访问 */
function assetUrl(path){return path;}
/* 内置头像为本地静态资源；自定义头像为 data URL 原样返回 */
function avatarSrc(v){
  if(!v)return '';
  return /^assets\/avatars\//.test(v)?assetUrl(v):v;
}
/* 从任意 URL 提取 GitHub owner/repo，返回本地真实图文件名 */
function ghImageName(url){
  var m=String(url||'').match(/github\.com\/([^\/]+)\/([^\/#?]+)/);
  if(!m)return '';
  return 'gh__'+m[1]+'__'+m[2].replace(/\.git$/,'')+'.webp';
}
/* 服务类按类型映射到 AI 主题图 */
function themeImageFor(kind,item){
  var type=String((item&&(item.type||item.category||item.group))||'');
  var title=String((item&&item.title)||'');
  if(kind==='offer'||kind==='resource'){
    var pool=['th__ai-model.webp','th__ai-tool.webp','th__ai-cloud.webp','th__ai-project.webp','th__ai-video.webp'];
    if(/服务器|主机|存储|数据库|CDN|VPS|云主机/i.test(type+title))return 'th__ai-cloud.webp';
    if(/域名|DNS|解析/i.test(type+title))return 'th__ai-domain.webp';
    /* Token/API 类按标题哈希轮换，避免整屏同一张图 */
    return pool[mcHash(title)%pool.length];
  }
  if(kind==='money')return 'th__ai-money.webp';
  if(kind==='project')return 'th__ai-project.webp';
  if(kind==='airdrop')return 'th__ai-money.webp';
  if(kind==='tutorial')return 'th__ai-video.webp';
  if(kind==='skill')return 'th__ai-tool.webp';
  return 'th__ai-tool.webp';
}
function mediaCover(kind,seed,opt){
  opt=opt||{};
  var h=mcHash(seed||kind);
  var arr=MC_ICONS[kind]||MC_ICONS.offer;
  var ico=opt.icon||arr[h%arr.length];
  var grad=opt.grad||MC_GRADS[h%MC_GRADS.length];
  var video=!!opt.video;
  var large=!!opt.large;
  var photo=opt.photo||'';  /* 真实图文件名（assets/real/ 下） */
  var cls='mc-cover'+(video?' video':'')+(large?' large':'')+(photo?' has-photo':'');
  var s='<div class="'+cls+'" style="background:'+grad+'">';
  if(photo)s+='<img class="mc-photo" src="'+esc(assetUrl('assets/real/'+photo))+'" alt="" loading="lazy" decoding="async" onerror="this.style.display=\'none\'">';
  else s+='<div class="mc-mesh"></div><span class="mc-ico">'+ico+'</span>';
  if(opt.badge)s+='<span class="mc-badge">'+esc(opt.badge)+'</span>';
  if(opt.corner)s+='<span class="mc-corner">'+esc(opt.corner)+'</span>';
  if(video)s+='<span class="mc-play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>';
  if(opt.duration)s+='<span class="mc-dur">'+esc(opt.duration)+'</span>';
  return s+'</div>';
}
function fmtNum(n){
  n=Number(n)||0;
  if(n>=10000)return (n/10000).toFixed(1).replace(/\.0$/,'')+t('unit_wan');
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
}
function toast(msg){var t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('show');},2400);}
function copyText(s){
  if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(s).then(function(){toast(t('toast_copied'));},function(){fallbackCopy(s);});}
  else fallbackCopy(s);
}
function fallbackCopy(s){var ta=document.createElement('textarea');ta.value=s;ta.style.position='fixed';ta.style.opacity=0;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast(t('toast_copied'));}catch(e){toast(t('toast_copy_fail'));}document.body.removeChild(ta);}

/* ---------- 小豆码池 ---------- */
var XD_DATA_URL='https://good1uck.github.io/xiaodou-codes/codes.json';
var XD_SNAPSHOT_URL='xiaodou-codes.json';
/* 分享码保护已关闭，快照按相对路径直接读取 */
function xdSnapshotUrl(){return XD_SNAPSHOT_URL+'?t='+Date.now();}
/* 分享弹窗指向正式域名，二维码本地直读 */
var SHARE_URL='https://shenji134.cc.cd/';
function shareQrUrl(){return 'assets/qr-share.png';}
var XD_REFRESH_SEC=5;
var XD_SOURCE='https://xiaodou-code-pool-e54blnpc9ma.qoder.website/';
var xdState={items:[],lastUpdated:'',countdown:XD_REFRESH_SEC,loading:false,tried:load('tw_xd_tried',[]),timer:null,inited:false,snapshotLoaded:false,snapshotTried:false};
function xdIsTried(code){return xdState.tried.indexOf(String(code))>=0;}
function xdToggleTried(code){
  code=String(code);var i=xdState.tried.indexOf(code);
  if(i>=0){xdState.tried.splice(i,1);toast(t('xd_untried'));}else{xdState.tried.push(code);toast(t('xd_tried'));}
  save('tw_xd_tried',xdState.tried);
  renderXiaodou();
}
function xdStatusInfo(s){
  if(s==='maybe_available')return {cls:'avail',key:'xd_status_avail'};
  if(s==='confirmed_used')return {cls:'confirmed',key:'xd_status_confirmed'};
  return {cls:'used',key:'xd_status_used'};
}
function xdAgo(utc){
  if(!utc)return '';
  var ts=Date.parse(utc);if(isNaN(ts))return '';
  var diff=Math.max(0,Date.now()-ts),m=Math.floor(diff/60000);
  if(m<60)return m+t('xd_min_ago');
  var h=Math.floor(m/60);if(h<24)return h+t('xd_hour_ago');
  return Math.floor(h/24)+t('xd_day_ago');
}
function xdApplyData(d,manual){
  if(!Array.isArray(d.codes)||!d.codes.length)return false;
  xdState.items=d.codes;
  xdState.lastUpdated=d.lastUpdated||'';
  xdState.countdown=XD_REFRESH_SEC;
  renderXiaodou();
  if(manual)toast(t('xd_refreshed'));
  return true;
}
function xdLoadSnapshot(cb){
  /* 本地快照：首次快速渲染，file:// 下 fetch 受限时静默跳过 */
  fetch(xdSnapshotUrl(),{cache:'no-store'})
    .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
    .then(function(d){
      if(!xdState.snapshotLoaded&&xdApplyData(d,false))xdState.snapshotLoaded=true;
    })
    .catch(function(){})
    .then(function(){if(cb)cb();});
}
function xdFetch(manual){
  if(xdState.loading)return;
  xdState.loading=true;
  var cd=document.getElementById('xd-countdown');
  if(cd)cd.textContent='…';
  if(!xdState.snapshotTried){
    xdState.snapshotTried=true;
    xdLoadSnapshot(function(){xdFetchRemote(manual);});
  }else{
    xdFetchRemote(manual);
  }
}
function xdFetchRemote(manual){
  fetch(XD_DATA_URL+'?t='+Date.now(),{cache:'no-store'})
    .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
    .then(function(d){
      xdState.loading=false;
      if(!xdApplyData(d,manual)){
        /* 远端返回空数据：保留已有快照，不计为失败 */
        xdState.countdown=XD_REFRESH_SEC;
      }
    })
    .catch(function(e){
      xdState.loading=false;
      xdState.countdown=XD_REFRESH_SEC;
      /* 远端失败时保留快照数据，仅在没有数据时才显示失败提示 */
      if(!xdState.items.length){
        var up=document.getElementById('xd-update');
        if(up)up.textContent=t('xd_fetch_fail')+' ('+(e&&e.message||'')+')';
      }
      var cd=document.getElementById('xd-countdown');
      if(cd)cd.textContent=XD_SEC_LABEL();
    });
}
function XD_SEC_LABEL(){return XD_REFRESH_SEC+'s';}
function xdInit(){
  if(xdState.inited)return;
  xdState.inited=true;
  xdFetch(false);
  xdState.timer=setInterval(function(){
    if(currentView!=='xiaodou')return;
    xdState.countdown--;
    var cd=document.getElementById('xd-countdown');
    if(cd)cd.textContent=Math.max(0,xdState.countdown)+'s';
    if(xdState.countdown<=0)xdFetch(false);
  },1000);
}
function renderXiaodou(){
  var items=xdState.items||[];
  var avail=items.filter(function(c){return c.status==='maybe_available';}).length;
  var used=items.filter(function(c){return c.status==='maybe_used'||c.status==='confirmed_used';}).length;
  var tried=xdState.tried.length;
  var sb=document.getElementById('xd-stats');
  if(sb){
    sb.innerHTML=[
      [items.length,t('xd_stat_total')],
      [avail,t('xd_stat_avail')],
      [used,t('xd_stat_used')],
      [tried,t('xd_stat_tried')]
    ].map(function(x){return '<div class="stat"><div class="stat-num">'+fmtNum(x[0])+'</div><div class="stat-label">'+esc(x[1])+'</div></div>';}).join('');
  }
  var up=document.getElementById('xd-update');
  if(up&&xdState.lastUpdated)up.textContent=t('xd_synced')+' '+esc(xdState.lastUpdated);
  var q=(document.getElementById('xd-search').value||'').trim().toLowerCase();
  var fs=document.getElementById('xd-status').value;
  var sort=document.getElementById('xd-sort').value;
  var list=items.filter(function(c){
    var hay=[c.code,c.author,c.note,c.expires].join(' ').toLowerCase();
    if(q&&hay.indexOf(q)<0)return false;
    if(fs==='maybe_available'&&c.status!=='maybe_available')return false;
    if(fs==='maybe_used'&&c.status==='maybe_available')return false;
    if(fs==='tried'&&!xdIsTried(c.code))return false;
    return true;
  });
  list.sort(function(a,b){
    if(sort==='expiry')return String(b.expires||'').localeCompare(String(a.expires||''));
    if(sort==='replies')return (Number(b.replyCount)||0)-(Number(a.replyCount)||0);
    return String(b.postedAtUtc||'').localeCompare(String(a.postedAtUtc||''));
  });
  var box=document.getElementById('xd-cards');
  if(!box)return;
  if(!list.length){box.innerHTML='<div class="xd-empty">'+esc(t('xd_empty'))+'</div>';return;}
  box.innerHTML=list.map(function(c){
    var si=xdStatusInfo(c.status),tr=xdIsTried(c.code);
    var author=c.author?('@'+esc(c.author)):'';
    var postUrl=/^https?:\/\//.test(c.postUrl||'')?c.postUrl:'';
    return '<article class="xd-card'+(tr?' tried':'')+'">'+
      '<div class="xd-card-top"><span class="xd-code">'+esc(c.code)+'</span><span class="xd-status '+si.cls+'">'+esc(t(si.key))+'</span></div>'+
      '<div class="xd-meta">'+(author?(postUrl?'<a href="'+esc(postUrl)+'" target="_blank" rel="noopener noreferrer" style="color:var(--accent)">'+author+'</a>':author):'—')+
        (c.postedAt?' · '+esc(xdAgo(c.postedAtUtc||c.postedAt)):'')+(c.replyCount!=null?' · '+esc(c.replyCount)+esc(t('xd_replies')):'')+'</div>'+
      (c.expires?'<div class="xd-meta"><span class="xd-exp">'+esc(t('xd_expiry'))+' '+esc(c.expires)+'</span></div>':'')+
      (c.note?'<div class="xd-meta">'+esc(c.note)+'</div>':'')+
      '<div class="xd-card-foot"><button class="btn sm primary" data-act="xd-copy" data-code="'+esc(c.code)+'">'+esc(t('xd_copy'))+'</button>'+
      '<button class="btn sm xd-btn-tried'+(tr?' is-tried':'')+'" data-act="xd-tried" data-code="'+esc(c.code)+'">'+(tr?esc(t('xd_undo_tried')):esc(t('xd_mark_tried')))+'</button></div>'+
      '</article>';
  }).join('');
}

/* ---------- 视图 ---------- */
var currentView='offers';
var TITLES={offers:['title_offers','sub_offers'],xiaodou:['title_xiaodou','sub_xiaodou'],resources:['title_resources','sub_resources'],github:['title_github','sub_github'],skills:['title_skills','sub_skills'],tutorials:['title_tutorials','sub_tutorials'],monetization:['title_monetization','sub_monetization'],news:['title_news','sub_news'],projects:['title_projects','sub_projects'],airdrop:['title_airdrop','sub_airdrop'],profile:['title_profile','sub_profile'],favorites:['ret_title_fav','ret_sub_fav'],records:['title_records','sub_records'],patrol:['title_patrol','sub_patrol'],log:['title_log','sub_log'],admin:['title_admin','sub_admin']};
function setView(v){
  if(GATED_VIEWS.indexOf(v)>=0&&!adminUnlocked()){openAdminGate(function(){setView(v);});return;}
  currentView=v;
  ['offers','xiaodou','resources','github','skills','tutorials','monetization','news','projects','airdrop','profile','favorites','records','patrol','log','admin'].forEach(function(x){document.getElementById('view-'+x).style.display=x===v?'':'none';});
  applyAdminVisibility();
  Array.prototype.forEach.call(document.querySelectorAll('#nav button'),function(b){b.classList.toggle('active',b.dataset.view===v);});
  document.getElementById('view-title').textContent=t(TITLES[v][0]);
  document.getElementById('view-sub').textContent=t(TITLES[v][1]);
  render();
  window.scrollTo({top:0,behavior:'auto'});
}

function daysLeft(d){
  if(!d)return null;
  var p=d.split('-').map(Number);
  var end=new Date(p[0],p[1]-1,p[2]);
  var now=new Date();
  var today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  return Math.round((end-today)/86400000);
}
function deadlineLabel(o){
  if(isExpired(o))return '<span class="hl">'+esc(t('deadline_expired'))+(o.deadline?' '+o.deadline:'')+'</span>';
  if(!o.deadline)return o.deadlineText||t('deadline_long');
  var n=daysLeft(o.deadline);
  if(n===0)return '<span class="hl">'+esc(t('deadline_today'))+'</span>';
  if(n===1)return '<span class="hl">'+esc(t('deadline_tomorrow'))+'</span>';
  return o.deadline+t('deadline_left')+n+t('deadline_days');
}
function renderStats(){
  var toks=DATA.offers.concat(getCustom());
  var res=(DATA.resources||[]).concat(getCustomRes());
  var os=toks.concat(res), recs=getRecords();
  var ending=toks.filter(function(o){var n=daysLeft(o.deadline);return n!==null&&n>=0&&n<=7;}).length;
  var expired=toks.filter(isExpired).length;
  var done=os.filter(function(o){return recs[o.id]&&recs[o.id].status==='registered';}).length;
  var forever=res.filter(function(o){return String(o.cadence||'').indexOf('永久')>=0||String(o.cadence||'').indexOf('终身')>=0;}).length;
  var resExp=res.filter(isExpired).length;
  document.getElementById('stats').innerHTML=
    '<div class="stat"><b>'+toks.length+'</b><span>'+esc(t('stat_tokens'))+'</span></div>'+
    '<div class="stat w"><b>'+ending+'</b><span>'+esc(t('stat_ending'))+'</span></div>'+
    '<div class="stat" style="--accent:#f87171"><b>'+expired+'</b><span>'+esc(t('stat_expired'))+'</span></div>'+
    '<div class="stat g"><b>'+done+'</b><span>'+esc(t('stat_done'))+'</span></div>';
  document.getElementById('res-stats').innerHTML=
    '<div class="stat"><b>'+res.length+'</b><span>'+esc(t('stat_resources'))+'</span></div>'+
    '<div class="stat g"><b>'+forever+'</b><span>'+esc(t('stat_forever'))+'</span></div>'+
    '<div class="stat"><b>'+resExp+'</b><span>'+esc(t('stat_res_expired'))+'</span></div>'+
    '<div class="stat"><b>'+((DATA.updateLog||[]).length)+'</b><span>'+esc(t('stat_updates'))+'</span></div>';
  var gh=DATA.githubTrending||[];
  var ghToday=gh.filter(function(p){return p.period==='today';}).length;
  var ghWeek=gh.filter(function(p){return p.period==='week';}).length;
  var ghStars=gh.reduce(function(s,p){return s+(Number(p.stars)||0);},0);
  document.getElementById('gh-stats').innerHTML=
    '<div class="stat"><b>'+gh.length+'</b><span>'+esc(t('stat_gh'))+'</span></div>'+
    '<div class="stat w"><b>'+ghToday+'</b><span>'+esc(t('stat_gh_today'))+'</span></div>'+
    '<div class="stat"><b>'+ghWeek+'</b><span>'+esc(t('stat_gh_week'))+'</span></div>'+
    '<div class="stat g"><b>'+ghStars.toLocaleString('en-US')+'</b><span>'+esc(t('stat_stars'))+'</span></div>';
  var sk=allSkills();
  var skCats={};sk.forEach(function(s){if(s.category)skCats[s.category]=1;});
  var skPick=sk.filter(function(s){return (Number(s.tier)||0)>=100;}).length;
  var skComm=sk.filter(function(s){return (Number(s.tier)||0)>=50;}).length;
  document.getElementById('sk-stats').innerHTML=
    '<div class="stat"><b>'+sk.length+'</b><span>'+esc(t('stat_skills'))+'</span></div>'+
    '<div class="stat w"><b>'+Object.keys(skCats).length+'</b><span>'+esc(t('stat_cats'))+'</span></div>'+
    '<div class="stat g"><b>'+skPick+'</b><span>'+esc(t('stat_pick'))+'</span></div>'+
    '<div class="stat"><b>'+skComm+'</b><span>'+esc(t('stat_community'))+'</span></div>';
  var tu=allTutorials(),tuCats={};
  tu.forEach(function(t2){if(t2.category)tuCats[t2.category]=1;});
  var tuZh=tu.filter(function(t2){return String(t2.lang||'').indexOf('中文')>=0;}).length;
  var tuAuth=tu.filter(function(t2){return (Number(t2.tier)||0)>=100;}).length;
  document.getElementById('tu-stats').innerHTML=
    '<div class="stat"><b>'+tu.length+'</b><span>'+esc(t('stat_tutorials'))+'</span></div>'+
    '<div class="stat w"><b>'+Object.keys(tuCats).length+'</b><span>'+esc(t('stat_cats'))+'</span></div>'+
    '<div class="stat g"><b>'+tuZh+'</b><span>'+esc(t('stat_tu_zh'))+'</span></div>'+
    '<div class="stat"><b>'+tuAuth+'</b><span>'+esc(t('stat_tu_authority'))+'</span></div>';
  var mo=DATA.monetization||[],moG={};mo.forEach(function(m){if(m.group)moG[m.group]=1;});
  var moRes=mo.reduce(function(s,m){return s+(m.resources||[]).length;},0);
  var moTools=mo.reduce(function(s,m){return s+(m.tools||[]).length;},0);
  document.getElementById('mo-stats').innerHTML=
    '<div class="stat"><b>'+mo.length+'</b><span>'+esc(t('stat_tracks'))+'</span></div>'+
    '<div class="stat w"><b>'+Object.keys(moG).length+'</b><span>'+esc(t('stat_groups'))+'</span></div>'+
    '<div class="stat g"><b>'+moTools+'</b><span>'+esc(t('stat_tools'))+'</span></div>'+
    '<div class="stat"><b>'+moRes+'</b><span>'+esc(t('stat_res'))+'</span></div>';
  document.getElementById('nav-count').textContent=toks.length;
  document.getElementById('nav-res').textContent=res.length;
  document.getElementById('nav-gh').textContent=gh.length;
  document.getElementById('nav-sk').textContent=sk.length;
  document.getElementById('nav-tu').textContent=tu.length;
  document.getElementById('nav-mo').textContent=mo.length;
  document.getElementById('nav-records').textContent=Object.keys(recs).length;
  var news=(DATA.news||[]);
  var newsToday=news.filter(function(n){var d=new Date(String(n.date).replace(/-/g,'/'));var td=new Date();return d.getFullYear()===td.getFullYear()&&d.getMonth()===td.getMonth()&&d.getDate()===td.getDate();}).length;
  var newsSrc={};news.forEach(function(n){if(n.source)newsSrc[n.source]=1;});
  document.getElementById('nav-news').textContent=news.length;
  document.getElementById('news-stats').innerHTML=
    '<div class="stat"><b>'+news.length+'</b><span>'+esc(t('stat_news'))+'</span></div>'+
    '<div class="stat w"><b>'+newsToday+'</b><span>'+esc(t('stat_news_today'))+'</span></div>'+
    '<div class="stat g"><b>'+Object.keys(newsSrc).length+'</b><span>'+esc(t('stat_news_sources'))+'</span></div>';
  var projects=allProjects();
  var projCustom=projects.filter(function(p){return p.custom;}).length;
  document.getElementById('nav-projects').textContent=projects.length;
  document.getElementById('projects-stats').innerHTML=
    '<div class="stat"><b>'+projects.length+'</b><span>'+esc(t('stat_projects'))+'</span></div>'+
    '<div class="stat g"><b>'+projCustom+'</b><span>'+esc(t('stat_projects_custom'))+'</span></div>';
  var ad=allAirdrops(),adClaim=ad.filter(function(a){return a.status==='claiming';}).length;
  var adCustom=ad.filter(function(a){return a.custom;}).length;
  document.getElementById('nav-airdrop').textContent=ad.length;
  document.getElementById('airdrop-stats').innerHTML=
    '<div class="stat"><b>'+ad.length+'</b><span>'+esc(t('stat_airdrop'))+'</span></div>'+
    '<div class="stat w"><b>'+adClaim+'</b><span>'+esc(t('stat_airdrop_claim'))+'</span></div>'+
    '<div class="stat g"><b>'+adCustom+'</b><span>'+esc(t('stat_airdrop_custom'))+'</span></div>';
  document.getElementById('side-updated').textContent=t('side_lastupdate')+' '+(DATA.lastUpdated||'—').slice(0,10);
}
function statusFilterOK(o,st,recs){
  var isReg=!!(recs[o.id]&&recs[o.id].status==='registered');
  var exp=isExpired(o);
  if(st==='expired')return exp;
  if(st==='registered')return isReg&&!exp;
  if(st==='unregistered')return !isReg&&!exp;
  if(st)return effectiveStatus(o)===st&&!exp;
  return !exp;
}
function sortList(list,sort){
  list.sort(function(a,b){
    var ea=isExpired(a)?1:0, eb=isExpired(b)?1:0;
    if(ea!==eb)return ea-eb;
    if(sort==='name')return String(a.provider).localeCompare(String(b.provider),'zh');
    if(sort==='deadline'){
      var da=a.deadline||'9999-99-99', db=b.deadline||'9999-99-99';
      return da<db?-1:(da>db?1:0);
    }
    return (b.quotaTier||0)-(a.quotaTier||0);
  });
  return list;
}
function cardHtml(o,recs,board){
  board=board||'offers';
  var fk=favKeyOf(o,board==='resources'?'res':'offer');
  var r=recs[o.id]||{}, done=r.status==='registered', expired=isExpired(o);
  var cls='card'+(expired?' expired':(done?' registered':(o.statusTag==='ending'?' ending':'')));
  var chips='<span class="chip '+(o.source==='原文'?'src-orig':'')+'">'+esc(trVal(o.source))+'</span>'+
    (o.type?'<span class="chip ty">'+esc(trVal(o.type))+'</span>':'')+
    (expired?'<span class="chip expired">'+esc(t('chip_expired'))+'</span>':(o.statusTag==='ending'?'<span class="chip ending">'+esc(t('chip_ending'))+'</span>':''))+
    (done?'<span class="chip done">'+esc(t('chip_done'))+'</span>':'');
  var delAct=o.customRes?'del-custom-res':(o.custom?'del-custom':'');
  var _ck=o.customRes?'resource':'offer';var _ph=ghImageName(o.url)||themeImageFor(_ck,o);
  var cover=mediaCover(_ck,o.id||o.provider,{badge:o.provider,corner:trVal(o.cadence),photo:o.image||_ph});
  return '<article class="'+cls+'" data-card-id="'+esc(o.id)+'">'+cover+
    '<div class="card-top"><span class="provider">'+esc(o.provider)+'</span>'+chips+'</div>'+
    '<div class="card-title">'+esc(o.title)+'</div>'+
    '<div class="quota">'+esc(o.quota)+'</div>'+
    '<div class="meta"><span><b>'+(o.type?esc(t('meta_cycle')):esc(t('meta_cadence')))+'：</b>'+esc(trVal(o.cadence))+'</span><span><b>'+esc(t('meta_region'))+'：</b>'+esc(trVal(o.region))+'</span><span><b>'+esc(t('meta_deadline'))+'：</b>'+deadlineLabel(o)+'</span>'+(o.discoveredAt?'<span><b>'+esc(t('meta_sync'))+'：</b>'+esc(o.discoveredAt)+'</span>':'')+'</div>'+
    '<div class="tags">'+(o.tags||[]).map(function(tag){return '<span class="tag">'+esc(tag)+'</span>';}).join('')+'</div>'+
    '<div class="method"><b>'+esc(t('meta_claim'))+'：</b>'+esc(o.claimMethod)+'</div>'+
    (publicNotes(o.notes)?'<div class="notes">'+esc(publicNotes(o.notes))+'</div>':'')+
    '<div class="card-actions">'+
      (expired?'':'<button class="btn sm primary" data-act="open" data-id="'+esc(o.id)+'">'+esc(t('open_site'))+'</button>')+
      '<button class="btn sm" data-act="record" data-id="'+esc(o.id)+'">'+(done?esc(t('view_record')):esc(t('fill_record')))+'</button>'+
      (expired?'':'<button class="btn sm" data-act="ai" data-id="'+esc(o.id)+'">'+esc(t('ai_register'))+'</button>')+
      (delAct?'<button class="btn sm danger" data-act="'+delAct+'" data-id="'+esc(o.id)+'">'+esc(t('del'))+'</button>':'')+
      favChipHtml(o,fk)+
      '<button class="btn sm" data-act="share-item" data-fav="'+esc(fk)+'" title="'+esc(t('ret_share_item'))+'">'+esc(t('ret_share_item'))+'</button>'+
    '</div></article>';
}
function renderCards(){
  var q=(document.getElementById('search').value||'').trim().toLowerCase();
  var rg=document.getElementById('f-region').value, cd=document.getElementById('f-cadence').value, st=document.getElementById('f-status').value;
  var sort=document.getElementById('f-sort').value, recs=getRecords();
  var list=DATA.offers.concat(getCustom()).filter(function(o){
    var hay=[o.provider,o.title,o.quota,o.claimMethod,(o.tags||[]).join(' '),publicNotes(o.notes)].join(' ').toLowerCase();
    if(q&&hay.indexOf(q)<0)return false;
    if(rg&&o.region!==rg)return false;
    if(cd&&String(o.cadence||'').indexOf(cd)<0)return false;
    if(activePreset&&!presetMatch(o,activePreset))return false;
    return statusFilterOK(o,st,recs);
  });
  sortList(list,sort);
  document.getElementById('cards').innerHTML=list.length?list.map(function(o){return cardHtml(o,recs,'offers');}).join(''):'<div class="empty">'+esc(t('empty_offers'))+'</div>';
}
function renderResources(){
  var q=(document.getElementById('res-search').value||'').trim().toLowerCase();
  var ty=document.getElementById('res-type').value, rg=document.getElementById('res-region').value;
  var st=document.getElementById('res-status').value, sort=document.getElementById('res-sort').value, recs=getRecords();
  var list=(DATA.resources||[]).concat(getCustomRes()).filter(function(o){
    var hay=[o.provider,o.title,o.quota,o.claimMethod,o.type,(o.tags||[]).join(' '),publicNotes(o.notes)].join(' ').toLowerCase();
    if(q&&hay.indexOf(q)<0)return false;
    if(ty&&o.type!==ty)return false;
    if(rg&&o.region!==rg)return false;
    return statusFilterOK(o,st,recs);
  });
  sortList(list,sort);
  document.getElementById('res-cards').innerHTML=list.length?list.map(function(o){return cardHtml(o,recs,'resources');}).join(''):'<div class="empty">'+esc(t('empty_res'))+'</div>';
}
function fillGithubLanguages(){
  var langs={};
  (DATA.githubTrending||[]).forEach(function(p){if(p.language)langs[p.language]=1;});
  var sel=document.getElementById('gh-lang'), cur=sel.value;
  sel.innerHTML='<option value="">'+esc(t('lang_all'))+'</option>'+Object.keys(langs).sort().map(function(l){return '<option value="'+esc(l)+'">'+esc(l)+'</option>';}).join('');
  sel.value=cur;
}
function renderGithub(){
  fillGithubLanguages();
  var q=(document.getElementById('gh-search').value||'').trim().toLowerCase();
  var pd=document.getElementById('gh-period').value, lang=document.getElementById('gh-lang').value;
  var sort=document.getElementById('gh-sort').value;
  var list=(DATA.githubTrending||[]).filter(function(p){
    var hay=[p.fullName,p.description,(p.tags||[]).join(' '),p.language].join(' ').toLowerCase();
    if(q&&hay.indexOf(q)<0)return false;
    if(pd&&p.period!==pd)return false;
    if(lang&&p.language!==lang)return false;
    return true;
  });
  list.sort(function(a,b){
    if(sort==='stars')return (Number(b.stars)||0)-(Number(a.stars)||0);
    if(sort==='gain')return (Number(b.gain)||0)-(Number(a.gain)||0);
    if(a.period!==b.period)return a.period==='today'?-1:1;
    return (Number(a.rank)||99)-(Number(b.rank)||99);
  });
  document.getElementById('gh-cards').innerHTML=list.length?list.map(function(p){
    var rc=p.rank===1?'top1':(p.rank===2?'top2':(p.rank===3?'top3':''));
    var today=p.period==='today';
    var cover=mediaCover('github',p.id||p.fullName,{badge:p.fullName,corner:'#'+(p.rank||'-')+' · '+(today?t('gh_today'):t('gh_week')),photo:p.image||ghImageName(p.url||p.htmlUrl),large:true});
    return '<article class="card">'+cover+
      '<div class="card-top"><span class="rank-badge '+rc+'">'+(p.rank||'-')+'</span><span class="gh-name">'+esc(p.fullName)+'</span><span class="chip">'+(today?esc(t('gh_today')):esc(t('gh_week')))+'</span></div>'+
      '<div class="gh-desc">'+esc(p.description)+'</div>'+
      '<div class="meta"><span class="gh-num">'+esc(t('label_star'))+' '+fmtNum(p.stars)+'</span><span>'+esc(t('label_forks'))+' '+fmtNum(p.forks)+'</span><span class="gh-gain">'+esc(t('label_gain'))+' +'+fmtNum(p.gain)+(today?' '+esc(t('gh_today')):' '+esc(t('gh_week')))+'</span><span><b>'+esc(t('label_lang'))+'</b>'+esc(p.language||'—')+'</span></div>'+
      '<div class="tags">'+(p.tags||[]).map(function(tag){return '<span class="tag">'+esc(tag)+'</span>';}).join('')+'</div>'+
      '<div class="card-actions">'+
        '<button class="btn sm primary" data-act="gh-open" data-id="'+esc(p.id)+'">'+esc(t('gh_open'))+'</button>'+
        '<button class="btn sm" data-act="gh-ai" data-id="'+esc(p.id)+'">'+esc(t('gh_ai'))+'</button>'+
      '</div></article>';
  }).join(''):'<div class="empty">'+esc(t('empty_gh'))+'</div>';
}
var skillCat='';
function renderSkillCats(){
  var cats={};allSkills().forEach(function(s){if(s.category)cats[s.category]=1;});
  var keys=Object.keys(cats).sort(function(a,b){return String(a).localeCompare(String(b),'zh');});
  document.getElementById('sk-cats').innerHTML='<button class="cat-btn'+(skillCat?'':' active')+'" data-cat="">'+esc(t('all_fields'))+'</button>'+
    keys.map(function(c){return '<button class="cat-btn'+(skillCat===c?' active':'')+'" data-cat="'+esc(c)+'">'+esc(trVal(c))+'</button>';}).join('');
}
function tierChip(tier){
  tier=Number(tier)||0;
  if(tier>=100)return '<span class="chip pick">'+esc(t('tier_100'))+'</span>';
  if(tier>=50)return '<span class="chip ok">'+esc(t('tier_50'))+'</span>';
  if(tier>=20)return '<span class="chip">'+esc(t('tier_20'))+'</span>';
  return '<span class="chip low">'+esc(t('tier_10'))+'</span>';
}
function renderSkills(){
  renderSkillCats();
  var q=(document.getElementById('sk-search').value||'').trim().toLowerCase();
  var tier=document.getElementById('sk-tier').value, sort=document.getElementById('sk-sort').value;
  var list=allSkills().filter(function(s){
    var hay=[s.name,s.repo,s.category,s.desc,s.install,(s.tags||[]).join(' '),publicNotes(s.notes)].join(' ').toLowerCase();
    if(q&&hay.indexOf(q)<0)return false;
    if(skillCat&&s.category!==skillCat)return false;
    if(tier&&String(s.tier||'')!==tier)return false;
    return true;
  });
  list.sort(function(a,b){
    if(sort==='name')return String(a.name).localeCompare(String(b.name));
    if(sort==='cat')return String(a.category).localeCompare(String(b.category),'zh');
    return (Number(b.tier)||0)-(Number(a.tier)||0);
  });
  document.getElementById('sk-cards').innerHTML=list.length?list.map(function(s){
    var id=esc(s.id);
    var cover=mediaCover('skill',s.id||s.name,{badge:s.name,corner:(s.category?trVal(s.category):t('uncategorized')),photo:s.image||ghImageName(s.url)||themeImageFor('skill',s),large:true});
    return '<article class="card">'+cover+
      '<div class="card-top"><span class="sk-name">'+esc(s.name)+'</span>'+tierChip(s.tier)+'</div>'+
      '<div class="sk-repo">'+esc(s.repo||t('custom_repo'))+' · '+esc(s.category?trVal(s.category):t('uncategorized'))+'</div>'+
      '<div class="gh-desc">'+esc(s.desc)+'</div>'+
      '<div class="meta"><span><b>'+esc(t('meta_installs'))+'</b>'+esc(s.installs||'—')+'</span><span><b>'+esc(t('meta_discovered'))+'</b>'+esc(s.discoveredAt||'—')+'</span></div>'+
      '<div class="sk-install" data-act="sk-install" data-id="'+id+'" title="'+esc(t('label_install_hint'))+'">'+esc(s.install||t('see_readme'))+'</div>'+
      '<div class="tags">'+(s.tags||[]).map(function(tag){return '<span class="tag">'+esc(tag)+'</span>';}).join('')+'</div>'+
      (publicNotes(s.notes)?'<div class="notes">'+esc(publicNotes(s.notes))+'</div>':'')+
      '<div class="card-actions">'+
        '<button class="btn sm primary" data-act="sk-open" data-id="'+id+'">'+esc(t('sk_open'))+'</button>'+
        '<button class="btn sm" data-act="sk-install" data-id="'+id+'">'+esc(t('sk_install'))+'</button>'+
        '<button class="btn sm" data-act="sk-ai" data-id="'+id+'">'+esc(t('sk_ai'))+'</button>'+
        (s.custom?'<button class="btn sm danger" data-act="sk-del-custom" data-id="'+id+'">'+esc(t('del'))+'</button>':'')+
      '</div></article>';
  }).join(''):'<div class="empty">'+esc(t('empty_sk'))+'</div>';
}
var tutorialCat='';
function fillTutorialFormats(){
  var fm={};allTutorials().forEach(function(t){if(t.format)fm[t.format]=1;});
  var sel=document.getElementById('tu-format'),cur=sel.value;
  sel.innerHTML='<option value="">'+esc(t('format_all'))+'</option>'+Object.keys(fm).sort(function(a,b){return String(a).localeCompare(String(b),'zh');}).map(function(f){return '<option value="'+esc(f)+'">'+esc(trVal(f))+'</option>';}).join('');
  sel.value=cur;
}
function renderTutorialCats(){
  var cats={};allTutorials().forEach(function(t){if(t.category)cats[t.category]=1;});
  var keys=Object.keys(cats).sort(function(a,b){return String(a).localeCompare(String(b),'zh');});
  document.getElementById('tu-cats').innerHTML='<button class="cat-btn'+(tutorialCat?'':' active')+'" data-cat="">'+esc(t('all_fields'))+'</button>'+
    keys.map(function(c){return '<button class="cat-btn'+(tutorialCat===c?' active':'')+'" data-cat="'+esc(c)+'">'+esc(trVal(c))+'</button>';}).join('');
}
function renderTutorials(){
  fillTutorialFormats();renderTutorialCats();
  var q=(document.getElementById('tu-search').value||'').trim().toLowerCase();
  var level=document.getElementById('tu-level').value, lang=document.getElementById('tu-lang').value;
  var format=document.getElementById('tu-format').value, tier=document.getElementById('tu-tier').value;
  var sort=document.getElementById('tu-sort').value;
  var list=allTutorials().filter(function(t){
    var hay=[t.title,t.org,t.category,t.desc,(t.tags||[]).join(' '),t.level,t.format].join(' ').toLowerCase();
    if(q&&hay.indexOf(q)<0)return false;
    if(tutorialCat&&t.category!==tutorialCat)return false;
    if(level&&String(t.level||'').indexOf(level)<0)return false;
    if(lang&&t.lang!==lang)return false;
    if(format&&t.format!==format)return false;
    if(tier&&String(t.tier||'')!==tier)return false;
    return true;
  });
  list.sort(function(a,b){
    if(sort==='name')return String(a.title).localeCompare(String(b.title),'zh');
    if(sort==='org')return String(a.org).localeCompare(String(b.org),'zh');
    return (Number(b.tier)||0)-(Number(a.tier)||0);
  });
  document.getElementById('tu-cards').innerHTML=list.length?list.map(function(tu){
    var id=esc(tu.id);
    var vf=tu.format||'';
    var cover=mediaCover('tutorial',tu.id||tu.title,{badge:tu.org||tu.title,corner:(vf?trVal(vf):t('uncategorized')),video:isVideoFormat(vf),duration:(vf&&isVideoFormat(vf))?(tu.duration||''):'',photo:tu.image||ghImageName(tu.url)||themeImageFor('tutorial',tu),large:true});
    return '<article class="card">'+cover+
      '<div class="card-top"><span class="tu-title">'+esc(tu.title)+'</span>'+tierChip(tu.tier)+'</div>'+
      '<div class="tu-org">'+esc(tu.org||'—')+' · '+esc(tu.category?trVal(tu.category):t('uncategorized'))+'</div>'+
      '<div class="gh-desc">'+esc(tu.desc)+'</div>'+
      '<div class="meta"><span><b>'+esc(t('meta_difficulty'))+'</b>'+esc(tu.level?trVal(tu.level):'—')+'</span><span class="tu-format"><b>'+esc(t('meta_format'))+'</b>'+esc(tu.format?trVal(tu.format):'—')+'</span><span><b>'+esc(t('meta_tutorial_lang'))+'</b>'+esc(tu.lang?trVal(tu.lang):'—')+'</span></div>'+
      '<div class="meta"><span><b>'+esc(t('meta_duration'))+'</b>'+esc(tu.duration||'—')+'</span><span><b>'+esc(t('meta_discovered'))+'</b>'+esc(tu.discoveredAt||'—')+'</span></div>'+
      '<div class="tags">'+(tu.tags||[]).map(function(x){return '<span class="tag">'+esc(x)+'</span>';}).join('')+'</div>'+
      '<div class="card-actions">'+
        '<button class="btn sm primary" data-act="tu-open" data-id="'+id+'">'+esc(t('tu_open'))+'</button>'+
        '<button class="btn sm" data-act="tu-ai" data-id="'+id+'">'+esc(t('tu_ai'))+'</button>'+
        (tu.custom?'<button class="btn sm danger" data-act="tu-del-custom" data-id="'+id+'">'+esc(t('del'))+'</button>':'')+
      '</div></article>';
  }).join(''):'<div class="empty">'+esc(t('empty_tu'))+'</div>';
}
/* AI 变现全景图 */
var moGroup='', moSort='tier';
var MO_ORDER=['一、C端轻资产变现','二、B端重服务与解决方案','三、主流商业化收费模式','四、核心破局建议'];
function moGroupLabel(g){
  if(g===MO_ORDER[0])return t('mo_group_name_1');
  if(g===MO_ORDER[1])return t('mo_group_name_2');
  if(g===MO_ORDER[2])return t('mo_group_name_3');
  if(g===MO_ORDER[3])return t('mo_group_name_4');
  return trVal(g);
}
function renderMoCats(){
  var groups=(DATA.monetization||[]).map(function(m){return m.group;}).filter(function(g,i,a){return a.indexOf(g)===i;});
  groups.sort(function(a,b){var ia=MO_ORDER.indexOf(a),ib=MO_ORDER.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib);});
  document.getElementById('mo-cats').innerHTML='<button class="cat-btn'+(moGroup?'':' active')+'" data-cat="">'+esc(t('all_groups'))+'</button>'+
    groups.map(function(g){return '<button class="cat-btn'+(moGroup===g?' active':'')+'" data-cat="'+esc(g)+'">'+esc(moGroupLabel(g))+'</button>';}).join('');
}
function moCardHtml(m){
  var tools=(m.tools||[]).map(function(tool){
    var label=tool.kind==='网页入口'?t('mo_open'):t('mo_download');
    return '<a class="mt-tool" href="'+esc(tool.url)+'" target="_blank" rel="noopener">'+
      '<span class="mt-n">'+esc(tool.name)+'</span>'+
      '<span class="mt-meta">'+esc(tool.kind?trVal(tool.kind):t('free_tool'))+(tool.note?' · '+esc(tool.note):'')+'</span>'+
      '<span class="mt-go">'+esc(label)+'</span></a>';
  }).join('');
  var resources=(m.resources||[]).map(function(r){
    return '<a href="'+esc(r.url)+'" target="_blank" rel="noopener"><span class="ar">↗</span><span>'+esc(r.name)+'</span></a>';
  }).join('');
  var cover=mediaCover('money',m.track||m.id,{badge:m.track,corner:moGroupLabel(m.group),photo:m.image||themeImageFor('money',m)});
  return '<article class="m-card">'+cover+
    '<div class="m-hd"><span class="m-name">'+esc(m.track)+'</span><span class="m-tag">'+esc(m.tagline||'')+'</span></div>'+
    '<div class="m-row"><b>'+esc(t('mo_way'))+'</b>'+esc(m.way)+'</div>'+
    '<div class="m-row logic"><b>'+esc(t('mo_logic'))+'</b>'+esc(m.logic)+'</div>'+
    ((m.tools||[]).length?'<div class="m-tools"><div class="m-res-t">'+esc(t('mo_tools'))+(m.tools||[]).length+'）</div>'+tools+'</div>':'')+
    '<div class="m-res"><div class="m-res-t">'+esc(t('mo_res'))+(m.resources||[]).length+'）</div>'+resources+'</div>'+
    '<div class="meta"><span><b>'+esc(t('meta_mo_difficulty'))+'</b>'+esc(m.level?trVal(m.level):'—')+'</span><span><b>'+esc(t('meta_mo_source'))+'</b>'+esc(m.source?trVal(m.source):'—')+'</span><span><b>'+esc(t('meta_discovered'))+'</b>'+esc(m.discoveredAt||'—')+'</span></div>'+
    '<div class="tags">'+(m.tags||[]).map(function(x){return '<span class="tag">'+esc(x)+'</span>';}).join('')+'</div>'+
  '</article>';
}
function renderMonetization(){
  renderMoCats();
  var q=(document.getElementById('mo-search').value||'').trim().toLowerCase();
  var level=document.getElementById('mo-level').value;
  moSort=document.getElementById('mo-sort').value;
  var list=(DATA.monetization||[]).filter(function(m){
    var hay=[m.track,m.tagline,m.way,m.logic,m.group,(m.tags||[]).join(' '),(m.resources||[]).map(function(r){return r.name;}).join(' '),(m.tools||[]).map(function(t){return t.name+' '+t.kind+' '+(t.note||'');}).join(' ')].join(' ').toLowerCase();
    if(q&&hay.indexOf(q)<0)return false;
    if(moGroup&&m.group!==moGroup)return false;
    if(level&&String(m.level||'').indexOf(level)<0)return false;
    return true;
  });
  var groupRank={};MO_ORDER.forEach(function(g,i){groupRank[g]=i;});
  list.sort(function(a,b){
    if(moSort==='name')return String(a.track).localeCompare(String(b.track),'zh');
    if(moSort==='group'){var d=(groupRank[a.group]===undefined?99:groupRank[a.group])-(groupRank[b.group]===undefined?99:groupRank[b.group]);if(d)return d;}
    return (Number(b.tier)||0)-(Number(a.tier)||0);
  });
  if(!list.length){document.getElementById('mo-groups').innerHTML='<div class="empty">'+esc(t('empty_mo'))+'</div>';return;}
  var byGroup={};
  list.forEach(function(m){(byGroup[m.group]=byGroup[m.group]||[]).push(m);});
  var gkeys=Object.keys(byGroup);
  gkeys.sort(function(a,b){var ia=MO_ORDER.indexOf(a),ib=MO_ORDER.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib);});
  var descs={'一、C端轻资产变现':t('mo_group_1'),'二、B端重服务与解决方案':t('mo_group_2'),'三、主流商业化收费模式':t('mo_group_3'),'四、核心破局建议':t('mo_group_4')};
  var nums={};MO_ORDER.forEach(function(g,i){nums[g]=String(i+1);});
  document.getElementById('mo-groups').innerHTML=gkeys.map(function(g){
    return '<section class="m-block"><div class="m-block-h"><span class="m-block-n">'+(nums[g]||'•')+'</span><span class="m-block-t">'+esc(moGroupLabel(g))+'</span><span class="m-block-d">'+esc(descs[g]||'')+' · '+byGroup[g].length+' '+esc(t('mo_tracks'))+'</span></div>'+
      '<div class="m-grid">'+byGroup[g].map(moCardHtml).join('')+'</div></section>';
  }).join('');
}
function renderProfileStats(){
  var box=document.getElementById('profile-stats');
  if(!box)return;
  var recs=getRecords();
  var regCount=0;
  for(var k in recs){if(recs[k]&&recs[k].status==='registered')regCount++;}
  var pf=getProfile();
  var fields=['name','email','phone','username','github','nickname','region'];
  var filled=fields.filter(function(k){return !!pf[k];}).length;
  var complete=Math.round(filled/fields.length*100);
  var cloudOn=!!(cloudReady&&loggedIn);
  var icoUser='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6.5 8-6.5s8 2.5 8 6.5"/></svg>';
  var icoCheck='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 11l3 3 8-8"/><path d="M21 12a9 9 0 1 1-9-9"/></svg>';
  var icoCloud='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M18 10h-1.3A7 7 0 1 0 9 20h9a4 4 0 0 0 0-8z"/></svg>';
  box.innerHTML=
    '<div class="ps-card"><div class="ps-k">'+esc(t('ps_registered'))+'</div><div class="ps-v">'+regCount+'</div><div class="ps-ic">'+icoUser+'</div></div>'+
    '<div class="ps-card"><div class="ps-k">'+esc(t('ps_completeness'))+'</div><div class="ps-v">'+complete+'<small>%</small></div><div class="ps-ic">'+icoCheck+'</div></div>'+
    '<div class="ps-card"><div class="ps-k">'+esc(t('ps_cloud'))+'</div><div class="ps-v" style="font-size:17px;padding-top:8px">'+esc(t(cloudOn?'acct_cloud_on':'acct_cloud_off'))+'</div><div class="ps-ic">'+icoCloud+'</div></div>';
}
function renderProfile(){
  var p=getProfile();
  renderAccountCard();
  renderProfileStats();
  var phs=document.getElementById('ph-status');
  if(phs)phs.textContent=t(loggedIn?'acct_signed_in':'acct_guest_title');
  var regionSel=regionSelectHtml(p.region||'');
  function section(key){return '<div class="form-section"><span class="form-section-title">'+esc(t(key))+'</span></div>';}
  function field(f){
    var ctl=f.k==='bio'
      ? '<textarea data-pk="bio" rows="3" placeholder="'+esc(t(f.ph))+'">'+esc(p[f.k]||'')+'</textarea>'
      : '<input data-pk="'+f.k+'" value="'+esc(p[f.k]||'')+'" placeholder="'+esc(t(f.ph))+'">';
    var extra='';
    if(f.k==='nickname'){
      ctl='<div class="emoji-field"><div class="field-ctl"><input id="pf-nickname" data-pk="nickname" value="'+esc(p.nickname||'')+'" placeholder="'+esc(t(f.ph))+'">'+
        '<div class="nick-counter show" id="pf-nickname-counter"><span>'+esc(t('pf_nickname_hint'))+'</span><b id="pf-nickname-count">0/32</b></div></div>'+
        '<button type="button" class="emoji-btn" data-act="open-emoji" aria-label="'+esc(t('emoji_title'))+'" title="'+esc(t('emoji_title'))+'">😀</button></div>';
      extra='';
    }
    return '<div class="field"><label>'+esc(t(f.label))+'</label>'+ctl+extra+(f.k==='inviteCode'?'<div class="hint">'+esc(t('hint_password'))+'</div>':'')+'</div>';
  }
  function byKey(k){return PROFILE_FIELDS.filter(function(f){return f.k===k;})[0];}
  var groups=[
    {key:'pf_group_identity',keys:['nickname','bio']},
    {key:'pf_group_contact',keys:['name','email','backupEmail','phone']},
    {key:'pf_group_accounts',keys:['username','github','inviteCode']}
  ];
  var html=groups.map(function(g){
    return section(g.key)+g.keys.map(function(k){return field(byKey(k));}).join('');
  }).join('');
  html+=section('pf_group_region')+'<div class="field" data-wide="1"><label>'+esc(t('profile_region'))+'</label>'+regionSel+'</div>';
  var pfBox=document.getElementById('profile-form');
  if(pfBox){pfBox.innerHTML=html;}
  updateNickCounter();
  refreshBookmarklet();
}
function regionSelectHtml(cur){
  var provs=Object.keys(REGION_DATA);
  var parts=String(cur||'').split('/').filter(Boolean);
  var pv=parts[0]||'',ct=parts[1]||'',dist=parts[2]||'';
  var cities=pv&&REGION_DATA[pv]?Object.keys(REGION_DATA[pv]):[];
  var dists=pv&&ct&&REGION_DATA[pv]&&REGION_DATA[pv][ct]?REGION_DATA[pv][ct]:[];
  function opts(list,sel,ph){return '<option value="">'+esc(ph)+'</option>'+list.map(function(x){return '<option value="'+esc(x)+'"'+(x===sel?' selected':'')+'>'+esc(x)+'</option>';}).join('');}
  return '<div class="region-row">'+
    '<select id="region-prov" data-i18n-title="region_prov_ph" title="'+esc(t('region_prov_ph'))+'">'+opts(provs,pv,t('region_prov_ph'))+'</select>'+
    '<select id="region-city" title="'+esc(t('region_city_ph'))+'">'+opts(cities,ct,t('region_city_ph'))+'</select>'+
    '<select id="region-dist" title="'+esc(t('region_dist_ph'))+'">'+opts(dists,dist,t('region_dist_ph'))+'</select>'+
    '</div>';
}
/* 注册区资料：独立地区三级联动（前缀 rp_） */
function renderRegRegion(cur){
  var box=document.getElementById('reg-region');
  if(!box)return;
  var parts=String(cur||'').split('/').filter(Boolean);
  var pv=parts[0]||'',ct=parts[1]||'',dt=parts[2]||'';
  var provs=Object.keys(REGION_DATA);
  var cities=pv&&REGION_DATA[pv]?Object.keys(REGION_DATA[pv]):[];
  var dists=pv&&ct&&REGION_DATA[pv]&&REGION_DATA[pv][ct]?REGION_DATA[pv][ct]:[];
  function opts(list,sel,ph){return '<option value="">'+esc(ph)+'</option>'+list.map(function(x){return '<option value="'+esc(x)+'"'+(x===sel?' selected':'')+'>'+esc(x)+'</option>';}).join('');}
  box.innerHTML='<div class="region-row">'+
    '<select id="rp-prov">'+opts(provs,pv,t('region_prov_ph'))+'</select>'+
    '<select id="rp-city">'+opts(cities,ct,t('region_city_ph'))+'</select>'+
    '<select id="rp-dist">'+opts(dists,dt,t('region_dist_ph'))+'</select></div>';
}
function syncRegRegion(){
  var pv=document.getElementById('rp-prov'),ct=document.getElementById('rp-city'),dt=document.getElementById('rp-dist');
  if(!pv||!ct||!dt)return;
  var curCity=ct.value,curDist=dt.value;
  var cities=pv.value&&REGION_DATA[pv.value]?Object.keys(REGION_DATA[pv.value]):[];
  var cityVal=(cities.indexOf(curCity)>=0)?curCity:'';
  ct.innerHTML='<option value="">'+esc(t('region_city_ph'))+'</option>'+cities.map(function(x){return '<option value="'+esc(x)+'"'+(x===cityVal?' selected':'')+'>'+esc(x)+'</option>';}).join('');
  var dists=pv.value&&cityVal&&REGION_DATA[pv.value]&&REGION_DATA[pv.value][cityVal]?REGION_DATA[pv.value][cityVal]:[];
  var distVal=(dists.indexOf(curDist)>=0)?curDist:'';
  dt.innerHTML='<option value="">'+esc(t('region_dist_ph'))+'</option>'+dists.map(function(x){return '<option value="'+esc(x)+'"'+(x===distVal?' selected':'')+'>'+esc(x)+'</option>';}).join('');
}
function regRegionValue(){
  var pv=document.getElementById('rp-prov'),ct=document.getElementById('rp-city'),dt=document.getElementById('rp-dist');
  if(!pv||!ct||!dt)return '';
  return [pv.value,ct.value,dt.value].filter(Boolean).join('/');
}
/* 注册资料 → 写入个人资料并保存 */
function collectRegProfile(){
  var p=getProfile();
  var nick=(document.getElementById('reg-nickname')||{}).value;
  var age=(document.getElementById('reg-age')||{}).value;
  var phone=(document.getElementById('reg-phone')||{}).value;
  var qq=(document.getElementById('reg-qq')||{}).value;
  var wx=(document.getElementById('reg-wechat')||{}).value;
  var region=regRegionValue();
  if(nick&&nick.trim())p.nickname=nick.trim();
  if(age&&age.trim())p.age=age.trim();
  if(phone&&phone.trim())p.phone=phone.trim();
  if(qq&&qq.trim())p.qq=qq.trim();
  if(wx&&wx.trim())p.wechat=wx.trim();
  if(region)p.region=region;
  saveProfile(p);
}
/* 注册区头像上传：复用压缩逻辑，写入 profile 并刷新头像预览 */
function handleRegAvatar(input){
  var f=input&&input.files&&input.files[0];
  if(!f)return;
  if(!/^image\//.test(f.type)){toast(t('avatar_err_type'));input.value='';return;}
  if(f.size>AVATAR_MAX_MB*1024*1024){toast(t('avatar_err_size').replace('{n}',AVATAR_MAX_MB));input.value='';return;}
  var reader=new FileReader();
  reader.onload=function(ev){
    var img=new Image();
    img.onload=function(){
      var max=256,w=img.width,h=img.height;
      if(w>h){if(w>max){h=Math.round(h*max/w);w=max;}}
      else{if(h>max){w=Math.round(w*max/h);h=max;}}
      var cv=document.createElement('canvas');cv.width=w;cv.height=h;
      cv.getContext('2d').drawImage(img,0,0,w,h);
      var data=cv.toDataURL('image/jpeg',0.82);
      regAvatar=data;
      var p=getProfile();p.avatar=data;saveProfile(p);
      renderRegAvatar();
      try{renderAccountCard();}catch(e){}
      toast(t('avatar_ok'));
    };
    img.onerror=function(){toast(t('avatar_err_type'));};
    img.src=ev.target.result;
  };
  reader.readAsDataURL(f);
  input.value='';
}
/* 注册区头像预览 + 内置候选渲染（选中态随选择更新） */
function renderRegAvatar(){
  var el=document.getElementById('reg-avatar');
  if(!el)return;
  var src=regAvatar?avatarSrc(regAvatar):'';
  el.innerHTML=src?'<img src="'+esc(src)+'" alt="">':'?';
  el.title=t(src?'avatar_edit':'reg_avatar_tip');
  var picks=document.getElementById('reg-avatar-picks');
  if(picks)picks.innerHTML=BUILTIN_AVATARS.map(function(a,i){
    return '<button type="button" class="reg-avatar-pick'+(regAvatar===a.path?' on':'')+'"'+
      ' data-act="pick-builtin-avatar" data-idx="'+i+'" title="'+esc(a.name)+'" aria-label="'+esc(a.name)+'">'+
      '<img src="'+esc(assetUrl(a.path))+'" alt=""></button>';
  }).join('');
}
/* 点击内置头像：同步到注册预览与账号头像 */
function setRegAvatar(v){
  regAvatar=v||'';
  var p=getProfile();p.avatar=regAvatar;saveProfile(p);
  renderRegAvatar();
  try{renderAccountCard();}catch(e){}
}
/* 注册区始终从空白开始，不回填本机已保存的个人资料 */
function fillRegProfile(){
  ['reg-nickname','reg-age','reg-phone','reg-qq','reg-wechat'].forEach(function(id){
    var e=document.getElementById(id);if(e)e.value='';
  });
  regAvatar='';
  renderRegRegion('');renderRegAvatar();
}
function syncRegionSelects(){
  var pv=document.getElementById('region-prov'),ct=document.getElementById('region-city'),dt=document.getElementById('region-dist');
  if(!pv||!ct||!dt)return;
  var curCity=ct.value;
  var curDist=dt.value;
  var cities=pv.value&&REGION_DATA[pv.value]?Object.keys(REGION_DATA[pv.value]):[];
  // 重建城市下拉并回填当前选中项（避免 innerHTML 重置后显示占位符）
  var cityVal=(cities.indexOf(curCity)>=0)?curCity:'';
  ct.innerHTML='<option value="">'+esc(t('region_city_ph'))+'</option>'+cities.map(function(x){return '<option value="'+esc(x)+'"'+(x===cityVal?' selected':'')+'>'+esc(x)+'</option>';}).join('');
  var dists=pv.value&&cityVal&&REGION_DATA[pv.value]&&REGION_DATA[pv.value][cityVal]?REGION_DATA[pv.value][cityVal]:[];
  // 重建区县下拉并回填当前选中项
  var distVal=(dists.indexOf(curDist)>=0)?curDist:'';
  dt.innerHTML='<option value="">'+esc(t('region_dist_ph'))+'</option>'+dists.map(function(x){return '<option value="'+esc(x)+'"'+(x===distVal?' selected':'')+'>'+esc(x)+'</option>';}).join('');
}
function currentRegionValue(){
  var pv=document.getElementById('region-prov'),ct=document.getElementById('region-city'),dt=document.getElementById('region-dist');
  if(!pv||!ct||!dt)return '';
  return [pv.value,ct.value,dt.value].filter(Boolean).join('/');
}
function buildBookmarkSource(p){
  var payload={};
  ['name','email','backupEmail','phone','username','github','inviteCode'].forEach(function(k){if(p[k])payload[k]=p[k];});
  return '(function(){'+
    'var P='+JSON.stringify(payload)+';'+
    'var S=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set;'+
    'var T=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value").set;'+
    'var n=0;'+
    'function put(el,v){if(!el||el.value)return;var s=el.tagName==="TEXTAREA"?T:S;s.call(el,v);'+
    'el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));n++;}'+
    'function q(sel){return Array.prototype.slice.call(document.querySelectorAll(sel));}'+
    'var rules=[["email",["input[type=email]","input[name*=email i]","input[id*=email i]","input[placeholder*=\\"邮箱\\" i]"]],'+
    '["phone",["input[type=tel]","input[name*=phone i]","input[name*=mobile i]","input[placeholder*=\\"手机\\" i]"]],'+
    '["username",["input[autocomplete=username]","input[name*=username i]","input[id*=username i]"]],'+
    '["name",["input[name=name i]","input[id*=realname i]","input[placeholder*=\\"姓名\\" i]"]]];'+
    'rules.forEach(function(r){var v=P[r[0]];if(!v)return;r[1].forEach(function(sel){q(sel).forEach(function(el){put(el,v);});});});'+
    'alert("已自动填充 "+n+" 个字段，请核对后提交。");})();';
}
function refreshBookmarklet(){
  var a=document.getElementById('bookmarklet');
  if(!a)return;
  var src=buildBookmarkSource(getProfile());
  var href='javascript:'+encodeURIComponent(src);
  a.href=href;
  a.onclick=function(e){e.preventDefault();toast(t('toast_bookmarklet'));};
  document.getElementById('bookmarklet-code').textContent=href;
}
function renderRecords(){
  var recs=getRecords(), ids=Object.keys(recs);
  if(!ids.length){document.getElementById('records-body').innerHTML='<tr><td colspan="8" style="text-align:center;padding:45px;color:var(--dim)">'+esc(t('no_records'))+'</td></tr>';return;}
  var stName={pending:t('st_pending'),progress:t('st_progress'),registered:t('st_registered'),failed:t('st_failed')};
  document.getElementById('records-body').innerHTML=ids.map(function(id){
    var o=findOffer(id)||{provider:id,title:t('custom_activity')},r=recs[id];
    var key=r.apiKey?esc(r.apiKey.slice(0,6)+'••••••'+r.apiKey.slice(-4)):'<span style="color:var(--dim)">—</span>';
    return '<tr><td><b>'+esc(o.provider)+'</b><div style="font-size:11px;color:var(--dim)">'+esc(o.title)+'</div></td>'+
      '<td><span class="status-pill st-'+esc(r.status||'pending')+'">'+esc(stName[r.status]||t('st_pending'))+'</span></td>'+
      '<td>'+esc(r.account||'—')+'</td><td class="key">'+key+'</td><td>'+esc(r.baseUrl||'—')+'</td>'+
      '<td>'+esc(r.quotaClaimed||'—')+'</td>'+
      '<td>'+(r.docLink?'<a style="color:var(--accent)" href="'+esc(r.docLink)+'" target="_blank">'+esc(t('doc_link'))+'</a><br>':'')+esc(r.notes||'—')+'</td>'+
      '<td><button class="btn sm" data-act="record" data-id="'+esc(id)+'">'+esc(t('edit'))+'</button> <button class="btn sm danger" data-act="del-record" data-id="'+esc(id)+'">'+esc(t('del'))+'</button></td></tr>';
  }).join('');
}
/* ---------- 板块更新提示（自动统计，无需手动填数） ---------- */
// 各板块条目自带的日期字段（用于自动统计最近一次更新的条目数与日期）
var UPD_DATE_FIELD={offers:'discoveredAt',resources:'discoveredAt',githubTrending:'discoveredAt',skills:'discoveredAt',tutorials:'discoveredAt',monetization:'discoveredAt',news:'date',projects:'addedAt',airdrops:'addedAt'};
// 取条目的日期部分并统一为 YYYY/MM/DD 便于字符串比较
function updDateStr(v){
  if(!v)return '';
  var s=String(v).slice(0,10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s)?s.replace(/-/g,'/'):'';
}
function renderUpdTips(){
  var map={offers:'offers',resources:'resources',githubTrending:'github',skills:'skills',tutorials:'tutorials',monetization:'monetization',news:'news',projects:'projects',airdrops:'airdrop'};
  Object.keys(map).forEach(function(key){
    var el=document.getElementById('upd-tip-'+map[key]);
    if(!el)return;
    // 自动统计：取该板块条目日期字段的最大日期，统计该日期下的条目数
    var arr=DATA[key]||[];
    var field=UPD_DATE_FIELD[key];
    var maxDate='',cnt=0;
    arr.forEach(function(it){
      var d=updDateStr(it&&it[field]);
      if(!d)return;
      if(d>maxDate){maxDate=d;cnt=1;}
      else if(d===maxDate){cnt++;}
    });
    if(maxDate&&cnt>0){
      var tpl=t('upd_tip_tpl')||'本次更新 {n} 条 · {date}';
      el.innerHTML='<span class="upd-dot"></span>'+esc(tpl.replace('{n}',esc(cnt)).replace('{date}',esc(maxDate.replace(/\//g,'-'))));
      el.classList.add('show');
    }else{el.innerHTML='';el.classList.remove('show');}
  });
}
function renderLog(){
  var logs=DATA.updateLog||[];
  document.getElementById('timeline').innerHTML=logs.slice().sort(function(a,b){return String(b.date).localeCompare(String(a.date));}).map(function(l){
    return '<div class="tl-item"><div class="tl-date">'+esc(l.date)+'</div><div class="tl-text">'+esc(l.summary)+'</div>'+
      (l.source?'<div class="tl-src">'+esc(t('log_source'))+'<a href="'+esc(l.source)+'" target="_blank">'+esc(l.source)+'</a></div>':'')+'</div>';
  }).join('');
}
function renderNews(){
  var all=(DATA.news||[]).slice().sort(function(a,b){return String(b.date).localeCompare(String(a.date));});
  var q=(document.getElementById('news-search').value||'').trim().toLowerCase();
  var range=document.getElementById('news-range').value;
  var now=new Date();
  var list=all.filter(function(n){
    if(q&&String(n.title).toLowerCase().indexOf(q)<0&&String(n.summary).toLowerCase().indexOf(q)<0&&String(n.source).toLowerCase().indexOf(q)<0)return false;
    if(range){
      var d=new Date(String(n.date).replace(/-/g,'/'));
      var days=(now-d)/86400000;
      if(range==='1'&&(days<0||days>1))return false;
      if(range==='7'&&(days<0||days>7))return false;
    }
    return true;
  });
  if(!list.length){document.getElementById('news-list').innerHTML='<div class="empty">'+esc(t('news_empty'))+'</div>';return;}
  document.getElementById('news-list').innerHTML=list.map(function(n){
    var _ni=window.__newsIndexMap&&window.__newsIndexMap[n.title];var _nph=(_ni!==undefined&&_ni!==null&&NEWS_PHOTO_IDX[_ni])?('news__'+_ni+'.webp'):'';
    if(!_nph){var _themes=['th__ai-model.webp','th__ai-tool.webp','th__ai-project.webp','th__ai-cloud.webp','th__ai-video.webp','th__ai-money.webp','th__ai-domain.webp'];
      _nph=_themes[mcHash(n.title||'')%_themes.length];}
    var cover=mediaCover('news',n.id||n.title,{badge:n.source||t('news_source'),corner:n.date,photo:n.image||_nph,large:true});
    return '<article class="card">'+cover+
      '<div class="news-title">'+esc(n.title)+'</div>'+
      '<div class="news-sum">'+esc(n.summary||'')+'</div>'+
      '<div class="tl-src">'+esc(t('news_source'))+': '+(n.url?'<a href="'+esc(n.url)+'" target="_blank">'+esc(t('news_view'))+' ↗</a>':esc(n.source||''))+'</div></article>';
  }).join('');
}
function renderProjects(){
  var all=allProjects().slice().sort(function(a,b){return String(b.addedAt||'').localeCompare(String(a.addedAt||''));});
  var q=(document.getElementById('projects-search').value||'').trim().toLowerCase();
  var list=all.filter(function(p){
    if(!q)return true;
    return String(p.name).toLowerCase().indexOf(q)>=0||String(p.desc).toLowerCase().indexOf(q)>=0||(p.tags||[]).some(function(tg){return String(tg).toLowerCase().indexOf(q)>=0;});
  });
  var grid=document.getElementById('projects-grid');
  if(!list.length){grid.innerHTML='<div class="empty">'+esc(t('projects_empty'))+'</div>';return;}
  grid.innerHTML=list.map(function(p){
    var tags=(p.tags||[]).map(function(tg){return '<span class="tag">'+esc(tg)+'</span>';}).join('');
    var cover=mediaCover('project',p.id||p.name,{badge:p.name,corner:(p.tags&&p.tags[0])?trVal(p.tags[0]):t('project_open'),photo:p.image||themeImageFor('project',p),large:true});
    return '<div class="card proj-card">'+cover+
      '<div class="proj-head"><span class="proj-ico">✦</span><b>'+esc(p.name)+'</b>'+(p.custom?'<span class="tag custom">'+esc(t('custom_tag'))+'</span>':'')+'</div>'+
      '<div class="proj-desc">'+esc(p.desc||'')+'</div>'+
      (tags?'<div class="proj-tags">'+tags+'</div>':'')+
      '<div class="proj-foot"><a class="btn primary sm" href="'+esc(p.url)+'" target="_blank">'+esc(t('project_open'))+'</a>'+
      (p.custom&&loggedIn?'<button class="btn sm danger" data-act="del-project" data-id="'+esc(p.id)+'">'+esc(t('del'))+'</button>':'')+'</div></div>';
  }).join('');
}
function renderAirdrops(){
  var all=allAirdrops().slice().sort(function(a,b){
    var sa=String(a.status||''), sb=String(b.status||'');
    var pa=sa==='claiming'?0:(sa==='ended'?2:1), pb=sb==='claiming'?0:(sb==='ended'?2:1);
    if(pa!==pb)return pa-pb;
    return String(b.addedAt||b.discoveredAt||'').localeCompare(String(a.addedAt||a.discoveredAt||''));
  });
  var q=(document.getElementById('airdrop-search').value||'').trim().toLowerCase();
  var list=all.filter(function(p){
    if(!q)return true;
    return String(p.name).toLowerCase().indexOf(q)>=0||String(p.desc||'').toLowerCase().indexOf(q)>=0||String(p.chain||'').toLowerCase().indexOf(q)>=0||(p.tags||[]).some(function(tg){return String(tg).toLowerCase().indexOf(q)>=0;});
  });
  var grid=document.getElementById('airdrop-grid');
  if(!list.length){grid.innerHTML='<div class="empty">'+esc(t('airdrop_empty'))+'</div>';return;}
  grid.innerHTML=list.map(function(p){
    var tags=(p.tags||[]).map(function(tg){return '<span class="tag">'+esc(tg)+'</span>';}).join('');
    var cover=mediaCover('airdrop',p.id||p.name,{badge:p.chain||p.name,corner:p.deadline||t('airdrop_claim_open'),photo:p.image||themeImageFor('airdrop',p),large:true});
    var steps=(p.steps||[]).length?('<div class="ad-steps"><div class="ad-steps-t">'+esc(t('a_steps_t'))+'</div><ol>'+p.steps.map(function(s){return '<li>'+esc(s)+'</li>';}).join('')+'</ol></div>'):'';
    var safety=(p.safety||'').trim()?('<div class="ad-safety"><div class="ad-safety-t">'+esc(t('a_safety_t'))+'</div><p>'+esc(p.safety)+'</p></div>'):'';
    var expCls=String(p.status||'claiming')==='ended'?' expired':'';
    return '<div class="card proj-card'+expCls+'">'+cover+
      '<div class="ad-head"><b class="ad-name">'+esc(p.name)+'</b>'+(p.chain?'<span class="ad-chain">'+esc(p.chain)+'</span>':'')+(p.custom?'<span class="tag custom">'+esc(t('custom_tag'))+'</span>':'')+'</div>'+
      (p.reward?'<div class="ad-chain" style="display:inline-block">'+esc(t('a_reward'))+'：'+esc(p.reward)+'</div>':'')+
      '<div class="ad-desc">'+esc(p.desc||'')+'</div>'+
      (p.claimMethod?'<div class="ad-desc"><b style="color:var(--accent)">'+esc(t('a_claim'))+'：</b>'+esc(p.claimMethod)+'</div>':'')+
      (p.deadline?'<div class="ad-desc">'+esc(t('a_deadline'))+'：'+esc(p.deadline)+'</div>':'')+
      (tags?'<div class="proj-tags">'+tags+'</div>':'')+
      steps+safety+
      '<div class="ad-foot"><a class="btn primary sm" href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer">'+esc(t('project_open'))+'</a>'+
      (p.custom&&isAdminMode()?'<button class="btn sm" data-act="edit-airdrop" data-id="'+esc(p.id)+'" title="'+esc(t('airdrop_edit_btn')||'编辑')+'">✎</button><button class="btn sm danger" data-act="del-airdrop" data-id="'+esc(p.id)+'">'+esc(t('del'))+'</button>':'')+'</div></div>';
  }).join('');
}

/* ---------- 管理系统 ---------- */
function setAdminMode(on){
  if(on&&!adminUnlocked()){openAdminGate(function(){setAdminMode(true);});return;}
  try{if(on)localStorage.setItem(ADMIN_KEY,'1');else localStorage.removeItem(ADMIN_KEY);}catch(e){}
  applyAdminVisibility();
  toast(t(on?'admin_on':'admin_off'));
  if(currentView==='admin'){setAdminTab(adminTab);}
}
function adminSections(){
  return [
    {view:'offers',       label:t('nav_offers'),       builtin:(DATA.offers||[]).length,        custom:getCustom().length,          getter:getCustom,        name:function(o){return o.title||o.provider||o.id;}},
    {view:'resources',    label:t('nav_resources'),    builtin:(DATA.resources||[]).length,     custom:getCustomRes().length,       getter:getCustomRes,     name:function(o){return o.title||o.provider||o.id;}},
    {view:'github',       label:t('nav_github'),       builtin:(DATA.githubTrending||[]).length, custom:0,                          getter:function(){return [];},name:function(o){return o.fullName||o.id;}},
    {view:'skills',       label:t('nav_skills'),       builtin:(DATA.skills||[]).length,         custom:getCustomSkills().length,    getter:getCustomSkills,  name:function(o){return o.name||o.id;}},
    {view:'tutorials',    label:t('nav_tutorials'),    builtin:(DATA.tutorials||[]).length,      custom:getCustomTutorials().length, getter:getCustomTutorials,name:function(o){return o.title||o.id;}},
    {view:'monetization', label:t('nav_monetization'), builtin:(DATA.monetization||[]).length,   custom:0,                          getter:function(){return [];},name:function(o){return o.track||o.tagline||o.id;}},
    {view:'news',         label:t('nav_news'),         builtin:(DATA.news||[]).length,           custom:0,                          getter:function(){return [];},name:function(o){return o.title||o.id;}},
    {view:'projects',     label:t('nav_projects'),     builtin:(DATA.projects||[]).length,       custom:getCustomProjects().length,  getter:getCustomProjects,name:function(o){return o.name||o.id;}},
    {view:'airdrop',      label:t('nav_airdrop'),      builtin:(DATA.airdrops||[]).length,       custom:getCustomAirdrops().length,  getter:getCustomAirdrops,name:function(o){return o.name||o.id;}}
  ];
}
function adminData(){
  return [
    {view:'offers',label:t('nav_offers'),rows:(DATA.offers||[]).concat(getCustom()),name:function(o){return o.title||o.provider||'';},desc:function(o){return publicNotes(o.notes)||o.quota||'';}},
    {view:'resources',label:t('nav_resources'),rows:(DATA.resources||[]).concat(getCustomRes()),name:function(o){return o.title||o.provider||'';},desc:function(o){return publicNotes(o.notes)||o.quota||'';}},
    {view:'github',label:t('nav_github'),rows:(DATA.githubTrending||[]),name:function(o){return o.fullName||'';},desc:function(o){return o.description||'';}},
    {view:'skills',label:t('nav_skills'),rows:(DATA.skills||[]).concat(getCustomSkills()),name:function(o){return o.name||'';},desc:function(o){return o.desc||'';}},
    {view:'tutorials',label:t('nav_tutorials'),rows:(DATA.tutorials||[]).concat(getCustomTutorials()),name:function(o){return o.title||'';},desc:function(o){return o.desc||'';}},
    {view:'monetization',label:t('nav_monetization'),rows:(DATA.monetization||[]),name:function(o){return o.track||o.tagline||'';},desc:function(o){return o.way||o.logic||'';}},
    {view:'news',label:t('nav_news'),rows:(DATA.news||[]),name:function(o){return o.title||'';},desc:function(o){return o.summary||'';}},
    {view:'projects',label:t('nav_projects'),rows:(DATA.projects||[]).concat(getCustomProjects()),name:function(o){return o.name||'';},desc:function(o){return o.desc||'';}},
    {view:'airdrop',label:t('nav_airdrop'),rows:(DATA.airdrops||[]).concat(getCustomAirdrops()),name:function(o){return o.name||'';},desc:function(o){return o.desc||'';}}
  ];
}
var adminTab='overview';
function setAdminTab(tab){
  adminTab=tab;
  Array.prototype.forEach.call(document.querySelectorAll('#adm-side .adm-nav'),function(b){b.classList.toggle('on',b.dataset.tab===tab);});
  Array.prototype.forEach.call(document.querySelectorAll('#view-admin .adm-panel'),function(p){p.classList.toggle('on',p.dataset.panel===tab);});
  renderAdmin();
}
function adminRaw(view){
  if(view==='offers')return {key:K_CUSTOM,getter:getCustom};
  if(view==='resources')return {key:K_CUSTOM_RES,getter:getCustomRes};
  if(view==='skills')return {key:K_CUSTOM_SK,getter:getCustomSkills};
  if(view==='tutorials')return {key:K_CUSTOM_TU,getter:getCustomTutorials};
  if(view==='projects')return {key:K_PROJECTS,getter:getCustomProjects};
  if(view==='airdrop')return {key:K_CUSTOM_AD,getter:getCustomAirdrops};
  return null;
}
function renderAdmin(){
  var admin=isAdminMode();
  var tog=document.getElementById('admin-mode-toggle');
  if(tog)tog.classList.toggle('on',admin);
  var pill=document.getElementById('admin-status-pill');
  if(pill){pill.textContent=t(admin?'admin_state_on':'admin_state_off');pill.classList.toggle('off',!admin);}
  var at=document.getElementById('admin-mode-text');
  if(at)at.textContent=t(admin?'admin_state_desc_on':'admin_state_desc_off');

  var sections=adminSections();
  var totalBuiltin=0,totalCustom=0;
  sections.forEach(function(x){totalBuiltin+=x.builtin;totalCustom+=x.custom;});

  /* 侧栏自定义条目计数 */
  var cb=document.getElementById('adm-content-badge');
  if(cb)cb.textContent=String(totalCustom);

  /* 1) 总览面板 */
  var ov=document.getElementById('admin-overview');
  if(ov){
    ov.innerHTML='<div class="adm-metrics">'+
      '<div class="adm-metric"><div class="mv">'+totalBuiltin+'</div><div class="ml">'+esc(t('admin_builtin'))+'</div></div>'+
      '<div class="adm-metric"><div class="mv">'+totalCustom+'</div><div class="ml">'+esc(t('admin_custom'))+'</div></div>'+
      '<div class="adm-metric"><div class="mv">'+(totalBuiltin+totalCustom)+'</div><div class="ml">'+esc(t('admin_total'))+'</div></div>'+
      '</div><div class="admin-grid">'+sections.map(function(x){
        return '<button class="admin-tile" data-act="adm-jump" data-view="'+x.view+'">'+
          '<span class="at-name">'+esc(x.label)+'</span>'+
          '<span class="at-nums"><b>'+x.builtin+'</b><i>'+esc(t('admin_builtin'))+'</i><b>'+x.custom+'</b><i>'+esc(t('admin_custom'))+'</i></span>'+
          '</button>';
      }).join('')+'</div>';
  }
  var qk=document.getElementById('adm-quick');
  if(qk)qk.innerHTML=
    '<button data-act="adm-tab" data-tab="content">'+esc(t('adm_tab_content'))+'</button>'+
    '<button data-act="adm-tab" data-tab="search">'+esc(t('adm_tab_search'))+'</button>'+
    '<button data-act="adm-tab" data-tab="health">'+esc(t('adm_tab_health'))+'</button>'+
    '<button data-act="adm-tab" data-tab="backup">'+esc(t('adm_tab_backup'))+'</button>';

  /* 2) 内容管理面板：表格化 + 筛选 + 编辑/启停/删除 */
  var fv=document.getElementById('adm-filter-view');
  if(fv&&!fv.dataset.ready){
    fv.innerHTML='<option value="">'+esc(t('adm_filter_all'))+'</option>'+sections.filter(function(x){return adminRaw(x.view);}).map(function(x){
      return '<option value="'+x.view+'">'+esc(x.label)+'</option>';
    }).join('');
    fv.dataset.ready='1';
  }
  renderAdminContent();

  /* 3) 检索结果 */
  var si=document.getElementById('admin-search-input');
  if(si&&si.value.trim())renderAdminSearch();else{
    var sr=document.getElementById('admin-search-results');
    if(sr)sr.innerHTML='<div class="admin-hint">'+esc(t('admin_search_hint'))+'</div>';
  }

  /* 4) 靓号设置 */
  var fb=document.getElementById('admin-fancy-manage');
  if(fb){
    var f=getFancy(),dis=admin?'':' disabled';
    fb.innerHTML='<div class="adm-field"><label>'+esc(t('admin_fancy_numbers'))+'</label>'+
      '<textarea id="admin-fancy-numbers" rows="4"'+dis+' placeholder="'+esc(t('admin_fancy_ph'))+'">'+esc(f.numbers.join('\n'))+'</textarea></div>'+
      '<div class="adm-field"><label>'+esc(t('admin_fancy_intro'))+'</label>'+
      '<textarea id="admin-fancy-intro" rows="2"'+dis+'>'+esc(f.intro)+'</textarea></div>'+
      '<div class="adm-field"><label>'+esc(t('admin_fancy_note'))+'</label>'+
      '<textarea id="admin-fancy-note" rows="2"'+dis+'>'+esc(f.note)+'</textarea></div>'+
      '<div class="adm-preview"><div class="adm-preview-label">'+esc(t('admin_fancy_preview'))+'</div><div class="fancy-chips">'+f.numbers.map(function(n){
        return '<span class="fancy-chip'+(n.length<6?' short':'')+'">'+esc(n)+'</span>';
      }).join('')+'</div></div>'+
      (admin?'<button class="adm-btn primary" data-act="admin-fancy-save" style="margin-top:14px">'+esc(t('admin_fancy_save'))+'</button>':'');
  }

  /* 5) 用户注册面板 */
  renderAdminUsers();
}
function renderAdminContent(){
  var box=document.getElementById('admin-custom-manage');
  if(!box)return;
  var admin=isAdminMode();
  var fv=document.getElementById('adm-filter-view'),fs=document.getElementById('adm-filter-state'),fq=document.getElementById('adm-filter-q');
  var view=fv?fv.value:'',state=fs?fs.value:'',q=fq?fq.value.trim().toLowerCase():'';
  var sections=adminSections().filter(function(x){return adminRaw(x.view)&&(!view||x.view===view);});
  var rows=[];
  sections.forEach(function(sec){
    sec.getter().forEach(function(o){
      var disabled=o.disabled===true||o.statusTag==='hidden';
      if(state==='on'&&disabled)return;
      if(state==='off'&&!disabled)return;
      var nm=sec.name(o),u=String(o.url||o.repo||o.sourceUrl||'');
      if(q&&(nm+' '+u+' '+(o.desc||'')).toLowerCase().indexOf(q)<0)return;
      rows.push({view:sec.view,label:sec.label,id:String(o.id||''),name:nm,url:u,disabled:disabled,item:o});
    });
  });
  if(!rows.length){box.innerHTML='<tr><td colspan="6"><div class="adm-empty"><b>'+esc(t('adm_no_items'))+'</b>'+esc(t('admin_custom_empty'))+'</div></td></tr>';return;}
  box.innerHTML=rows.map(function(r){
    var link=r.url&&/^https?:\/\//.test(r.url)?'<a class="ag-link" href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">↗</a>':'—';
    return '<tr>'+
      '<td class="adm-ck">'+(admin?'<input type="checkbox" class="adm-row-ck" data-view="'+r.view+'" data-id="'+esc(r.id)+'">':'')+'</td>'+
      '<td><span class="adm-cell-name" title="'+esc(r.name)+'">'+esc(r.name)+'</span></td>'+
      '<td><span class="adm-tag">'+esc(r.label)+'</span></td>'+
      '<td><span class="adm-tag '+(r.disabled?'off':'on')+'">'+esc(t(r.disabled?'adm_state_off':'adm_state_on'))+'</span></td>'+
      '<td>'+link+'</td>'+
      '<td><div class="adm-ops">'+
        '<button class="adm-btn sm" data-act="adm-locate" data-view="'+r.view+'" data-name="'+esc(r.name)+'">'+esc(t('admin_locate'))+'</button>'+
        (admin?'<button class="adm-btn sm" data-act="adm-edit" data-view="'+r.view+'" data-id="'+esc(r.id)+'">'+esc(t('adm_edit'))+'</button>'+
        '<button class="adm-btn sm" data-act="adm-toggle" data-view="'+r.view+'" data-id="'+esc(r.id)+'">'+esc(t(r.disabled?'adm_enable':'adm_disable'))+'</button>'+
        '<button class="adm-btn sm danger" data-act="adm-del" data-view="'+r.view+'" data-id="'+esc(r.id)+'">'+esc(t('del'))+'</button>':'')+
      '</div></td></tr>';
  }).join('');
}
function openAdminEdit(view,id){
  if(!isAdminMode()){toast(t('toast_admin_only'));return;}
  var raw=adminRaw(view);
  if(!raw)return;
  var list=raw.getter(),item=list.filter(function(o){return String(o.id)===String(id);})[0];
  if(!item){toast(t('toast_deleted'));return;}
  var fields=Object.keys(item).filter(function(k){return typeof item[k]==='string'||typeof item[k]==='number'||Array.isArray(item[k]);});
  var body='<div class="adm-edit-grid" data-view="'+view+'" data-id="'+esc(id)+'">'+fields.map(function(k){
    var val=Array.isArray(item[k])?item[k].join('，'):String(item[k]==null?'':item[k]);
    var wide=/desc|notes|steps|safety|url/i.test(k);
    return '<div class="field'+(wide?' wide':'')+'"><label>'+esc(k)+'</label>'+
      (wide?'<textarea data-k="'+esc(k)+'" rows="2">'+esc(val)+'</textarea>':'<input data-k="'+esc(k)+'" value="'+esc(val)+'">')+'</div>';
  }).join('')+'</div>';
  var foot='<button class="btn" data-act="close-modal">'+esc(t('modal_cancel'))+'</button><button class="btn primary" data-act="adm-save-edit">'+esc(t('adm_save'))+'</button>';
  openModal(t('adm_edit')+' · '+(item.title||item.name||id),body,foot);
}
function saveAdminEdit(){
  if(!isAdminMode()){toast(t('toast_admin_only'));return;}
  var grid=document.querySelector('.adm-edit-grid');
  if(!grid)return;
  var view=grid.dataset.view,id=grid.dataset.id,raw=adminRaw(view);
  if(!raw)return;
  var list=raw.getter(),idx=-1;
  list.forEach(function(o,i){if(String(o.id)===String(id))idx=i;});
  if(idx<0)return;
  Array.prototype.forEach.call(grid.querySelectorAll('[data-k]'),function(el){
    var k=el.dataset.k,old=list[idx][k],v=el.value;
    if(Array.isArray(old))list[idx][k]=v.split(/[，,\n]/).map(function(x){return x.trim();}).filter(Boolean);
    else if(typeof old==='number')list[idx][k]=Number(v)||0;
    else list[idx][k]=v;
  });
  list[idx].updatedAt=new Date().toISOString();
  save(raw.key,list);closeModal();toast(t('adm_saved'));render();
}
function adminDelFor(view,id){
  if(!isAdminMode()){toast(t('toast_admin_only'));return;}
  var raw=adminRaw(view);if(!raw){toast(t('toast_admin_only'));return;}
  var arr=raw.getter();
  if(!arr.some(function(o){return String(o.id)===String(id);})){toast(t('toast_deleted'));return;}
  if(!confirm(t('confirm_del_custom')))return;
  save(raw.key,arr.filter(function(o){return String(o.id)!==String(id);}));
  toast(t('toast_deleted'));render();
}
function adminToggleItem(view,id){
  if(!isAdminMode()){toast(t('toast_admin_only'));return;}
  var raw=adminRaw(view);if(!raw)return;
  var arr=raw.getter();
  arr.forEach(function(o){if(String(o.id)===String(id))o.disabled=!o.disabled;});
  save(raw.key,arr);toast(t('adm_toggled'));render();
}
function adminBatchDel(){
  if(!isAdminMode()){toast(t('toast_admin_only'));return;}
  var cks=document.querySelectorAll('.adm-row-ck:checked');
  if(!cks.length){toast(t('adm_select_first'));return;}
  if(!confirm(t('adm_confirm_batch').replace('{n}',String(cks.length))))return;
  var byView={};
  Array.prototype.forEach.call(cks,function(c){var v=c.dataset.view;if(!byView[v])byView[v]=[];byView[v].push(String(c.dataset.id));});
  Object.keys(byView).forEach(function(v){
    var raw=adminRaw(v);if(!raw)return;
    save(raw.key,raw.getter().filter(function(o){return byView[v].indexOf(String(o.id))<0;}));
  });
  toast(t('toast_deleted'));render();
}
function adminAdd(){
  if(!isAdminMode()){toast(t('toast_admin_only'));return;}
  var sel=document.getElementById('adm-filter-view'),v=sel?sel.value:'';
  var map={offers:'add-custom',resources:'add-custom',skills:'add-custom',tutorials:'add-custom',projects:'add-project',airdrop:'add-airdrop'};
  if(v==='skills'){openSkillModal();return;}
  if(v==='tutorials'){openTutorialModal();return;}
  if(v==='projects'){openProjectModal();return;}
  if(v==='airdrop'){openAirdropModal();return;}
  if(v==='resources'){openCustomModal('resource');return;}
  openCustomModal('token');
}
/* 注册时间格式化：ISO 字符串 -> YYYY-MM-DD HH:mm */
function fmtRegTime(iso){
  if(!iso)return '—';
  var d=new Date(iso);
  if(isNaN(d.getTime()))return String(iso);
  var p=function(n){return String(n).padStart(2,'0');};
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
}
/* 用户注册面板：展示本机已注册用户的昵称、邮箱、注册时间，支持搜索与删除 */
var adminUsersQuery='';
var adminUsersCloud=null;   /* 云端注册数据缓存 */
function renderAdminUsers(){
  var list=document.getElementById('admin-users-list');
  if(!list)return;
  /* 搜索框绑定（静态元素，仅绑定一次） */
  var si=document.getElementById('adm-users-search');
  if(si&&!si.dataset.bound){
    si.dataset.bound='1';
    si.addEventListener('input',function(){adminUsersQuery=si.value.trim().toLowerCase();renderAdminUsers();});
  }
  /* 先以本地数据即时渲染，再异步拉取云端覆盖 */
  renderAdminUsersRows(getLocalAccounts());
  cloudFetchRegUsers().then(function(rows){
    adminUsersCloud=rows.map(function(r){return {name:r.name,email:r.email,createdAt:r.created_at,source:r.source};});
    renderAdminUsersRows(adminUsersCloud);
  }).catch(function(){/* 云端不可用，保持本地展示 */});
}
function renderAdminUsersRows(accounts){
  var list=document.getElementById('admin-users-list');
  if(!list)return;
  /* 侧栏计数徽标 */
  var bd=document.getElementById('adm-users-badge');
  if(bd)bd.textContent=String(accounts.length);
  /* 统计指标 */
  var cn=document.getElementById('adm-users-count');
  if(cn)cn.textContent=String(accounts.length);
  var lt=document.getElementById('adm-users-latest');
  if(lt){
    var sorted=accounts.slice().sort(function(a,b){return String(b.createdAt||'').localeCompare(String(a.createdAt||''));});
    lt.textContent=sorted.length&&sorted[0].createdAt?fmtRegTime(sorted[0].createdAt):'—';
  }
  var q=adminUsersQuery;
  var rows=accounts.filter(function(a){
    var blob=(String(a.name||'')+' '+String(a.email||'')).toLowerCase();
    return !q||blob.indexOf(q)>=0;
  }).sort(function(a,b){return String(b.createdAt||'').localeCompare(String(a.createdAt||''));});
  if(!rows.length){
    list.innerHTML='<tr><td colspan="4"><div class="adm-empty"><b>'+esc(t('adm_users_empty'))+'</b></div></td></tr>';
    return;
  }
  var admin=isAdminMode();
  list.innerHTML=rows.map(function(a){
    return '<tr>'+
      '<td class="adm-cell-name" title="'+esc(a.name||'')+'">'+esc(a.name||'—')+'</td>'+
      '<td>'+esc(a.email||'—')+'</td>'+
      '<td>'+esc(fmtRegTime(a.createdAt))+'</td>'+
      '<td><div class="adm-ops">'+(admin?'<button type="button" class="adm-btn sm danger" data-act="adm-user-del" data-email="'+esc(a.email||'')+'">'+esc(t('adm_users_del'))+'</button>':'—')+'</div></td>'+
      '</tr>';
  }).join('');
}
function adminDelUser(email){
  if(!isAdminMode()){toast(t('toast_admin_only'));return;}
  if(!confirm(t('adm_users_del_confirm')))return;
  /* 本地删除 */
  var accounts=getLocalAccounts().filter(function(a){return String(a.email||'')!==String(email);});
  saveLocalAccounts(accounts);
  /* 云端删除：成功或失败都刷新界面，失败时从缓存移除保证一致 */
  cloudDelRegUser(email).catch(function(){
    if(adminUsersCloud){
      adminUsersCloud=adminUsersCloud.filter(function(a){return String(a.email||'')!==String(email);});
    }
  }).then(function(){
    toast(t('adm_users_del_done'));
    render();
  });
}
function renderAdminSearch(){
  var box=document.getElementById('admin-search-results');
  var input=document.getElementById('admin-search-input');
  if(!box||!input)return;
  var q=input.value.trim().toLowerCase();
  if(!q){box.innerHTML='<div class="admin-hint">'+esc(t('admin_search_hint'))+'</div>';return;}
  var hits=[];
  adminData().forEach(function(sec){
    sec.rows.forEach(function(o){
      var nm=sec.name(o),ds=sec.desc(o);
      var tags=(o.tags||[]).join(' ');
      var blob=(nm+' '+ds+' '+tags+' '+String(o.url||'')+' '+String(o.fullName||'')+' '+String(o.provider||'')).toLowerCase();
      if(blob.indexOf(q)>=0)hits.push({view:sec.view,label:sec.label,name:nm,desc:ds,id:o.id});
    });
  });
  if(!hits.length){box.innerHTML='<div class="tw-empty"><div class="e-icon">🔍</div><div class="e-text">'+esc(t('admin_search_none'))+'</div></div>';return;}
  var max=hits.length>200?200:hits.length;
  box.innerHTML='<div class="admin-hit-count">'+esc(t('admin_search_found'))+' '+hits.length+(hits.length>max?'（'+max+'）':'')+'</div>'+
    hits.slice(0,max).map(function(h){
      return '<div class="ag-row"><span class="ag-badge">'+esc(h.label)+'</span>'+
        '<span class="ag-title" title="'+esc(h.name)+'">'+esc(h.name)+(h.desc?'<i>'+esc(String(h.desc).slice(0,80))+'</i>':'')+'</span>'+
        '<button class="tw-btn tw-btn-outline tw-btn-sm" data-act="admin-goto" data-view="'+h.view+'" data-name="'+esc(h.name)+'">'+esc(t('admin_locate'))+'</button></div>';
    }).join('');
}
function adminHealthRun(){
  var box=document.getElementById('admin-health-results');
  if(!box)return;
  box.innerHTML='<div class="admin-hint">'+esc(t('admin_health_running'))+'</div>';
  setTimeout(function(){
    var ids={},dups=[],badUrl=[],missing=[];
    adminData().forEach(function(sec){
      sec.rows.forEach(function(o){
        var id=o.id?String(o.id):'';
        if(id){if(ids[id])dups.push(id+' · '+sec.name(o));else ids[id]=sec.label;}
        var u=String(o.url||o.repo||o.sourceUrl||'');
        if(u&&!/^https?:\/\//i.test(u))badUrl.push(sec.label+' · '+sec.name(o));
        if(!sec.name(o)||!u)missing.push(sec.label+' · '+(sec.name(o)||o.id||'?'));
      });
    });
    function uniq(a){var s={},r=[];a.forEach(function(x){if(!s[x]){s[x]=1;r.push(x);}});return r;}
    dups=uniq(dups);badUrl=uniq(badUrl);missing=uniq(missing);
    var total=dups.length+badUrl.length+missing.length;
    if(!total){box.innerHTML='<div class="admin-ok">✓ '+esc(t('admin_health_ok'))+'</div>';return;}
    function block(title,arr){if(!arr.length)return '';return '<div class="admin-group"><div class="ag-head"><span>'+esc(title)+'</span><span class="ag-count">'+arr.length+'</span></div>'+arr.slice(0,40).map(function(x){return '<div class="ag-row"><span class="ag-title">'+esc(x)+'</span></div>';}).join('')+'</div>';}
    box.innerHTML='<div class="admin-warn">'+esc(t('admin_health_found'))+' '+total+'</div>'+
      block(t('admin_health_dup'),dups)+block(t('admin_health_url'),badUrl)+block(t('admin_health_missing'),missing);
  },80);
}
function adminGoto(view,name){
  if(!TITLES[view])return;
  setView(view);
  if(name){
    var map={offers:'search',resources:'res-search',github:'gh-search',skills:'sk-search',tutorials:'tu-search',monetization:'mo-search',news:'news-search',projects:'projects-search',airdrop:'airdrop-search'};
    var inp=document.getElementById(map[view]||'');
    if(inp){inp.value=name;inp.dispatchEvent(new Event('input',{bubbles:true}));}
  }
}

function normalizeButtons(root){
  Array.prototype.forEach.call((root||document).querySelectorAll('button:not([type])'),function(b){b.setAttribute('type','button');});
}
/* 静态按钮在脚本执行时即完成归一化，动态按钮在 render / openModal 后补齐 */
normalizeButtons(document);
/* 筛选 / 搜索等局部重绘不经过 render()，用观察器兜底保证所有按钮 type=button */
if(window.MutationObserver){
  new MutationObserver(function(ms){
    for(var i=0;i<ms.length;i++){
      var ns=ms[i].addedNodes;
      for(var j=0;j<ns.length;j++){
        var n=ns[j];
        if(!n||n.nodeType!==1)continue;
        if(n.matches&&n.matches('button:not([type])'))n.setAttribute('type','button');
        normalizeButtons(n);
      }
    }
  }).observe(document.documentElement,{childList:true,subtree:true});
}
/* ============ 留存功能：回访提示 / 到期预警 / 我的清单 / 场景预设 ============ */
var activePreset='', favoritesFilter='all', visitBaseline='';
function todayStr(){var d=new Date(),p=function(n){return String(n).padStart(2,'0');};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
function getFavs(){var v=load(K_FAVS,{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
function saveFavs(v){save(K_FAVS,v||{});}
function favKeyOf(o,board){return (board==='res'?'res:':'offer:')+String(o.id||o.provider||'');}
function findFavItem(key){
  var os=(DATA.offers||[]).concat(getCustom()), rs=(DATA.resources||[]).concat(getCustomRes());
  for(var i=0;i<os.length;i++){if('offer:'+String(os[i].id)===key)return {item:os[i],board:'offers'};}
  for(var j=0;j<rs.length;j++){if('res:'+String(rs[j].id)===key)return {item:rs[j],board:'resources'};}
  return null;
}
function favChipHtml(o,key){
  var f=getFavs()[key], on=!!f;
  return '<button type="button" class="btn sm fav-btn'+(on?' fav-on':'')+'" data-act="fav" data-fav="'+esc(key)+'" aria-pressed="'+(on?'true':'false')+'" title="'+esc(t(on?'ret_fav_del':'ret_fav_add'))+'">'+(on?'★':'☆')+'</button>';
}
function lastVisitDate(){try{return localStorage.getItem(K_VISIT)||'';}catch(e){return '';}}
var K_SUB_DONE='tw_sub_confirm_v1';
function subConfirmedAt(){try{return localStorage.getItem(K_SUB_DONE)||'';}catch(e){return '';}}
function markSubDone(){try{localStorage.setItem(K_SUB_DONE,String(Date.now()));}catch(e){}}
function markVisit(){try{localStorage.setItem(K_VISIT,todayStr());}catch(e){}}
function updatedSince(dstr){
  var fields={offers:'discoveredAt',resources:'discoveredAt',githubTrending:'discoveredAt',skills:'discoveredAt',tutorials:'discoveredAt',monetization:'discoveredAt',news:'date',projects:'addedAt',airdrops:'addedAt'};
  var base=dstr||todayStr(), n=0;
  Object.keys(fields).forEach(function(k){
    (DATA[k]||[]).forEach(function(it){
      var v=String((it&&it[fields[k]])||'').slice(0,10);
      if(v&&v>=base)n++;
    });
  });
  return n;
}
function endingSoonCount(){
  var items=(DATA.offers||[]).concat(getCustom()).concat(DATA.resources||[]).concat(getCustomRes());
  var n=0;
  items.forEach(function(o){var d=daysLeft(o.deadline);if(d!==null&&d>=0&&d<=7&&!isExpired(o))n++;});
  (DATA.airdrops||[]).forEach(function(a){var d=daysLeft(a.deadline);if(d!==null&&d>=0&&d<=7)n++;});
  return n;
}
function renderDailyBanner(){
  var el=document.getElementById('daily-banner');if(!el)return;
  var last=lastVisitDate()||todayStr(), upd=updatedSince(last), end=endingSoonCount();
  visitBaseline=last;
  var hadVisit=!!lastVisitDate();
  var txt=hadVisit?t('ret_banner_new').replace('{n}',upd):t('ret_banner_first').replace('{n}',upd);
  el.innerHTML=
    (upd?'<div class="db-card"><div class="db-txt">'+txt+'</div><button type="button" class="btn sm" data-act="db-updated">'+esc(t('ret_btn_updated'))+'</button></div>':'')+
    (end?'<div class="db-card warn"><div class="db-txt">'+t('ret_banner_ending').replace('{n}',end)+'</div><button type="button" class="btn sm" data-act="db-ending">'+esc(t('ret_btn_ending'))+'</button></div>':'')+
    '<div class="db-card"><div class="db-txt">'+esc(t('ret_sub_desc'))+'</div>'+
    (subConfirmedAt()?'<span class="chip ok">'+esc(t('ret_sub_done'))+'</span>':'<button type="button" class="btn sm" data-act="subscribe">'+esc(t('ret_sub_btn'))+'</button>')+
    '</div>';
  markVisit();
}
var PRESETS=[
  {k:'',label:'ret_preset_all'},
  {k:'fast',label:'ret_preset_fast'},
  {k:'nocard',label:'ret_preset_nocard'},
  {k:'cn',label:'ret_preset_cn'},
  {k:'daily',label:'ret_preset_daily'},
  {k:'updated',label:'ret_preset_new'}
];
function presetMatch(o,k){
  var parts=[o.claimMethod,o.quota,o.requirements,o.tags,publicNotes(o.notes)];
  var txt=parts.map(function(x){return Array.isArray(x)?x.join(' '):String(x||'');}).join(' ');
  var region=String(o.region||''), cad=String(o.cadence||'');
  if(k==='fast')return /免信用卡|免绑卡|无需信用卡|无需绑卡|免卡|注册即领|注册即得/.test(txt);
  if(k==='nocard')return /免信用卡|免绑卡|无需信用卡|无需绑卡|免卡|不绑卡/.test(txt);
  if(k==='cn')return region.indexOf('国内')>=0;
  if(k==='daily')return /每日|每天|每\s*5\s*小时/.test(cad);
  if(k==='updated'){var d=String(o.discoveredAt||'').slice(0,10);return d>=(visitBaseline||todayStr());}
  return true;
}
function renderPresetRow(){
  var el=document.getElementById('preset-row');if(!el)return;
  el.innerHTML='<span class="plabel">'+esc(t('ret_preset_label'))+'</span>'+PRESETS.map(function(p){
    return '<button type="button" class="preset'+(activePreset===p.k?' on':'')+'" data-act="preset" data-preset="'+esc(p.k)+'">'+esc(t(p.label))+'</button>';
  }).join('');
}
function renderFavorites(){
  var box=document.getElementById('fav-cards'), tabs=document.getElementById('fav-tabs'), sum=document.getElementById('fav-summary');
  if(!box)return;
  var favs=getFavs(), keys=Object.keys(favs), st=favoritesFilter||'all';
  var counts={todo:0,using:0,done:0};
  keys.forEach(function(k){var s=(favs[k]&&favs[k].state)||'todo';if(counts[s]!=null)counts[s]++;});
  if(sum)sum.innerHTML='<div class="fs-item"><b>'+keys.length+'</b>'+esc(t('ret_nav_fav'))+'</div>'+
    '<div class="fs-item"><b>'+counts.todo+'</b>'+esc(t('ret_fav_todo'))+'</div>'+
    '<div class="fs-item"><b>'+counts.using+'</b>'+esc(t('ret_fav_using'))+'</div>'+
    '<div class="fs-item"><b>'+counts.done+'</b>'+esc(t('ret_fav_done'))+'</div>';
  if(tabs)tabs.innerHTML=[['all',''],['todo','ret_fav_todo'],['using','ret_fav_using'],['done','ret_fav_done']].map(function(x){
    return '<button type="button" class="preset'+(st===x[0]?' on':'')+'" data-act="fav-tab" data-ftab="'+x[0]+'">'+esc(x[1]?t(x[1]):'全部')+'</button>';
  }).join('')+(keys.length?'<button type="button" class="preset" data-act="fav-clear">'+esc(t('ret_fav_clear'))+'</button>':'');
  var rows=[];
  keys.forEach(function(k){
    var f=favs[k]||{}, found=findFavItem(k);
    if(!found)return;
    if(st!=='all'&&((f.state||'todo')!==st))return;
    var o=found.item, exp=isExpired(o);
    rows.push('<div class="card fav-card'+(exp?' expired':'')+'" data-card-id="'+esc(o.id)+'">'+
      '<div class="card-top"><span class="provider">'+esc(o.provider||o.name||'')+'</span><span class="chip">'+(found.board==='resources'?esc(t('nav_resources')):esc(t('nav_offers')))+'</span>'+(exp?'<span class="chip expired">'+esc(t('chip_expired'))+'</span>':'')+'</div>'+
      '<div class="card-title">'+esc(o.title||o.name||'')+'</div>'+
      (o.quota?'<div class="quota">'+esc(o.quota)+'</div>':'')+
      (o.deadline?'<div class="meta"><span><b>'+esc(t('meta_deadline'))+'：</b>'+deadlineLabel(o)+'</span></div>':'')+
      '<div class="fav-state-bar">'+
        ['todo','using','done'].map(function(x){return '<button type="button" class="btn sm'+((f.state||'todo')===x?' on':'')+'" data-act="fav-state" data-fav="'+esc(k)+'" data-fstate="'+x+'">'+esc(t('ret_fav_'+x))+'</button>';}).join('')+
        (o.url&&!exp?'<button type="button" class="btn sm primary" data-act="fav-open" data-fav="'+esc(k)+'">'+esc(t('open_site'))+'</button>':'')+
        '<button type="button" class="btn sm" data-act="share-item" data-fav="'+esc(k)+'">'+esc(t('ret_share_item'))+'</button>'+
        '<button type="button" class="btn sm danger" data-act="fav" data-fav="'+esc(k)+'">'+esc(t('ret_fav_del'))+'</button>'+
      '</div></div>');
  });
  box.innerHTML=rows.length?rows.join(''):'<div class="empty">'+esc(t('ret_fav_empty'))+'</div>';
}
function render(){
  if(!window.TOKEN_WORKBENCH_DATA)loadWorkbenchData();
  renderStats();
  renderUpdTips();
  renderDailyBanner();
  renderPresetRow();
  var _navFav=document.getElementById('nav-fav');if(_navFav)_navFav.textContent=String(Object.keys(getFavs()).length);
  if(currentView==='offers')renderCards();
  if(currentView==='xiaodou'){xdInit();renderXiaodou();}
  if(currentView==='resources')renderResources();
  if(currentView==='github')renderGithub();
  if(currentView==='skills')renderSkills();
  if(currentView==='tutorials')renderTutorials();
  if(currentView==='monetization')renderMonetization();
  if(currentView==='news')renderNews();
  if(currentView==='projects')renderProjects();
  if(currentView==='airdrop')renderAirdrops();
  if(currentView==='profile')renderProfile();
  if(currentView==='favorites')renderFavorites();
  if(currentView==='records')renderRecords();
  if(currentView==='patrol')renderPatrol();
  if(currentView==='log')renderLog();
  if(currentView==='admin'){setAdminTab(adminTab);}
  normalizeButtons(document.getElementById('view-'+currentView));
  normalizeButtons(document.getElementById('modal-mask'));
}

/* ---------- 巡检中心 ---------- */
var PATROL_LINK_KEY='tw_patrol_links';       // 链接检测结果
var PATROL_SYNC_KEY='tw_patrol_sync_log';    // 本机记录的同步巡检
var PATROL_UPDATE_KEY='tw_patrol_update_log';// 本机记录的更新巡检
var patrolRunning=false;
function patrolStamp(){
  var d=new Date(),p=function(n){return String(n).padStart(2,'0');};
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());
}
function patrolAppendLog(key,text){
  var arr=load(key,[]);
  arr.unshift({time:patrolStamp(),text:text});
  save(key,arr.slice(0,50));
}
function renderPatrol(){
  var stats=document.getElementById('patrol-stats');
  var offers=(DATA.offers||[]).length+(getCustom().length);
  var resources=(DATA.resources||[]).length+(getCustomRes().length);
  var linkRes=load(PATROL_LINK_KEY,{items:{},time:null});
  var linkItems=Object.keys(linkRes.items||{});
  var badLinks=linkItems.filter(function(k){return linkRes.items[k].ok===false;}).length;
  stats.innerHTML=
    '<div class="stat"><b>'+(offers+resources)+'</b><span>'+esc(t('patrol_stat_total'))+'</span></div>'+
    '<div class="stat g"><b>'+offers+'</b><span>'+esc(t('patrol_stat_offers'))+'</span></div>'+
    '<div class="stat"><b>'+resources+'</b><span>'+esc(t('patrol_stat_resources'))+'</span></div>'+
    '<div class="stat w"><b>'+badLinks+'</b><span>'+esc(t('patrol_stat_bad'))+'</span></div>';

  // 模块一：同步巡检
  var syncLog=load(PATROL_SYNC_KEY,[]);
  setText('patrol-sync-last',syncLog.length?syncLog[0].time:(DATA.lastUpdated||'—'));
  setBadge('patrol-sync-badge','ok',t('patrol_badge_auto'));

  // 模块二：链接检测
  var lb=document.getElementById('patrol-link-badge');
  if(linkItems.length){setBadge('patrol-link-badge',badLinks?'warn':'ok',badLinks?t('patrol_badge_issue').replace('{n}',badLinks):t('patrol_badge_ok'));}
  else{setBadge('patrol-link-badge','',t('patrol_badge_none'));}
  renderPatrolLinks();

  // 模块三：更新巡检
  setText('patrol-update-next',DATA.nextCheck||t('patrol_update_daily'));
  setText('patrol-update-last',DATA.lastUpdated||'—');
  setBadge('patrol-update-badge','ok',t('patrol_badge_auto'));
  var logs=(DATA.updateLog||[]).slice().sort(function(a,b){return String(b.date).localeCompare(String(a.date));}).slice(0,4);
  var ulog=document.getElementById('patrol-update-log');
  if(logs.length){
    ulog.innerHTML=logs.map(function(l){return '<div class="patrol-log-row"><time>'+esc(l.date)+'</time><span>'+esc(String(l.summary||'').slice(0,120))+(String(l.summary||'').length>120?'…':'')+'</span></div>';}).join('');
  }else{ulog.innerHTML='<div class="patrol-log-row"><span>'+esc(t('patrol_update_none'))+'</span></div>';}
}
function setText(id,v){var e=document.getElementById(id);if(e)e.textContent=v;}
function setBadge(id,cls,v){var e=document.getElementById(id);if(e){e.className='patrol-badge'+(cls?' '+cls:'');e.textContent=v;}}
function patrolUrlHost(u){try{return new URL(u).hostname;}catch(e){return String(u||'').slice(0,40);}}
function renderPatrolLinks(){
  var box=document.getElementById('patrol-link-list');
  var res=load(PATROL_LINK_KEY,{items:{},time:null});
  var items=res.items||{},keys=Object.keys(items);
  if(!keys.length){box.innerHTML='<div class="patrol-empty">'+esc(t('patrol_link_empty'))+'</div>';return;}
  box.innerHTML='<div style="font-size:11px;color:var(--dim);margin-bottom:8px">'+esc(t('patrol_link_checked'))+': '+esc(res.time||'—')+' · '+keys.length+'</div>'+
    keys.map(function(k){
      var it=items[k];
      var cls=it.ok===true?'ok':(it.ok===false?'bad':'wait');
      var label=it.ok===true?t('patrol_state_ok'):(it.ok===false?t('patrol_state_bad'):t('patrol_state_wait'));
      return '<div class="patrol-link-row"><span class="pl-state '+cls+'">'+esc(label)+'</span>'+
        '<span class="pl-name" title="'+esc(it.name||k)+'">'+esc(it.name||k)+'</span>'+
        '<span class="pl-host">'+esc(patrolUrlHost(it.url||k))+'</span></div>';
    }).join('');
}
function patrolCollect(){
  var scope=(document.getElementById('patrol-link-scope')||{}).value||'offers';
  var list=[];
  if(scope==='offers'||scope==='all')list=list.concat(allOffers());
  if(scope==='resources'||scope==='all')list=list.concat((DATA.resources||[]).concat(getCustomRes()));
  var seen={},out=[];
  list.forEach(function(o){
    if(!o||!o.url||seen[o.url])return;
    seen[o.url]=1;
    out.push({key:o.id||o.url,name:o.provider||o.title||o.name||o.url,url:o.url});
  });
  return out;
}
function patrolRunLinks(){
  if(patrolRunning)return;
  var targets=patrolCollect();
  if(!targets.length){toast(t('patrol_no_targets'));return;}
  patrolRunning=true;
  var res=load(PATROL_LINK_KEY,{items:{},time:null});
  var items={};
  var prog=document.getElementById('patrol-link-progress');
  var done=0,bad=0;
  targets.forEach(function(x){items[x.key]={name:x.name,url:x.url,ok:null};});
  save(PATROL_LINK_KEY,{items:items,time:null});
  renderPatrolLinks();
  function finishOne(x,ok){
    items[x.key]={name:x.name,url:x.url,ok:ok};
    done++;if(!ok)bad++;
    if(prog)prog.textContent=done+' / '+targets.length;
    if(done%5===0||done===targets.length){
      save(PATROL_LINK_KEY,{items:items,time:patrolStamp()});
      renderPatrolLinks();
      var lb=document.getElementById('patrol-link-badge');
      if(lb){lb.className='patrol-badge '+(bad?'warn':'ok');lb.textContent=bad?t('patrol_badge_issue').replace('{n}',bad):t('patrol_badge_ok');}
    }
  }
  var i=0,CONC=6,LIMIT=9000;
  function next(){
    if(!patrolRunning)return;
    if(i>=targets.length){
      patrolRunning=false;
      save(PATROL_LINK_KEY,{items:items,time:patrolStamp()});
      renderPatrolLinks();
      patrolAppendLog(PATROL_UPDATE_KEY,t('patrol_link_done').replace('{n}',targets.length).replace('{b}',bad));
      toast(t('patrol_link_done').replace('{n}',targets.length).replace('{b}',bad));
      return;
    }
    var batch=[];
    while(i<targets.length&&batch.length<CONC)batch.push(targets[i++]);
    batch.forEach(function(x){
      var ctl=typeof AbortController!=='undefined'?new AbortController():null;
      var timer=setTimeout(function(){if(ctl)ctl.abort();},LIMIT);
      var u=x.url;
      // no-cors：只判断网络层可达（DNS/连接），无法读取 HTTP 状态码
      fetch(u,{mode:'no-cors',signal:ctl?ctl.signal:undefined,cache:'no-store'})
        .then(function(){clearTimeout(timer);finishOne(x,true);})
        .catch(function(){clearTimeout(timer);finishOne(x,false);});
    });
    setTimeout(next,150);
  }
  next();
}
function patrolStopLinks(){
  patrolRunning=false;
  var prog=document.getElementById('patrol-link-progress');
  if(prog)prog.textContent=t('patrol_stopped');
  toast(t('patrol_stopped'));
}
function patrolInstruction(kind){
  if(kind==='sync'){
    return '请对神机工作台项目「C:/Users/Administrator/WorkBuddy/2026-11-23-13-27-31/token-workbench」执行一次同步巡检：\n'+
      '1. 若 git push 失败，先运行 C:/Users/Administrator/WorkBuddy/2026-11-23-13-27-31/switch-git-proxy.py 自动探测可用代理并更新 git 配置。\n'+
      '2. 检查 git status，若有未提交改动，执行 git add -A + 中文消息的 git commit，再 git push origin main。\n'+
      '3. 推送成功后，用 sites deploy 重新发布线上版本（directory 指向 token-workbench，复用现有链接），并抓取线上页面验证。\n'+
      '4. 汇报本地改动数、提交号与线上验证结果。';
  }
  return '请对神机工作台执行一次每日数据更新巡检：\n'+
    '1. 全网搜索当天新增的免费 Token 活动、免费服务器/域名资源、GitHub 热门项目、Agent Skill、AI 教程与变现赛道资源。\n'+
    '2. 与 token-workbench/index.html 中 window.TOKEN_WORKBENCH_DATA 的现有条目对比去重，把新增项按对应分类补入，把已过期项标记 expired 并补充替代项。\n'+
    '3. 更新 lastUpdated 字段，并在 updateLog 追加一条本次巡检摘要。\n'+
    '4. 验证 JSON 有效后，git commit + push origin main，并用 sites deploy 重新发布线上，抓取验证。';
}
function patrolShowSyncLog(){
  var arr=load(PATROL_SYNC_KEY,[]);
  var body=arr.length?arr.map(function(l){return '<div class="patrol-log-row"><time>'+esc(l.time)+'</time><span>'+esc(l.text)+'</span></div>';}).join(''):'<div class="patrol-empty">'+esc(t('patrol_no_records'))+'</div>';
  openModal(t('patrol_btn_history'),body,'<button class="btn" data-act="close-modal">'+esc(t('modal_cancel')||'关闭')+'</button>');
}

/* ---------- 弹窗 ---------- */
function openModal(title,body,foot){
  document.getElementById('modal-title').textContent=title;
  document.getElementById('modal-body').innerHTML=body;
  document.getElementById('modal-foot').innerHTML=foot;
  normalizeButtons(document.getElementById('modal-mask'));
  document.getElementById('modal-mask').classList.add('show');
}
function closeModal(){document.getElementById('modal-mask').classList.remove('show');}
function openShareModal(link){
  var url=link||SHARE_URL;
  var body='<div class="share-modal">'+
    '<div class="share-qr-box"><img src="'+shareQrUrl()+'" alt="Share QR"></div>'+
    '<p class="share-desc">'+esc(t('share_desc'))+'</p>'+
    '<div class="share-link-row"><input id="share-link-input" readonly value="'+esc(url)+'" aria-label="share link"></div>'+
    '<div class="share-actions">'+
      '<button class="btn primary" data-act="share-copy">'+esc(t('share_copy'))+'</button>'+
      '<button class="btn" data-act="share-view">'+esc(t('ret_share_view'))+'</button>'+
      '<button class="btn" data-act="share-download">'+esc(t('share_download'))+'</button>'+
      '<button class="btn" data-act="subscribe">'+esc(t('ret_sub_btn'))+'</button>'+
    '</div></div>';
  openModal(t('share_title'),body,'<button class="btn" data-act="close-modal">'+esc(t('contact_close'))+'</button>');
}
function openAuditView(){
  var rows=[];
  var now=Date.now();
  var soonMs=7*24*3600*1000;
  var boards=[
    {k:'offers',n:t('nav_offers'),get:function(){return allOffers();}},
    {k:'resources',n:t('nav_resources'),get:function(){return allOffers();}},
    {k:'githubTrending',n:t('nav_github'),get:function(){return (DATA.githubTrending||[]).concat(getCustomProjects());}},
    {k:'skills',n:t('nav_skills'),get:function(){return allSkills();}},
    {k:'tutorials',n:t('nav_tutorials'),get:function(){return allTutorials();}},
    {k:'monetization',n:t('nav_monetization'),get:function(){return (DATA.monetization||[]);}},
    {k:'news',n:t('nav_news'),get:function(){return (DATA.news||[]);}},
    {k:'projects',n:t('nav_projects'),get:function(){return allProjects();}},
    {k:'airdrops',n:t('nav_airdrop'),get:function(){return allAirdrops();}}
  ];
  boards.forEach(function(b){
    try{
      var list=b.get()||[];
      list.forEach(function(it){
        var itm=it.item||it;
        if(!itm||!itm.id)return;
        var when=String(itm.deadline||'');
        var flags=[];
        if(when){
          var dleft=daysLeft(when);
          if(dleft!==null){
            if(dleft<0)flags.push(t('audit_expired'));
            else if(dleft<=7)flags.push(t('audit_soon'));
          }
        }
        if(!itm.img&&!itm.cover)flags.push(t('audit_no_img'));
        if(!itm.url)flags.push(t('audit_no_link'));
        if(flags.length){rows.push({board:b.n,id:itm.id,title:itm.title||itm.name||'',flags:flags});}
      });
    }catch(e){}
  });
  rows.sort(function(a,b){return b.flags.length-a.flags.length;});
  var body='<div class="audit-head"><p class="share-desc">'+esc(t('audit_desc'))+'</p>'+
    '<button class="btn sm" data-act="audit">'+esc(t('audit_refresh'))+'</button></div>'+
    '<div class="audit-total">'+esc(t('audit_total'))+' <b>'+rows.length+'</b> 条</div>';
  if(!rows.length){
    body+='<p class="share-desc">'+esc(t('audit_empty'))+'</p>';
  }else{
    body+='<div class="audit-list">';
    rows.slice(0,80).forEach(function(r){
      body+='<div class="audit-row"><div class="audit-t"><span class="board-tag">'+esc(r.board)+'</span>'+esc(r.title)+'</div>'+
        '<div class="audit-flags">'+r.flags.map(function(f){return '<span class="chip warn">'+esc(f)+'</span>';}).join('')+'</div></div>';
    });
    body+='</div>';
  }
  openModal(t('audit_title'),body,'<button class="btn" data-act="close-modal">'+esc(t('contact_close'))+'</button>');
}

function openSubscribeModal(){
  var rssUrl=SHARE_URL+'feed.xml', icsUrl=SHARE_URL+'shenji-daily.ics';
  var body='<div class="share-modal">'+
    '<p class="share-desc">'+esc(t('ret_sub_desc'))+'</p>'+
    '<div class="share-link-row"><input id="sub-rss-input" readonly value="'+esc(rssUrl)+'" aria-label="RSS URL"></div>'+
    '<div class="share-actions">'+
      '<button class="btn primary" data-act="sub-copy-rss">'+esc(t('ret_sub_rss'))+'</button>'+
      '<button class="btn" data-act="sub-ics">'+esc(t('ret_sub_ics'))+'</button>'+
      '<button class="btn" data-act="sub-copy-ics">'+esc(t('ret_sub_ics_link'))+'</button>'+
    '</div>'+
    '<p class="share-desc" style="margin-top:6px">'+esc(t('ret_sub_hint'))+'</p>'+
    '<div class="share-link-row"><input id="sub-ics-input" readonly value="'+esc(icsUrl)+'" aria-label="Calendar subscription URL"></div>'+
    '<div class="sub-confirm" id="sub-confirm-box">'+
      '<span class="sub-mark" data-i18n="ret_sub_mark">订阅状态</span>'+
      '<span id="sub-confirm-state" class="'+(subConfirmedAt()?'on':'off')+'">'+esc(t(subConfirmedAt()?'ret_sub_done':'ret_sub_nav'))+'</span>'+
    '</div>'+
    '<p class="share-desc" id="sub-confirm-hint">'+esc(t(subConfirmedAt()?'ret_sub_confirmed_hint':'ret_sub_re_hint'))+'</p>'+
    '<button class="btn primary" data-act="sub-confirm">'+esc(t('ret_sub_confirm_btn'))+'</button>'+
    '</div>';
  openModal(t('ret_sub_title'),body,'<button class="btn" data-act="close-modal">'+esc(t('contact_close'))+'</button>');
}
function openRecordModal(id){
  var o=findOffer(id); if(!o)return;
  var r=getRecords()[id]||{};
  var body='<div style="font-size:12px;color:var(--muted);margin-bottom:16px">'+esc(o.provider)+' · '+esc(o.title)+'</div>'+
    '<div class="form-grid">'+
    '<div class="field"><label>'+esc(t('rec_status'))+'</label><select id="r-status"><option value="pending">'+esc(t('st_pending'))+'</option><option value="progress">'+esc(t('st_progress'))+'</option><option value="registered">'+esc(t('st_registered'))+' ✓</option><option value="failed">'+esc(t('st_failed'))+'</option></select></div>'+
    '<div class="field"><label>'+esc(t('rec_account'))+'</label><input id="r-account" value="'+esc(r.account||'')+'" placeholder="'+esc(t('rec_account_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('rec_apikey'))+'</label><input id="r-key" value="'+esc(r.apiKey||'')+'" placeholder="'+esc(t('rec_apikey_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('rec_baseurl'))+'</label><input id="r-base" value="'+esc(r.baseUrl||'')+'" placeholder="'+esc(t('rec_baseurl_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('rec_quota'))+'</label><input id="r-quota" value="'+esc(r.quotaClaimed||'')+'" placeholder="'+esc(t('rec_quota_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('rec_date'))+'</label><input id="r-date" type="date" value="'+esc(r.registeredAt||'')+'"></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('rec_doc'))+'</label><input id="r-doc" value="'+esc(r.docLink||'')+'" placeholder="'+esc(t('rec_doc_ph'))+'"></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('rec_notes'))+'</label><textarea id="r-notes" placeholder="'+esc(t('rec_notes_ph'))+'">'+esc(r.notes||'')+'</textarea></div>'+
    '</div>';
  var foot='<button class="btn" data-act="close-modal">'+esc(t('modal_cancel'))+'</button><button class="btn primary" data-act="save-record" data-id="'+esc(id)+'">'+esc(t('save_record'))+'</button>';
  openModal(t('record_title'),body,foot);
  document.getElementById('r-status').value=r.status||'pending';
}
function openTutorialModal(){
  var cats={};allTutorials().forEach(function(x){if(x.category)cats[x.category]=1;});
  var catOpts=Object.keys(cats).sort(function(a,b){return String(a).localeCompare(String(b),'zh');}).map(function(c){return '<option>'+esc(c)+'</option>';}).join('');
  var body='<div class="form-grid">'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('t_title'))+'</label><input id="t-title" placeholder="'+esc(t('t_title_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('t_cat'))+'</label><select id="t-cat">'+catOpts+'</select></div>'+
    '<div class="field"><label>'+esc(t('t_org'))+'</label><input id="t-org" placeholder="'+esc(t('t_org_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('t_level'))+'</label><select id="t-level"><option>'+esc(t('t_level_1'))+'</option><option>'+esc(t('t_level_2'))+'</option><option>'+esc(t('t_level_3'))+'</option><option>'+esc(t('t_level_4'))+'</option></select></div>'+
    '<div class="field"><label>'+esc(t('t_format'))+'</label><select id="t-format"><option>'+esc(t('t_format_doc'))+'</option><option>'+esc(t('t_format_video'))+'</option><option>'+esc(t('t_format_doc2'))+'</option><option>'+esc(t('t_format_oss'))+'</option><option>'+esc(t('t_format_article'))+'</option><option>'+esc(t('t_format_book'))+'</option><option>'+esc(t('t_format_course'))+'</option></select></div>'+
    '<div class="field"><label>'+esc(t('t_lang'))+'</label><select id="t-lang"><option>'+esc(t('tu_lang_zh'))+'</option><option>'+esc(t('tu_lang_en'))+'</option></select></div>'+
    '<div class="field"><label>'+esc(t('t_duration'))+'</label><input id="t-duration" placeholder="'+esc(t('t_duration_ph'))+'"></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('t_url'))+'</label><input id="t-url" placeholder="'+esc(t('t_url_ph'))+'"></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('t_desc'))+'</label><input id="t-desc" placeholder="'+esc(t('t_desc_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('t_tags'))+'</label><input id="t-tags" placeholder="'+esc(t('t_tags_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('t_tier'))+'</label><select id="t-tier"><option value="50">'+esc(t('tier_50'))+'</option><option value="100">'+esc(t('tu_tier_100'))+'</option><option value="20">'+esc(t('tier_20'))+'</option></select></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('t_notes'))+'</label><textarea id="t-notes"></textarea></div>'+
    '</div>';
  var foot='<button class="btn" data-act="close-modal">'+esc(t('modal_cancel'))+'</button><button class="btn primary" data-act="save-tutorial">'+esc(t('add_tutorial'))+'</button>';
  openModal(t('tutorial_modal_title'),body,foot);
}
function openSkillModal(){
  var cats={};allSkills().forEach(function(s){if(s.category)cats[s.category]=1;});
  var catOpts=Object.keys(cats).sort(function(a,b){return String(a).localeCompare(String(b),'zh');}).map(function(c){return '<option>'+esc(c)+'</option>';}).join('');
  var body='<div class="form-grid">'+
    '<div class="field"><label>'+esc(t('s_name'))+'</label><input id="s-name" placeholder="'+esc(t('s_name_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('s_cat'))+'</label><select id="s-cat">'+catOpts+'<option>'+esc(t('s_cat_other'))+'</option></select></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('s_desc'))+'</label><input id="s-desc" placeholder="'+esc(t('s_desc_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('s_repo'))+'</label><input id="s-repo" placeholder="'+esc(t('s_repo_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('s_install'))+'</label><input id="s-install" placeholder="'+esc(t('s_install_ph'))+'"></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('s_url'))+'</label><input id="s-url" placeholder="'+esc(t('s_url_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('s_tags'))+'</label><input id="s-tags" placeholder="'+esc(t('s_tags_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('s_tier'))+'</label><select id="s-tier"><option value="20">'+esc(t('tier_20'))+'</option><option value="50">'+esc(t('tier_50'))+'</option><option value="100">'+esc(t('tier_100'))+'</option><option value="10">'+esc(t('tier_10'))+'</option></select></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('s_notes'))+'</label><textarea id="s-notes"></textarea></div>'+
    '</div>';
  var foot='<button class="btn" data-act="close-modal">'+esc(t('modal_cancel'))+'</button><button class="btn primary" data-act="save-skill">'+esc(t('add_skill'))+'</button>';
  openModal(t('skill_modal_title'),body,foot);
}
function openCustomModal(kind){
  if(kind==='skill'){openSkillModal();return;}
  if(kind==='tutorial'){openTutorialModal();return;}
  var res=kind==='resource';
  var body='<div class="form-grid">'+
    '<div class="field"><label>'+esc(t('c_provider'))+'</label><input id="c-provider" placeholder="'+esc(t('c_provider_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('c_title'))+'</label><input id="c-title" placeholder="'+esc(res?t('c_title_res_ph'):t('c_title_act_ph'))+'"></div>'+
    (res?'<div class="field"><label>'+esc(t('c_type'))+'</label><select id="c-type"><option>'+esc(t('c_type_cloud'))+'</option><option>'+esc(t('c_type_host'))+'</option><option>'+esc(t('c_type_serverless'))+'</option><option>'+esc(t('c_type_hosting'))+'</option><option>'+esc(t('c_type_domain'))+'</option></select></div>':'')+
    '<div class="field"><label>'+esc(res?t('c_quota_res'):t('c_quota_act'))+'</label><input id="c-quota" placeholder="'+esc(t('c_quota_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('c_cadence'))+'</label><select id="c-cadence"><option>'+esc(t('c_cadence_1'))+'</option><option>'+esc(t('c_cadence_12'))+'</option><option>'+esc(t('c_cadence_6'))+'</option><option>'+esc(t('c_cadence_3'))+'</option><option>'+esc(t('c_cadence_once'))+'</option><option>'+esc(t('c_cadence_daily'))+'</option><option>'+esc(t('c_cadence_monthly'))+'</option><option>'+esc(t('c_cadence_usage'))+'</option></select></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('c_url'))+'</label><input id="c-url" placeholder="'+esc(t('c_url_ph'))+'"></div>'+
    '<div class="field"><label>'+esc(t('c_deadline'))+'</label><input id="c-deadline" type="date"></div>'+
    '<div class="field"><label>'+esc(t('c_method'))+'</label><input id="c-method" placeholder="'+esc(t('c_method_ph'))+'"></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('c_notes'))+'</label><textarea id="c-notes"></textarea></div>'+
    '</div>';
  var foot='<button class="btn" data-act="close-modal">'+esc(t('modal_cancel'))+'</button><button class="btn primary" data-act="save-custom" data-kind="'+kind+'">'+esc(res?t('add_resource'):t('add_activity'))+'</button>';
  openModal(res?t('custom_modal_res'):t('custom_modal_act'),body,foot);
}
function openProjectModal(){
  var body='<div class="form-grid">'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('p_name'))+'</label><input id="p-name" placeholder="'+esc(t('p_name_ph'))+'"></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('p_desc'))+'</label><input id="p-desc" placeholder="'+esc(t('p_desc_ph'))+'"></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('p_url'))+'</label><input id="p-url" placeholder="'+esc(t('p_url_ph'))+'"></div>'+
    '<div class="field" style="grid-column:1/-1"><label>'+esc(t('p_tags'))+'</label><input id="p-tags" placeholder="'+esc(t('p_tags_ph'))+'"></div>'+
    '</div>';
  var foot='<button class="btn" data-act="close-modal">'+esc(t('modal_cancel'))+'</button><button class="btn primary" data-act="save-project">'+esc(t('btn_add_project'))+'</button>';
  openModal(t('project_modal_title'),body,foot);
}
var editingAdId=null;
function openAirdropModal(editId){
  if(!isAdminMode()){toast(t('toast_admin_only'));return;}
  editingAdId=(editId!==undefined&&editId!==null)?String(editId):null;
  var cur=null;
  if(editingAdId){
    cur=getCustomAirdrops().filter(function(x){return String(x.id)===editingAdId;})[0];
    if(!cur){toast(t('toast_deleted'));render();return;}
  }
  function row(label,inner,hint){
    return '<div class="tw-form-row">'+(hint?'<label>'+esc(label)+'</label>':'<label>'+esc(label)+'<span class="req">*</span></label>')+inner+
      (hint?'<div class="t-desc" style="margin-top:4px">'+hint+'</div>':'')+'</div>';
  }
  function field(id,val,ph){
    return '<input class="tw-input" id="'+id+'" value="'+esc(val||'')+'" placeholder="'+esc(ph)+'">';
  }
  var body=''+
    row(t('a_name'),field('a-name',cur&&cur.name,t('a_name_ph')))+
    row(t('a_desc'),field('a-desc',cur&&cur.desc,t('a_desc_ph')))+
    row(t('a_url'),field('a-url',cur&&cur.url,t('a_url_ph')),t('a_url_hint'))+
    row(t('a_chain'),field('a-chain',cur&&cur.chain,t('a_chain_ph')))+
    row(t('a_reward'),field('a-reward',cur&&cur.reward,t('a_reward_ph')))+
    row(t('a_claim'),field('a-claim',cur&&cur.claimMethod,t('a_claim_ph')))+
    row(t('a_deadline'),'<input class="tw-input" id="a-deadline" type="date" value="'+esc(cur&&cur.deadline||'')+'">')+
    row(t('a_tags'),field('a-tags',(cur&&cur.tags||[]).join('，'),t('a_tags_ph')))+
    row(t('a_steps_t'),'<textarea class="tw-textarea" id="a-steps" placeholder="'+esc(t('a_steps_ph')||t('a_steps_t'))+'">'+esc((cur&&cur.steps||[]).join('\n'))+'</textarea>')+
    row(t('a_safety_t'),'<textarea class="tw-textarea" id="a-safety" placeholder="'+esc(t('a_safety_ph')||t('a_safety_t'))+'">'+esc(cur&&cur.safety||'')+'</textarea>')+
    '<div class="tw-hint" id="a-url-err"></div>';
  var isEdit=!!cur;
  var foot='<button class="btn" data-act="close-modal">'+esc(t('modal_cancel'))+'</button>'+
    '<button class="tw-btn tw-btn-primary" data-act="save-airdrop">'+esc(isEdit?t('airdrop_edit_btn')||'编辑':t('btn_add_airdrop'))+'</button>';
  openModal(isEdit?t('airdrop_edit'):t('airdrop_modal_title'),body,foot);
  setTimeout(function(){var el=document.getElementById('a-name');if(el)el.focus();},100);
}

/* ---------- 事件 ---------- */
document.getElementById('nav').addEventListener('click',function(e){
  var b=e.target.closest('button[data-view]'); if(b)setView(b.dataset.view);
});
var _adminSearchEl=document.getElementById('admin-search-input');
if(_adminSearchEl)_adminSearchEl.addEventListener('input',renderAdminSearch);
['search','f-region','f-cadence','f-status','f-sort'].forEach(function(id){
  document.getElementById(id).addEventListener('input',renderCards);
  document.getElementById(id).addEventListener('change',renderCards);
});
['xd-search','xd-status','xd-sort'].forEach(function(id){
  document.getElementById(id).addEventListener('input',renderXiaodou);
  document.getElementById(id).addEventListener('change',renderXiaodou);
});
['res-search','res-type','res-region','res-status','res-sort'].forEach(function(id){
  document.getElementById(id).addEventListener('input',renderResources);
  document.getElementById(id).addEventListener('change',renderResources);
});
['gh-search','gh-period','gh-lang','gh-sort'].forEach(function(id){
  document.getElementById(id).addEventListener('input',renderGithub);
  document.getElementById(id).addEventListener('change',renderGithub);
});
['sk-search','sk-tier','sk-sort'].forEach(function(id){
  document.getElementById(id).addEventListener('input',renderSkills);
  document.getElementById(id).addEventListener('change',renderSkills);
});
document.addEventListener('change',function(e){
  if(e.target&&e.target.id==='region-prov')syncRegionSelects();
  if(e.target&&e.target.id==='region-city')syncRegionSelects();
  if(e.target&&e.target.id==='avatar-file')handleAvatarUpload(e.target);
});
document.addEventListener('input',function(e){
  if(e.target&&e.target.id==='pf-nickname')updateNickCounter();
});
document.getElementById('sk-cats').addEventListener('click',function(e){
  var b=e.target.closest('[data-cat]');if(!b)return;
  skillCat=b.dataset.cat;renderSkills();
});
['tu-search','tu-level','tu-lang','tu-format','tu-tier','tu-sort'].forEach(function(id){
  document.getElementById(id).addEventListener('input',renderTutorials);
  document.getElementById(id).addEventListener('change',renderTutorials);
});
document.getElementById('tu-cats').addEventListener('click',function(e){
  var b=e.target.closest('[data-cat]');if(!b)return;
  tutorialCat=b.dataset.cat;renderTutorials();
});
['mo-search','mo-level','mo-sort'].forEach(function(id){
  document.getElementById(id).addEventListener('input',renderMonetization);
  document.getElementById(id).addEventListener('change',renderMonetization);
});
document.getElementById('mo-cats').addEventListener('click',function(e){
  var b=e.target.closest('[data-cat]');if(!b)return;
  moGroup=b.dataset.cat;renderMonetization();
});
['news-search','news-range'].forEach(function(id){
  document.getElementById(id).addEventListener('input',renderNews);
  document.getElementById(id).addEventListener('change',renderNews);
});
['projects-search'].forEach(function(id){
  document.getElementById(id).addEventListener('input',renderProjects);
  document.getElementById(id).addEventListener('change',renderProjects);
});
['airdrop-search'].forEach(function(id){
  document.getElementById(id).addEventListener('input',renderAirdrops);
  document.getElementById(id).addEventListener('change',renderAirdrops);
});
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-act]'); if(!b)return;
  var act=b.dataset.act, id=b.dataset.id;
  if(e.target.id==='login-user'&&loggedIn){setView('profile');return;}
  /* 留存功能：收藏 / 清单 / 场景预设 / 锚点分享 */
  if(act==='fav'){
    var fk=b.dataset.fav, fs=getFavs();
    if(fs[fk]){delete fs[fk];toast(t('ret_toast_unfav'));}
    else{fs[fk]={state:'todo',ts:new Date().toISOString()};toast(t('ret_toast_fav'));}
    saveFavs(fs);render();return;
  }
  if(act==='fav-state'){
    var sk=b.dataset.fav, ss=getFavs();
    if(ss[sk]){ss[sk].state=b.dataset.fstate||'todo';ss[sk].ts=new Date().toISOString();saveFavs(ss);render();}
    return;
  }
  if(act==='fav-open'){
    var fo=findFavItem(b.dataset.fav);if(fo&&fo.item&&fo.item.url)window.open(fo.item.url,'_blank','noopener');
    return;
  }
  if(act==='fav-tab'){favoritesFilter=b.dataset.ftab||'all';renderFavorites();return;}
  if(act==='fav-clear'){
    if(!confirm(t('ret_fav_clear_confirm')))return;
    saveFavs({});render();return;
  }
  if(act==='preset'){
    var pk=b.dataset.preset||'';
    activePreset=(activePreset===pk&&pk)?'':pk;
    renderPresetRow();renderCards();return;
  }
  if(act==='db-updated'){activePreset='updated';setView('offers');return;}
  if(act==='db-ending'){
    var _fs=document.getElementById('f-status'), _so=document.getElementById('f-sort');
    if(_fs)_fs.value='ending';if(_so)_so.value='deadline';
    activePreset='';setView('offers');return;
  }
  if(act==='share-item'){
    var _favk=b.dataset.fav||'', _fi=_favk?findFavItem(_favk):null;
    var _link=_fi?SHARE_URL+'?view='+_fi.board+'&id='+encodeURIComponent(_fi.item.id):SHARE_URL;
    openShareModal(_link);return;
  }
  if(act==='share-view'){openShareModal(SHARE_URL+'?view='+encodeURIComponent(currentView));return;}
  if(act==='subscribe'){openSubscribeModal();return;}if(act==='audit'){openAuditView();return;}
  if(act==='sub-copy-rss'){var _ri=document.getElementById('sub-rss-input');copyText(_ri?_ri.value:SHARE_URL+'feed.xml');return;}
  if(act==='sub-confirm'){
    markSubDone();
    var _st=document.getElementById('sub-confirm-state');
    if(_st){_st.className='on';_st.textContent=t('ret_sub_done');}
    var _h=document.getElementById('sub-confirm-hint');
    if(_h){_h.textContent=t('ret_sub_confirmed_hint');}
    var _b=document.querySelector('[data-act="sub-confirm"]');
    if(_b){_b.classList.add('ok');_b.textContent=t('ret_sub_done');}
    renderDailyBanner();
    return;
  }
  if(act==='sub-copy-ics'){var _ci=document.getElementById('sub-ics-input');copyText(_ci?_ci.value:SHARE_URL+'shenji-daily.ics');return;}
  if(act==='sub-ics'){var _sa=document.createElement('a');_sa.href=SHARE_URL+'shenji-daily.ics';_sa.download='shenji-daily.ics';document.body.appendChild(_sa);_sa.click();document.body.removeChild(_sa);return;}
  /* 小豆码池 */
  if(act==='xd-refresh'){xdFetch(true);return;}
  if(act==='xd-copy'){copyText(b.dataset.code);return;}
  if(act==='xd-tried'){xdToggleTried(b.dataset.code);return;}
  /* 巡检中心 */
  if(act==='patrol-copy'){copyText(patrolInstruction(b.dataset.kind));return;}
  if(act==='patrol-sync-log'){patrolShowSyncLog();return;}
  if(act==='patrol-link-run'){patrolRunLinks();return;}
  if(act==='patrol-link-stop'){patrolStopLinks();return;}
  if(act==='patrol-goto-log'){setView('log');return;}
  if(act==='open'){
    var o=findOffer(id); if(!o)return;
    var recs=getRecords(), r=recs[id]||{status:'pending'};
    if(!recs[id]||r.status==='pending'){r.status='progress';r.openedAt=new Date().toISOString();recs[id]=r;save(K_RECORDS,recs);}
    window.open(o.url,'_blank','noopener');
    toast(t('toast_record_created'));
    render();
  }
  else if(act==='gh-open'||act==='gh-ai'){
    var p=(DATA.githubTrending||[]).filter(function(x){return x.id===id;})[0];
    if(!p)return;
    if(act==='gh-open'){window.open(p.url,'_blank','noopener');return;}
    var prompt='请在浏览器中打开 GitHub 项目 '+p.fullName+'（'+p.url+'），阅读 README、目录结构和最近提交，用中文总结：这个项目解决什么问题、适合什么人用、如何最快跑起来、有哪些限制或风险。';
    copyText(prompt);toast(t('toast_gh_ai'));
  }
  else if(act==='sk-open'||act==='sk-install'||act==='sk-ai'){
    var s=allSkills().filter(function(x){return String(x.id)===id;})[0];
    if(!s)return;
    if(act==='sk-open'){window.open(s.url,'_blank','noopener');return;}
    if(act==='sk-install'){copyText(s.install||t('see_readme'));toast(t('toast_sk_install'));return;}
    var p='请打开 '+s.name+' 的仓库（'+s.url+'），阅读 README 和 SKILL.md，用中文说明：这个 Skill 具体做什么、适合什么场景、安装命令是否仍然有效、依赖和权限要求、有什么安全风险。如果值得安装，请给出在当前环境的安装步骤；如果不值得，直接说明原因。';
    copyText(p);toast(t('toast_sk_ai'));
  }
  else if(act==='sk-del-custom'){
    if(!confirm(t('confirm_del_skill')))return;
    save(K_CUSTOM_SK,getCustomSkills().filter(function(x){return String(x.id)!==id;}));
    toast(t('toast_deleted'));render();
  }
  else if(act==='tu-open'||act==='tu-ai'){
    var tu=allTutorials().filter(function(x){return String(x.id)===id;})[0];
    if(!tu)return;
    if(act==='tu-open'){window.open(tu.url,'_blank','noopener');return;}
    var p='请打开教程「'+tu.title+'」（'+tu.url+'），阅读或观看后，用中文为我做一份学习指南：这个教程讲什么、适合什么基础的人、分几步学完、每一步做什么练习、有哪些坑和前置条件。我的基础是入门到进阶，希望边学边做。教程领域：'+tu.category+'，机构：'+tu.org+'。';
    copyText(p);toast(t('toast_tu_ai'));
  }
  else if(act==='tu-del-custom'){
    if(!confirm(t('confirm_del_tutorial')))return;
    save(K_CUSTOM_TU,getCustomTutorials().filter(function(x){return String(x.id)!==id;}));
    toast(t('toast_deleted'));render();
  }
  else if(act==='record')openRecordModal(id);
  else if(act==='close-modal')closeModal();
  else if(act==='save-record'){
    var recs=getRecords();
    recs[id]={
      status:document.getElementById('r-status').value,
      account:document.getElementById('r-account').value.trim(),
      apiKey:document.getElementById('r-key').value.trim(),
      baseUrl:document.getElementById('r-base').value.trim(),
      quotaClaimed:document.getElementById('r-quota').value.trim(),
      registeredAt:document.getElementById('r-date').value,
      docLink:document.getElementById('r-doc').value.trim(),
      notes:document.getElementById('r-notes').value.trim(),
      updatedAt:new Date().toISOString()
    };
    save(K_RECORDS,recs);closeModal();toast(t('toast_record_saved'));render();
  }
  else if(act==='del-record'){
    if(!confirm(t('confirm_del_record')))return;
    var recs=getRecords();delete recs[id];save(K_RECORDS,recs);toast(t('toast_deleted'));render();
  }
  else if(act==='ai'){
    var o=findOffer(id);if(!o)return;
    var prompt='请帮我在浏览器中打开「'+o.provider+'」的免费 Token 活动页（'+o.url+'），使用我保存的注册资料自动填写表单。遇到短信验证码、人机验证或实名认证时请暂停，让我手动完成后再继续。活动说明：'+o.title+'。完成后把账号、API Key 和领取额度记录到我的神机 · SHENJI 工作台。';
    copyText(prompt);
    toast(t('toast_ai'));
  }
  else if(act==='save-profile'){
    var p=getProfile();
    Array.prototype.forEach.call(document.querySelectorAll('[data-pk]'),function(i){p[i.dataset.pk]=i.value.trim();});
    var rv=currentRegionValue(); if(rv)p.region=rv;
    saveProfile(p);refreshBookmarklet();renderAccountCard();toast(t('toast_profile_saved'));
  }
  else if(act==='admin-fancy-save'){
    if(!isAdminMode()){toast(t('toast_admin_only'));return;}
    var numTxt=(document.getElementById('admin-fancy-numbers')||{}).value||'';
    var introEl=document.getElementById('admin-fancy-intro'),noteEl=document.getElementById('admin-fancy-note');
    var numbers=numTxt.split(/[\n,，、\s]+/).map(function(x){return x.trim();}).filter(Boolean).slice(0,300);
    if(!numbers.length){toast(t('admin_fancy_empty'));return;}
    saveFancy({numbers:numbers,intro:introEl?introEl.value.trim():'',note:noteEl?noteEl.value.trim():''});
    toast(t('admin_fancy_saved'));renderAdmin();
    try{renderAccountCard();}catch(e){}
  }
  else if(act==='pick-avatar'){
    var af=document.getElementById('avatar-file'); if(af)af.click();
  }
  else if(act==='open-emoji'){
    var ep=document.getElementById('emoji-panel');
    if(ep){closeEmojiPicker();}else{openEmojiPicker(b);}
    return;
  }
  else if(act==='show-fancy'){
    var f=getFancy();
    var body='<div style="font-size:13px;line-height:1.8;color:var(--dim)">'+esc(f.intro||t('fancy_pool_intro'))+'</div>'+
      '<div class="fancy-chips">'+f.numbers.map(function(n){return '<span class="fancy-chip'+(n.length<6?' short':'')+'">'+esc(n)+'</span>';}).join('')+'</div>'+
      '<p style="font-size:12px;color:var(--dim);margin-top:14px;line-height:1.7">'+esc(f.note||t('fancy_pool_note'))+'</p>';
    openModal(t('fancy_pool_title'),body,'<button class="btn" data-act="close-modal">'+esc(t('contact_close'))+'</button>');
  }
  else if(act==='focus-profile'){
    var ff=document.querySelector('#profile-form input, #profile-form textarea');
    if(ff){ff.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){ff.focus();},260);}
  }
  else if(act==='copy-profile'){
    var p=getProfile();
    var s=PROFILE_FIELDS.map(function(f){return t(f.label)+'：'+(p[f.k]||'');}).join('\n');
    copyText(s);
  }
  else if(act==='copy-bookmarklet')copyText(document.getElementById('bookmarklet-code').textContent);
  else if(act==='copy-wechat')copyText('SVIP13419');
  else if(act==='copy-qq')copyText('744556604');
  else if(act==='show-qr'){
    var qbody='<div class="qr-modal">'+
      '<div class="qr-cards">'+
        '<div class="qr-card"><img src="assets/qr-wechat.png" alt="Personal Card QR"><b>'+esc(t('qr_wx_title'))+'</b><span>'+esc(t('qr_wx_sub'))+'</span></div>'+
        '<div class="qr-card"><img src="assets/qr-personal.png" alt="Reward QR"><b>'+esc(t('qr_pr_title'))+'</b><span>'+esc(t('qr_pr_sub'))+'</span></div>'+
        '<div class="qr-card"><img src="assets/qr-qqgroup.jpg" alt="QQ Group QR"><b>'+esc(t('qr_qq_title'))+'</b><span>'+esc(t('qr_qq_sub'))+'</span></div>'+
      '</div>'+
      '<p class="c-tip">'+esc(t('qr_tip'))+'</p></div>';
    openModal(t('qr_modal_title'),qbody,'<button class="btn" data-act="close-modal">'+esc(t('contact_close'))+'</button>');
  }
  else if(act==='share')openShareModal();
  else if(act==='share-copy'){var _si=document.getElementById('share-link-input');copyText(_si?_si.value:SHARE_URL);}
  else if(act==='share-download'){
    var a=document.createElement('a');a.href=shareQrUrl();a.download='shenji-workbench-qr.png';
    document.body.appendChild(a);a.click();document.body.removeChild(a);
  }
  else if(act==='contact'){
    var wxIco='<span class="cico wx"><svg viewBox="0 0 24 24" fill="#fff"><path d="M8.7 3C4.9 3 2 5.6 2 8.9c0 1.9 1 3.5 2.6 4.6L4 16l2.7-1.3c.6.2 1.3.3 2 .3h.6c-.1-.6-.2-1.3-.2-2 0-3.2 3.1-5.8 7-5.8h.5C16.1 4.7 12.8 3 8.7 3zM6.2 7.6a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm5 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"/><path d="M22 13.5c0-2.7-2.6-4.9-5.8-4.9s-5.8 2.2-5.8 4.9 2.6 4.9 5.8 4.9c.7 0 1.4-.1 2-.3L21 19l-.6-2.3c1-.9 1.6-2 1.6-3.2zM13.8 12.4a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8zm3.8 0a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8z"/></svg></span>';
    var qqIco='<span class="cico qq"><svg viewBox="0 0 24 24" fill="#fff"><path d="M12 2c-3 0-5.2 2.3-5.2 5.4 0 1.4.4 2.6 1.1 3.6-.9.7-1.6 1.8-1.9 3-.2.8-.6 1.3-1.1 1.9-.4.5-.2 1.2.5 1.3 1.2.2 2.3-.3 3.2-1 .9 1.3 2.2 2 3.4 2s2.5-.7 3.4-2c.9.7 2 1.2 3.2 1 .7-.1.9-.8.5-1.3-.5-.6-.9-1.1-1.1-1.9-.3-1.2-1-2.3-1.9-3 .7-1 1.1-2.2 1.1-3.6C17.2 4.3 15 2 12 2z"/></svg></span>';
    var cbody='<div class="contact-modal">'+
      '<a class="c-item b-qq" href="tencent://message/?uin=744556604&amp;Site=&amp;Menu=yes" title="QQ：744556604（点击唤起 QQ 聊天）">'+'<svg class="bi" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#bi-qq"></use></svg>'+'<div><b>'+esc('QQ')+'</b><span style="font-size:12px;color:var(--dim)">'+esc('744556604 · 唤起本机 QQ 聊天')+'</span></div><span style="color:var(--dim);font-size:15px">↗</span></a>'+
      '<a class="c-item b-email" href="mailto:shenjiai134@gmail.com" title="邮箱：shenjiai134@gmail.com（调起系统邮件程序）">'+'<svg class="bi" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#bi-email"></use></svg>'+'<div><b>'+esc('邮箱')+'</b><span style="font-size:12px;color:var(--dim)">'+esc('shenjiai134@gmail.com · 调起系统邮件程序')+'</span></div><span style="color:var(--dim);font-size:15px">↗</span></a>'+
      '<a class="c-item b-threads" href="https://www.threads.net/@JY131419" target="_blank" rel="noopener" title="Threads：@JY131419（新窗口打开主页）">'+'<svg class="bi" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#bi-threads"></use></svg>'+'<div><b>'+esc('Threads')+'</b><span style="font-size:12px;color:var(--dim)">'+esc('@JY131419 · 新窗口打开主页')+'</span></div><span style="color:var(--dim);font-size:15px">↗</span></a>'+
      '<a class="c-item b-xhs" href="https://www.xiaohongshu.com/search_result?keyword=JY0000413" target="_blank" rel="noopener" title="小红书：JY0000413（新窗口打开小红书网页版搜索）">'+'<svg class="bi" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#bi-xhs"></use></svg>'+'<div><b>'+esc('小红书')+'</b><span style="font-size:12px;color:var(--dim)">'+esc('JY0000413 · 新窗口打开小红书搜索')+'</span></div><span style="color:var(--dim);font-size:15px">↗</span></a>'+
      '<a class="c-item b-whatsapp" href="https://wa.me/66614476541" target="_blank" rel="noopener" title="WhatsApp：+66 61 447 6541（新窗口打开聊天）">'+'<svg class="bi" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#bi-whatsapp"></use></svg>'+'<div><b>'+esc('WhatsApp')+'</b><span style="font-size:12px;color:var(--dim)">'+esc('+66 61 447 6541 · 新窗口打开聊天')+'</span></div><span style="color:var(--dim);font-size:15px">↗</span></a>'+
      '<a class="c-item b-github" href="https://github.com/Junyi413" target="_blank" rel="noopener" title="GitHub：@Junyi413（新窗口打开主页）">'+'<svg class="bi" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#bi-github"></use></svg>'+'<div><b>'+esc('GitHub')+'</b><span style="font-size:12px;color:var(--dim)">'+esc('@Junyi413 · 新窗口打开主页')+'</span></div><span style="color:var(--dim);font-size:15px">↗</span></a>'+      '<p class="c-tip">'+esc(t('toast_contact'))+'</p></div>';
    openModal(t('modal_contact'),cbody,'<button class="btn" data-act="close-modal">'+esc(t('contact_close'))+'</button>');
  }
  else if(act==='add-custom')openCustomModal(currentView==='resources'?'resource':(currentView==='skills'?'skill':(currentView==='tutorials'?'tutorial':'token')));
  else if(act==='add-project')openProjectModal();
  else if(act==='add-airdrop')openAirdropModal();
  else if(act==='save-project'){
    var pname=document.getElementById('p-name').value.trim();
    var pdesc=document.getElementById('p-desc').value.trim();
    var purl=document.getElementById('p-url').value.trim();
    if(!pname||!pdesc||!purl){toast(t('toast_project_fields'));return;}
    var plist=getCustomProjects();
    plist.push({
      id:'custom-proj-'+Date.now(),name:pname,desc:pdesc,url:purl,
      tags:document.getElementById('p-tags').value.split(/[，,]/).map(function(x){return x.trim();}).filter(Boolean),
      addedAt:new Date().toISOString().slice(0,10),custom:true
    });
    save(K_PROJECTS,plist);closeModal();toast(t('toast_project_added'));render();
  }
  else if(act==='del-project'){
    if(!loggedIn){toast(t('toast_login_required'));return;}
    var dp=getCustomProjects().filter(function(x){return String(x.id)===id;})[0];
    if(!dp){toast(t('toast_deleted'));render();return;}
    if(!confirm(t('confirm_del_custom')))return;
    save(K_PROJECTS,getCustomProjects().filter(function(x){return String(x.id)!==id;}));
    toast(t('toast_deleted'));render();
  }
  else if(act==='save-airdrop'){
    if(!isAdminMode()){toast(t('toast_admin_only'));return;}
    var adName=document.getElementById('a-name').value.trim();
    var adDesc=document.getElementById('a-desc').value.trim();
    var adUrl=document.getElementById('a-url').value.trim();
    var errEl=document.getElementById('a-url-err');
    function showErr(msg){if(errEl){errEl.textContent=msg;errEl.classList.add('show');}}
    if(errEl){errEl.textContent='';errEl.classList.remove('show');}
    ['a-name','a-desc','a-url','a-chain','a-reward','a-claim','a-tags','a-steps','a-safety','a-deadline'].forEach(function(id){
      var el=document.getElementById(id);if(el)el.classList.remove('err');
    });
    if(!adName||!adDesc||!adUrl){toast(t('toast_airdrop_fields'));return;}
    if(!/^https?:\/\/.+\..+/i.test(adUrl)){
      var uerr=document.getElementById('a-url');if(uerr)uerr.classList.add('err');
      showErr(t('toast_airdrop_bad_url'));toast(t('toast_airdrop_bad_url'));return;
    }
    var adList=getCustomAirdrops();
    var dup=adList.filter(function(x){
      return String(x.name).trim()===adName&&String(x.id)!==editingAdId;
    }).length>0||adList.some(function(x){
      return String(x.url).trim()===adUrl&&String(x.id)!==editingAdId;
    });
    if(dup){toast(t('toast_airdrop_dup'));return;}
    var adItem={
      name:adName,desc:adDesc,url:adUrl,
      chain:document.getElementById('a-chain').value.trim(),
      reward:document.getElementById('a-reward').value.trim(),
      claimMethod:document.getElementById('a-claim').value.trim(),
      deadline:document.getElementById('a-deadline').value||null,
      steps:document.getElementById('a-steps').value.split(/\r?\n/).map(function(x){return x.trim();}).filter(Boolean),
      safety:document.getElementById('a-safety').value.trim(),
      tags:document.getElementById('a-tags').value.split(/[，,]/).map(function(x){return x.trim();}).filter(Boolean)
    };
    var cur=editingAdId?adList.filter(function(x){return String(x.id)===editingAdId;})[0]:null;
    if(cur){
      if(JSON.stringify(cur)==JSON.stringify(Object.assign({},cur,adItem))){toast(t('toast_airdrop_no_change'));editingAdId=null;closeModal();return;}
      Object.assign(cur,adItem,{updatedAt:new Date().toISOString()});
      save(K_CUSTOM_AD,adList);closeModal();toast(t('toast_airdrop_updated'));render();
    }else{
      adItem.id='custom-ad-'+Date.now();
      adItem.status='claiming';adItem.addedAt=new Date().toISOString().slice(0,10);adItem.custom=true;
      adList.push(adItem);
      save(K_CUSTOM_AD,adList);closeModal();toast(t('toast_airdrop_added'));render();
    }
    editingAdId=null;
  }
  else if(act==='edit-airdrop'){
    if(!isAdminMode()){toast(t('toast_admin_only'));return;}
    openAirdropModal(id);
  }
  else if(act==='del-airdrop'){
    if(!isAdminMode()){toast(t('toast_admin_only'));return;}
    var da=getCustomAirdrops().filter(function(x){return String(x.id)===id;})[0];
    if(!da){toast(t('toast_deleted'));render();return;}
    if(!confirm(t('confirm_del_airdrop')))return;
    save(K_CUSTOM_AD,getCustomAirdrops().filter(function(x){return String(x.id)!==id;}));
    toast(t('toast_deleted'));render();
  }
  else if(act==='admin-gate-submit'){submitAdminGate();return;}
  else if(act==='adm-tab'){setAdminTab(b.dataset.tab);return;}
  else if(act==='adm-jump'){var v=b.dataset.view;setAdminTab('content');var sel=document.getElementById('adm-filter-view');if(sel){sel.value=v;renderAdminContent();}return;}
  else if(act==='adm-locate'){adminGoto(b.dataset.view,b.dataset.name||'');return;}
  else if(act==='adm-edit'){openAdminEdit(b.dataset.view,b.dataset.id);return;}
  else if(act==='adm-save-edit'){saveAdminEdit();return;}
  else if(act==='adm-toggle'){adminToggleItem(b.dataset.view,b.dataset.id);return;}
  else if(act==='adm-batch-del'){adminBatchDel();return;}
  else if(act==='adm-add'){adminAdd();return;}
  else if(act==='admin-entry'){openAdminGate(function(){setView('admin');});return;}
  else if(act==='admin-toggle'){setAdminMode(!isAdminMode());return;}
  else if(act==='admin-goto'){adminGoto(b.dataset.view,b.dataset.name||'');return;}
  else if(act==='admin-del'){adminDelFor(b.dataset.view,b.dataset.id);return;}
  else if(act==='admin-health-run'){adminHealthRun();return;}
  else if(act==='adm-user-del'){adminDelUser(b.dataset.email);return;}
  else if(act==='go-custom'){setView(b.dataset.view||'offers');return;}
  else if(act==='go-airdrop-add'){
    if(!isAdminMode()){toast(t('toast_admin_only'));return;}
    setView('airdrop');setTimeout(function(){var b=document.querySelector('[data-act="add-airdrop"]');if(b)b.click();},120);
  }
  else if(act==='save-tutorial'){
    var title=document.getElementById('t-title').value.trim();
    var desc=document.getElementById('t-desc').value.trim();
    var url=document.getElementById('t-url').value.trim();
    if(!title||!desc||!url){toast(t('toast_tutorial_fields'));return;}
    var list=getCustomTutorials();
    list.push({
      id:'custom-tu-'+Date.now(),title:title,category:document.getElementById('t-cat').value,
      org:document.getElementById('t-org').value.trim()||t('source_custom'),level:document.getElementById('t-level').value,
      format:document.getElementById('t-format').value,lang:document.getElementById('t-lang').value,
      duration:document.getElementById('t-duration').value.trim(),desc:desc,url:url,sourceUrl:'',
      tags:document.getElementById('t-tags').value.split(/[，,]/).map(function(x){return x.trim();}).filter(Boolean),
      tier:Number(document.getElementById('t-tier').value)||50,
      notes:document.getElementById('t-notes').value.trim(),discoveredAt:new Date().toISOString().slice(0,10),
      status:'active',custom:true
    });
    save(K_CUSTOM_TU,list);closeModal();toast(t('toast_tutorial_added'));render();
  }
  else if(act==='save-skill'){
    var name=document.getElementById('s-name').value.trim();
    var desc=document.getElementById('s-desc').value.trim();
    var url=document.getElementById('s-url').value.trim();
    if(!name||!desc||!url){toast(t('toast_skill_fields'));return;}
    var list=getCustomSkills();
    list.push({
      id:'custom-sk-'+Date.now(),name:name,repo:document.getElementById('s-repo').value.trim()||t('custom_repo'),
      category:document.getElementById('s-cat').value,desc:desc,
      install:document.getElementById('s-install').value.trim()||t('see_readme'),
      url:url,sourceUrl:'',installs:t('manual_add'),tier:Number(document.getElementById('s-tier').value)||20,
      tags:document.getElementById('s-tags').value.split(/[，,]/).map(function(t){return t.trim();}).filter(Boolean),
      notes:document.getElementById('s-notes').value.trim(),discoveredAt:new Date().toISOString().slice(0,10),
      status:'active',custom:true
    });
    save(K_CUSTOM_SK,list);closeModal();toast(t('toast_skill_added'));render();
  }
  else if(act==='save-custom'){
    var res=b.dataset.kind==='resource';
    var provider=document.getElementById('c-provider').value.trim();
    var title=document.getElementById('c-title').value.trim();
    var url=document.getElementById('c-url').value.trim();
    if(!provider||!title||!url){toast(t('toast_custom_fields'));return;}
    var list=res?getCustomRes():getCustom();
    var item={
      id:(res?'custom-res-':'custom-')+Date.now(),provider:provider,title:title,
      quota:document.getElementById('c-quota').value.trim()||t('see_page'),
      quotaTier:20,cadence:document.getElementById('c-cadence').value,
      claimMethod:document.getElementById('c-method').value.trim()||t('see_page'),
      url:url,deadline:document.getElementById('c-deadline').value||null,
      deadlineText:document.getElementById('c-deadline').value||t('official_deadline'),
      requirements:[],region:'国内',source:t('source_custom'),sourceUrl:'',tags:[t('manual_add')],
      notes:document.getElementById('c-notes').value.trim(),discoveredAt:new Date().toISOString().slice(0,10),
      statusTag:'active',custom:!res,customRes:res
    };
    if(res)item.type=document.getElementById('c-type').value;
    list.push(item);
    save(res?K_CUSTOM_RES:K_CUSTOM,list);closeModal();toast(t('toast_custom_added'));render();
  }
  else if(act==='del-custom'||act==='del-custom-res'){
    if(!confirm(t('confirm_del_custom')))return;
    var isRes=act==='del-custom-res';
    save(isRes?K_CUSTOM_RES:K_CUSTOM,(isRes?getCustomRes():getCustom()).filter(function(o){return o.id!==id;}));
    toast(t('toast_deleted'));render();
  }
  else if(act==='export'){
    var payload={exportedAt:new Date().toISOString(),profile:getProfile(),records:getRecords(),customOffers:getCustom(),customResources:getCustomRes(),customSkills:getCustomSkills(),customTutorials:getCustomTutorials(),customProjects:getCustomProjects(),customAirdrops:getCustomAirdrops()};
    var blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);
    a.download='token-workbench-backup-'+new Date().toISOString().slice(0,10)+'.json';
    a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},1000);toast(t('toast_export'));
  }
  else if(act==='import')document.getElementById('import-file').click();
  else if(act==='login')openLoginModal();
  else if(act==='close-login')closeLoginModal();
  else if(act==='auth-tab')switchAuthTab(b.dataset.tab);
  else if(act==='send-email-code'){
    sendEmailCode(document.getElementById('login-email').value.trim());
  }
  else if(act==='email-login'){
    submitEmailLogin(document.getElementById('login-email').value.trim(),document.getElementById('email-code').value.trim(),(document.getElementById('login-email-pass')||{}).value||'');
  }
  else if(act==='pwd-auth'){
    submitPwdAuth(document.getElementById('login-pwd-email').value.trim(),document.getElementById('login-pwd-pass').value);
  }
  else if(act==='send-code'){
    sendPhoneCode(document.getElementById('login-phone').value.trim());
  }
  else if(act==='phone-login'){
    submitPhoneLogin(document.getElementById('login-phone').value.trim(),document.getElementById('login-code').value.trim());
  }
  else if(act==='wechat-login')wechatLogin();
  else if(act==='logout')signOut();
});
document.getElementById('import-file').addEventListener('change',function(e){
  var f=e.target.files[0];if(!f)return;
  var reader=new FileReader();
  reader.onload=function(){
    try{
      var d=JSON.parse(reader.result);
      if(d.profile)save(K_PROFILE,d.profile);
      if(d.records)save(K_RECORDS,d.records);
      if(d.customOffers)save(K_CUSTOM,d.customOffers);
      if(d.customResources)save(K_CUSTOM_RES,d.customResources);
      if(d.customSkills)save(K_CUSTOM_SK,d.customSkills);
      if(d.customTutorials)save(K_CUSTOM_TU,d.customTutorials);
      if(d.customProjects)save(K_PROJECTS,d.customProjects);
      if(d.customAirdrops)save(K_CUSTOM_AD,d.customAirdrops);
      toast(t('toast_import_ok'));render();
    }catch(err){toast(t('toast_import_fail'));}
  };
  reader.readAsText(f);e.target.value='';
});
document.getElementById('modal-mask').addEventListener('click',function(e){if(e.target===this)closeModal();});
document.getElementById('login-modal').addEventListener('click',function(e){if(e.target===this)closeLoginModal();});
/* 注册区事件（事件委托：select 每次联动会重建，绑定在稳定容器上） */
(function(){
  var rf=document.getElementById('reg-avatar-file');
  if(rf)rf.addEventListener('change',function(){handleRegAvatar(rf);});
  var rbox=document.getElementById('reg-region');
  if(rbox)rbox.addEventListener('change',function(e){
    if(e.target&&e.target.tagName==='SELECT')syncRegRegion();
  });
  var rgrid=document.getElementById('reg-grid');
  if(rgrid)rgrid.addEventListener('click',function(e){
    var av=document.getElementById('reg-avatar');
    if(av&&(e.target===av||av.contains(e.target))){if(rf)rf.click();return;}
    var b=e.target&&e.target.closest?e.target.closest('[data-act="pick-builtin-avatar"]'):null;
    if(b){var i=parseInt(b.getAttribute('data-idx'),10);if(BUILTIN_AVATARS[i])setRegAvatar(BUILTIN_AVATARS[i].path);}
  });
  try{fillRegProfile();}catch(e){}
})();
/* 管理控制台：筛选器与全选框 */
(function(){
  ['adm-filter-view','adm-filter-state','adm-filter-q'].forEach(function(id){
    var el=document.getElementById(id);
    if(!el)return;
    el.addEventListener(el.tagName==='INPUT'?'input':'change',function(){renderAdminContent();});
  });
  var all=document.getElementById('adm-check-all');
  if(all)all.addEventListener('change',function(){
    Array.prototype.forEach.call(document.querySelectorAll('.adm-row-ck'),function(c){c.checked=all.checked;});
  });
})();

/* P1：先让浏览器完成首屏绘制，再解析数据源并初始化；交互函数内会按需补载入 */
function bootApp(){
  loadWorkbenchData();
  /* 多语言：初始化语言并绑定选择器 */
  var _lp=location.search.match(/[?&]lang=([^&]+)/);
  if(_lp){try{var _lv=decodeURIComponent(_lp[1]);if(I18N[_lv]){try{localStorage.setItem('tw_lang',_lv);}catch(e){}}}catch(e){}}
  currentLang=loadLang();
  document.documentElement.lang=currentLang;
  var _ls=document.getElementById('lang-sel');
  if(_ls){
    _ls.value=currentLang;
    _ls.addEventListener('change',function(){setLang(this.value);});
  }
  applyI18n();
  var _mv=location.search.match(/[?&]view=([^&]+)/);
  if(_mv){try{var _v=decodeURIComponent(_mv[1]);if(TITLES[_v])setView(_v);}catch(e){}}
  /* 分享直达单条：?view=<board>&id=<itemId> */
  var _idp=location.search.match(/[?&]id=([^&]+)/);
  if(_idp){
    try{
      var _want=decodeURIComponent(_idp[1]);
      var _map={offers:(DATA.offers||[]).concat(getCustom()),resources:(DATA.resources||[]).concat(getCustomRes()),skills:allSkills(),tutorials:allTutorials(),projects:allProjects(),airdrop:allAirdrops()};
      var _targetView='';
      Object.keys(_map).forEach(function(_k){
        if(_targetView)return;
        var _hit=_map[_k].filter(function(x){return String(x.id)===_want;})[0];
        if(_hit)_targetView=_k;
      });
      if(_targetView){
        setView(_targetView);
        setTimeout(function(){
          var _cards=document.querySelectorAll('[data-card-id]');
          for(var _i=0;_i<_cards.length;_i++){
            if(_cards[_i].getAttribute('data-card-id')===_want){
              _cards[_i].classList.add('fav-hl');
              _cards[_i].scrollIntoView({block:'center',behavior:'smooth'});
              break;
            }
          }
        },250);
      }
    }catch(e){}
  }

  /* 云服务启动流程：加载 SDK → 处理 OAuth 回调（微信等）→ 已登录则拉取云端数据同步 */
  updateLoginUI();
  /* 恢复本地账号登录态（纯前端账号，不依赖云端） */
  (function(){
    try{
      var u=getLocalUser();
      if(u&&!loggedIn){
        loggedIn=true;currentUser={name:u.name||'',email:u.email,platform:'本地账号'};
        updateLoginUI();
        try{renderAccountCard();}catch(e){}
      }
    }catch(e){}
  })();
  /* 博客风格外壳：亮点总数 + 移动端导航切换 */
  (function(){
    var total=0;
    try{
      var keys=Object.keys(DATA||{});
      keys.forEach(function(k){if(Array.isArray(DATA[k]))total+=DATA[k].length;});
    }catch(e){}
    var hl=document.getElementById('hl-total');
    if(hl)hl.textContent=total>0?total.toLocaleString('zh-CN'):'—';
    var nt=document.getElementById('navToggle'),hd=document.getElementById('siteHeader');
    if(nt&&hd)nt.addEventListener('click',function(){
      var on=hd.classList.toggle('nav-open');
      nt.setAttribute('aria-expanded',on?'true':'false');
    });
    /* 管理员 5 击手势迁移到顶部品牌 Logo（原 .brand-bar 已隐藏） */
    var sb=document.querySelector('.sj-brand'),n=0,tm=null;
    if(sb)sb.addEventListener('click',function(e){
      e.preventDefault();n++;clearTimeout(tm);
      tm=setTimeout(function(){n=0;},3000);
      if(n>=5){n=0;clearTimeout(tm);
        var on=!isAdminMode();
        if(on&&!adminUnlocked()){
          openAdminGate(function(){try{localStorage.setItem(ADMIN_KEY,'1');}catch(err){}applyAdminVisibility();toast(t('admin_on'));});
          return;
        }
        try{if(on)localStorage.setItem(ADMIN_KEY,'1');else localStorage.removeItem(ADMIN_KEY);}catch(err){}
        applyAdminVisibility();toast(t(on?'admin_on':'admin_off'));
      }
    });
  })();
  initAdminGesture();
  normalizeButtons(document);
  ensureCloud().then(function(){
    return handleAuthCallback();
  }).then(function(){
    if(loggedIn)cloudPull();
  }).then(function(){
    flushRegSyncQueue(); /* 云服务就绪后补传积压的注册同步 */
  }).catch(function(){});
  /* 启动过期自动失效轮检（不依赖云服务，本地数据就绪即生效） */
  startExpiryWatch();
}
if(document.readyState==='complete')setTimeout(bootApp,0);
else requestAnimationFrame(function(){setTimeout(bootApp,0);});

/* ============ 开屏启动动画 ============ */
(function(){
  var boot=document.getElementById('boot');
  if(!boot)return;
  // 同一浏览器会话只播放一次，刷新后直接进工作台；加 ?boot=1 可强制重播
  var force=/[?&]boot=1/.test(location.search);
  var booting=true;
  function ssGet(k){try{return sessionStorage.getItem(k);}catch(e){return null;}}
  function ssSet(k,v){try{sessionStorage.setItem(k,v);}catch(e){}}
  var reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduceMotion||(ssGet('shenji_booted')==='1'&&!force)){
    if(boot.parentNode)boot.parentNode.removeChild(boot);return;
  }

  // 电路粒子背景
  try{
    var cv=document.getElementById('boot-canvas'),cx=cv.getContext('2d'),dots=[];
    var GOLD='212,175,55',CYAN='79,209,197';
    function resize(){
      var dpr=Math.min(window.devicePixelRatio||1,2);
      cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;
      cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';
      cx.setTransform(dpr,0,0,dpr,0,0);
      var n=Math.min(48,Math.max(24,Math.floor(innerWidth*innerHeight/32000)));
      dots=Array.from({length:n},function(){return{
        x:Math.random()*innerWidth,y:Math.random()*innerHeight,
        vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,
        r:Math.random()*1.6+.4,c:Math.random()>.72?CYAN:GOLD,a:Math.random()*.5+.15
      };});
    }
    resize();addEventListener('resize',resize);
    (function draw(){
      if(!booting)return;
      cx.clearRect(0,0,innerWidth,innerHeight);
      for(var i=0;i<dots.length;i++){var d=dots[i];
        d.x+=d.vx;d.y+=d.vy;
        if(d.x<0||d.x>innerWidth)d.vx*=-1;
        if(d.y<0||d.y>innerHeight)d.vy*=-1;
        cx.beginPath();cx.arc(d.x,d.y,d.r,0,7);
        cx.fillStyle='rgba('+d.c+','+d.a+')';cx.shadowBlur=10;cx.shadowColor='rgba('+d.c+',.6)';
        cx.fill();cx.shadowBlur=0;
      }
      for(var a=0;a<dots.length;a++)for(var b=a+1;b<dots.length;b++){
        var p=dots[a],q=dots[b],dx=p.x-q.x,dy=p.y-q.y,d2=dx*dx+dy*dy;
        if(d2<15000){cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(q.x,q.y);
          cx.strokeStyle='rgba('+CYAN+','+(.10*(1-d2/15000))+')';cx.lineWidth=.6;cx.stroke();}
      }
      requestAnimationFrame(draw);
    })();
  }catch(e){}

  var brand=document.getElementById('boot-brand'),en=document.getElementById('boot-en'),
      slogan=document.getElementById('boot-slogan'),loader=document.getElementById('boot-loader'),
      fill=document.getElementById('boot-fill'),pct=document.getElementById('boot-pct'),
      enter=document.getElementById('boot-enter'),skip=document.getElementById('boot-skip');
  var finished=false,prog=0,timer=null;

  function typeText(el,text,speed,cb){
    var i=0,cur=document.createElement('span');cur.className='cursor';cur.textContent='▍';
    el.appendChild(cur);
    (function step(){if(i<text.length){cur.insertAdjacentText('beforebegin',text[i++]);setTimeout(step,speed+Math.random()*60);}else{cb&&cb();}})();
  }
  function finish(){
    if(finished)return;finished=true;booting=false;
    if(timer)clearInterval(timer);
    ssSet('shenji_booted','1');
    boot.classList.add('hide');
    setTimeout(function(){if(boot.parentNode)boot.parentNode.removeChild(boot);},650);
    document.body.style.overflow='';
  }
  enter.addEventListener('click',finish);
  skip.addEventListener('click',finish);
  document.body.style.overflow='hidden';
  setTimeout(function(){brand.classList.add('show');},100);
  setTimeout(function(){en.classList.add('show');},320);
  setTimeout(function(){typeText(slogan,t('boot_slogan'),45);},480);
  setTimeout(function(){loader.classList.add('show');},120);
  timer=setInterval(function(){
    prog+=Math.random()*9+7;
    if(prog>=100){prog=100;clearInterval(timer);timer=null;enter.classList.add('show');setTimeout(finish,220);}
    fill.style.width=prog+'%';pct.textContent=Math.floor(prog)+'%';
  },60);
})();
