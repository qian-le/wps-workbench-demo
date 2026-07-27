/* Demo data is deliberately stable. Live mode uses only same-origin /api. */
window.DataService = (() => {
  const key = 'wps-demo-todos-v1';
  const delay = (value) => new Promise((resolve) => setTimeout(() => resolve(value), AppConfig.mode === 'demo' ? 80 : 0));

  const demoTodos = [
    { id: 'AF20260724001', taskId: 'task-AF20260724001', affairId: 'AF20260724001', workflowInstanceId: 'WF20260724001', businessNumber: 'AP-2026-018', title: '审批 Q3 协作空间预算', status: 'approving', owner: '陈静', date: '今天' },
    { id: 'AF20260724002', taskId: 'task-AF20260724002', affairId: 'AF20260724002', workflowInstanceId: 'WF20260724002', businessNumber: 'AP-2026-017', title: '确认销售周会会议纪要', status: 'approving', owner: '刘洋', date: '今天' },
    { id: 'AF20260724004', taskId: 'task-AF20260724004', affairId: 'AF20260724004', workflowInstanceId: 'WF20260724004', businessNumber: 'AP-2026-012', title: '归档产品发布复盘文档', status: 'completed', owner: '王蕾', date: '昨天' }
  ];

  const workContextGroups = [
    {
      id: 'today',
      label: '今天的工作',
      cards: [
        {
          id: 'ctx-meeting',
          type: 'meeting',
          icon: '📅',
          title: '项目周会',
          info: '今天 10:00 · 协作空间 V2.0',
          detail: '5人参会 · 陈静主持',
          deeplink: 'ksoxz://xz.wps.cn/home?tab=meeting'
        },
        {
          id: 'ctx-document',
          type: 'document',
          icon: '📄',
          title: '项目周会纪要.docx',
          info: '今天更新 · WPS 云文档',
          detail: '刘洋 · 30分钟前编辑',
          deeplink: 'ksoxz://xz.wps.cn/home?tab=document'
        },
        {
          id: 'ctx-message',
          type: 'message',
          icon: '💬',
          title: '产品协作项目群',
          info: '3 条未读 · 风险与进度讨论',
          detail: '12位成员 · 王蕾最后发言',
          deeplink: 'ksoxz://xz.wps.cn/home?tab=message'
        }
      ]
    },
    {
      id: 'recent',
      label: '最近访问',
      cards: [
        {
          id: 'ctx-calendar',
          type: 'calendar',
          icon: '📆',
          title: '客户方案评审',
          info: '明天 10:30 · 在线会议',
          detail: '3人参会 · 陈静组织',
          deeplink: 'ksoxz://xz.wps.cn/home?tab=calendar'
        },
        {
          id: 'ctx-recent-doc',
          type: 'document',
          icon: '📊',
          title: 'Q3 产品路线图.xlsx',
          info: '昨天更新 · WPS 云文档',
          detail: '陈静 · 共享给5人',
          deeplink: 'ksoxz://xz.wps.cn/home?tab=document'
        },
        {
          id: 'ctx-todo',
          type: 'todo',
          icon: '✅',
          title: '待办事项',
          info: '2项待审批 · 1项已结束',
          detail: 'OA系统同步',
          deeplink: 'ksoxz://xz.wps.cn/home?tab=message'
        }
      ]
    }
  ];

  const data = {
    comateSessions: [
      {
        id: 'comate-1',
        name: '项目周会复盘',
        kind: 'AI 任务 · 项目协作',
        avatar: '复',
        time: '10:20',
        lastMessage: '本周关键进展和风险已整理完成。',
        unread: 1,
        messages: [
          {
            type: 'comate',
            content: '项目周会复盘分析完成，以下为整理结果：\n\n本周关键进展\n• 协作空间 V2.0 设计评审通过\n• 前端框架搭建完成，核心组件进入联调\n• WPS 原生能力接入方案已确认\n\n当前风险\n• 接口联调延期 2 天，需协调测试资源\n• 待开通通讯录权限影响用户同步\n\n待确认事项\n• 中栏 Comate 嵌入技术方案需金山确认\n• OA 对接范围待业务方确认\n\n下一步建议\n• 优先解决接口联调阻塞\n• 启动 OA 需求调研',
            files: [
              { type: 'DOCX', name: '项目周会纪要.docx', icon: 'W' },
              { type: 'XLSX', name: 'Q3项目路线图.xlsx', icon: 'X' }
            ]
          }
        ]
      },
      {
        id: 'comate-2',
        name: '销售周会纪要整理',
        kind: 'AI 任务 · 文档处理',
        avatar: '销',
        time: '昨天',
        lastMessage: '已提取关键销售指标和行动项。',
        unread: 0,
        messages: [
          {
            type: 'comate',
            content: '销售周会纪要整理完成：\n\n关键指标\n• 本周签约金额：120 万\n• 新增客户：8 家\n• 回款率：85%\n\n行动项\n• 刘洋跟进 A 客户合同（周五前）\n• 王蕾准备下周提案'
          }
        ]
      },
      {
        id: 'comate-3',
        name: '项目风险分析',
        kind: 'AI 任务 · 风险识别',
        avatar: '险',
        time: '昨天',
        lastMessage: '已识别 3 项高风险事项。',
        unread: 0,
        messages: [
          {
            type: 'comate',
            content: '项目风险分析完成：\n\n🔴 高风险\n• 通讯录权限未开通（阻塞用户同步）\n\n🟡 中风险\n• 接口联调延期 2 天\n• 测试环境资源不足\n\n🟢 低风险\n• OA 对接范围待确认'
          }
        ]
      },
      {
        id: 'comate-4',
        name: '产品发布复盘',
        kind: 'AI 任务 · 复盘分析',
        avatar: '发',
        time: '上周',
        lastMessage: '已生成发布复盘报告。',
        unread: 0,
        messages: [
          {
            type: 'comate',
            content: '产品发布复盘完成：\n\n发布目标\n• 新功能上线率：100%\n• 用户反馈收集：156 条\n• 系统稳定性：99.9%\n\n改进建议\n• 提前准备回滚方案\n• 增加灰度发布比例'
          }
        ]
      }
    ]
  };

  const request = async (path, options = {}) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AppConfig.timeout);
    try {
      const response = await fetch(`${AppConfig.apiBase}/api${path}`, { ...options, signal: controller.signal });
      let payload = {};
      try { payload = await response.json(); } catch (_) { payload = {}; }
      if (!response.ok) {
        const error = new Error(payload.error || `HTTP ${response.status}`);
        error.status = response.status;
        error.code = payload.error || 'live_request_failed';
        error.details = payload;
        throw error;
      }
      return payload;
    } finally {
      clearTimeout(timer);
    }
  };

  const savedTodos = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key));
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  };

  const allTodos = () => [...savedTodos(), ...demoTodos];

  const liveOrDemo = (demo, path) =>
    AppConfig.mode === 'demo' ? delay(demo()) : request(path);

  // OA 接口方法 - demo 模式使用本地数据
  const getOATodos = async () => {
    if (AppConfig.mode === 'demo') {
      console.log('[DataService] Demo mode: using local OA todos');
      return window.DemoTaskData.getTodos();
    }
    try {
      const response = await request('/oa/todos');
      return response;
    } catch (error) {
      console.error('[DataService] getOATodos failed:', error);
      throw error;
    }
  };

  const getOAWorkflowDetail = async (instanceId) => {
    if (!instanceId) {
      throw new Error('instanceId is required');
    }
    if (AppConfig.mode === 'demo') {
      console.log('[DataService] Demo mode: using local workflow detail');
      // 演示模式不直接支持 workflowInstanceId，返回空
      return { success: false, error: { code: 'NOT_SUPPORTED', message: '演示模式不支持直接查询流程详情' } };
    }
    try {
      const response = await request(`/oa/workflows/${instanceId}`);
      return response;
    } catch (error) {
      console.error('[DataService] getOAWorkflowDetail failed:', error);
      throw error;
    }
  };

  /**
   * 获取任务详情（统一接口）
   * @param {string} taskId - 任务 ID
   * @returns {Promise<Object>} 统一 TaskDetail
   */
  const getTaskDetail = async (taskId) => {
    if (!taskId) {
      throw new Error('taskId is required');
    }
    if (AppConfig.mode === 'demo') {
      console.log('[DataService] Demo mode: using local task detail for', taskId);
      return window.DemoTaskData.getTaskDetail(taskId);
    }
    try {
      const response = await request(`/assistant/tasks/${encodeURIComponent(taskId)}`);
      return response;
    } catch (error) {
      console.error('[DataService] getTaskDetail failed:', error);
      throw error;
    }
  };

  const getOADepartments = async () => {
    if (AppConfig.mode === 'demo') {
      return { success: true, data: [] };
    }
    try {
      const response = await request('/oa/departments');
      return response;
    } catch (error) {
      console.error('[DataService] getOADepartments failed:', error);
      throw error;
    }
  };

  return {
    getWorkContext: () => workContextGroups,
    getComateSessions: () => liveOrDemo(() => data.comateSessions, '/comate/sessions'),
    getTodoList: () => liveOrDemo(allTodos, '/todo/list'),
    getOATodos,
    getOAWorkflowDetail,
    getTaskDetail,
    getOADepartments,
    getDemoScenario(prompt) {
      const scenarios = {
        '整理会议纪要': {
          userMessage: '帮我整理今天的项目周会纪要，提取关键结论、责任人和待确认事项',
          response: {
            content: '会议纪要整理完成，以下是结构化结果：\n\n会议结论\n• 协作空间 V2.0 进入开发阶段\n• WPS 原生能力接入方案已确认，通讯录优先\n• OA 对接范围缩小至待办审批\n\n责任人与时间\n• 刘洋：完成接口联调（本周五前）\n• 王蕾：准备产品发布会物料（下周一前）\n• 陈静：协调 OA 需求调研（下周三前）\n\n待确认问题\n• 中栏 Comate 嵌入技术方案需金山确认\n• 通讯录权限开通时间未定',
            files: [{ type: 'DOCX', name: '项目周会纪要_整理版.docx', icon: 'W' }]
          }
        },
        '汇总项目周报': {
          userMessage: '汇总本周项目进展，生成周报表格',
          response: {
            content: '本周项目周报汇总完成：\n\n本周进展\n• 协作空间 V2.0 设计评审通过\n• 前端框架搭建完成，核心组件进入联调\n• WPS 原生能力接入方案已确认\n\n风险与阻塞\n• 接口联调延期 2 天，需协调测试资源\n• 待开通通讯录权限影响用户同步\n\n下周计划\n• 完成接口联调和单元测试\n• 启动 OA 需求调研\n• 准备产品发布会演示素材',
            files: [{ type: 'XLSX', name: '项目周报_Q3_W3.xlsx', icon: 'X' }]
          }
        },
        '识别风险与待办': {
          userMessage: '分析当前项目风险，识别需要创建 OA 待办的事项',
          response: {
            content: '风险分析完成，以下事项建议创建 OA 待办：\n\n风险等级\n🔴 高风险：通讯录权限未开通，影响用户同步\n🟡 中风险：接口联调延期 2 天\n🟢 低风险：OA 对接范围待确认\n\n建议动作\n• 联系 WPS 技术支持开通 kso.contact.read 权限\n• 协调测试资源优先解决联调阻塞\n• 安排 OA 需求调研会议\n\n已形成 OA 待办草稿（演示）\n请在右侧点击 "新建待办" 确认创建以下待办：\n1. 申请通讯录权限（审批流程）\n2. 接口联调资源协调（任务）\n3. OA 需求调研会议（日程）\n\n注意：当前为演示模式，待办需手动确认创建',
            files: []
          }
        }
      };
      return scenarios[prompt] || null;
    },
    async createTodo({ title, status }) {
      if (AppConfig.mode !== 'demo') {
        throw new Error('正式待办写入需要用户确认，当前 live 阶段仅开放只读接口');
      }
      const todo = {
        id: `AP-${Date.now().toString().slice(-6)}`,
        title,
        status: status === 'completed' ? 'completed' : 'approving',
        owner: '陈静',
        date: '刚刚'
      };
      const items = savedTodos();
      items.unshift(todo);
      localStorage.setItem(key, JSON.stringify(items));
      return delay(todo);
    }
  };
})();
