export const agenda = [
  {
    title: '老城区看病难',
    brief: '社区诊室下班早，居民下班后只能挤到市医院。你要怎么安排第一笔钱？',
    options: [
      { title: '延长社区门诊时间', note: '先解决晚上看病排队。', cost: 6, life: 6, jobs: 0 },
      { title: '改造两处社区诊室', note: '补齐设备，也增加本地诊疗岗位。', cost: 8, life: 7, jobs: 2 },
      { title: '协调现有诊室轮值', note: '用现有人手排班，缓解一部分需求。', cost: 0, life: 2, jobs: 0 },
    ],
  },
  {
    title: '工厂关停后，工人去哪儿？',
    brief: '一家老工厂停产。一些工人需要暂时有活干，另一些人愿意转行。',
    options: [
      { title: '提供短期公共岗位', note: '让失业家庭先稳住收入。', cost: 5, life: 3, jobs: 3 },
      { title: '组织培训和招聘', note: '让本地企业按缺人岗位参与培训。', cost: 7, life: 2, jobs: 6 },
      { title: '推出免费岗位对接', note: '把现有岗位信息集中公布。', cost: 0, life: 0, jobs: 2 },
    ],
  },
  {
    title: '雨季前要不要修排水？',
    brief: '低洼小区去年积过水。今晚你得决定是换管、清淤，还是靠预警应对。',
    options: [
      { title: '更换最危险的一段管道', note: '为受淹最频繁的小区解决积水。', cost: 7, life: 7, jobs: 1 },
      { title: '先清淤，再修漏点', note: '用有限预算降低今年的风险。', cost: 3, life: 4, jobs: 0 },
      { title: '发预警，备抽水泵', note: '暂缓维修，积水隐患依旧。', cost: 0, life: -3, jobs: 0 },
    ],
  },
  {
    title: '工业园来了一个大订单',
    brief: '一家企业能带来新岗位，但要求市里帮忙改造厂房。现有小企业也在等支持。',
    options: [
      { title: '支持一批本地小企业', note: '分批提供设备补助，让多个企业扩岗。', cost: 5, life: 1, jobs: 5 },
      { title: '分期建设通用厂房', note: '按公开条件招租，让新订单落地。', cost: 8, life: 0, jobs: 8 },
      { title: '先组织企业拼单', note: '优先用园区现有产能接部分订单。', cost: 0, life: 0, jobs: 2 },
    ],
  },
  {
    title: '通勤线路需要调整',
    brief: '新区的居民要倒两趟公交才能上班，郊区晚班车也常常不够。',
    options: [
      { title: '增加一条直达公交', note: '新区通勤时间明显缩短。', cost: 6, life: 6, jobs: 1 },
      { title: '增加高峰和夜间班次', note: '先让现有线路更好用。', cost: 3, life: 4, jobs: 0 },
      { title: '调整发车时间', note: '尽量让乘客换乘时少等一班车。', cost: 0, life: 1, jobs: 0 },
    ],
  },
  {
    title: '学校加固项目怎么安排？',
    brief: '一所学校需要加固。家长担心安全，施工方提交的报价有明显差异。',
    options: [
      { title: '公开比选后全面加固', note: '安排临时教室，再启动施工。', cost: 6, life: 6, jobs: 1 },
      { title: '先加固风险最高的楼栋', note: '优先处理最紧迫的隐患。', cost: 3, life: 3, jobs: 0 },
      { title: '接受未经核验的低价方案', note: '可以提前开工，年底会核查材料质量。', cost: 0, life: 4, jobs: 0, finding: '学校加固的材料核查发现质量问题，必须返工。' },
    ],
  },
  {
    title: '高温来了，电力跟得上吗？',
    brief: '连日高温让社区用电紧张，老旧线路可能在晚高峰掉电。',
    options: [
      { title: '升级老小区的供电线路', note: '直接减轻高峰期停电。', cost: 6, life: 6, jobs: 1 },
      { title: '设置纳凉点，安排巡检', note: '先保护老人等最容易受影响的居民。', cost: 3, life: 4, jobs: 0 },
      { title: '公布错峰用电提醒', note: '维持现有安排，部分小区仍受影响。', cost: 0, life: -2, jobs: 0 },
    ],
  },
  {
    title: '老市场要改造，摊主怎么办？',
    brief: '老市场有安全隐患。摊主担心施工期间没地方做生意。',
    options: [
      { title: '设临时摊区并分段施工', note: '减轻停业冲击，同时处理设施隐患。', cost: 5, life: 5, jobs: 3 },
      { title: '只改水电和消防', note: '用较少预算先把安全底线补上。', cost: 3, life: 3, jobs: 1 },
      { title: '先规范现有摊位', note: '保住营业，修缮留待以后安排。', cost: 0, life: 0, jobs: 1 },
    ],
  },
  {
    title: '小河污染影响居民',
    brief: '居民反映河道气味重，有企业的排水需要专业取样检查。',
    options: [
      { title: '溯源检测并修复受损河段', note: '查明来源，也处理积累的问题。', cost: 6, life: 6, jobs: 1 },
      { title: '委托检测，先处理最严重处', note: '优先消除影响居民的一段。', cost: 3, life: 3, jobs: 0 },
      { title: '先清理漂浮垃圾', note: '清理见效快，排污问题继续存在。', cost: 0, life: -2, jobs: 0 },
    ],
  },
  {
    title: '供暖改造进度落后',
    brief: '有几个小区仍在等新管道。月底要上报进度，你需要决定怎么收尾。',
    options: [
      { title: '增派队伍，优先交付急需小区', note: '加快实际交付，缓解入冬用暖压力。', cost: 6, life: 7, jobs: 0 },
      { title: '提供临时供暖并公开工期', note: '先保障居民基本需求，公布延期安排。', cost: 3, life: 4, jobs: 0 },
      { title: '把未验收小区提前报完工', note: '省下当月预算，年底会逐户抽查。', cost: 0, life: -4, jobs: 0, finding: '供暖验收发现提前上报完工，实际交付进度已更正。' },
    ],
  },
  {
    title: '年轻人找工作，企业找不到人',
    brief: '学校有毕业生，园区有用工需求，但岗位和技能对不上。',
    options: [
      { title: '联合企业开实习培训班', note: '给毕业生积累对口经验的机会。', cost: 5, life: 1, jobs: 6 },
      { title: '办按行业分场的招聘会', note: '改善岗位信息匹配。', cost: 3, life: 0, jobs: 4 },
      { title: '建立免费岗位登记', note: '用低成本增加岗位信息的覆盖。', cost: 0, life: 0, jobs: 2 },
    ],
  },
  {
    title: '年底最后一笔资金怎么用？',
    brief: '还有一些便民工程需要收尾。你也可以多留一些资金应对明年开支。',
    options: [
      { title: '完成最后一批便民工程', note: '尽快改善居民身边的设施。', cost: 6, life: 6, jobs: 2 },
      { title: '只完成最急的项目', note: '改善一部分设施，留下部分结余。', cost: 3, life: 3, jobs: 1 },
      { title: '转入明年应急储备', note: '这笔钱留给下个任期。', cost: 0, life: 0, jobs: 0 },
    ],
  },
];
