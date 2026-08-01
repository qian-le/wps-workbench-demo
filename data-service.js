/* Demo data is deliberately stable. Live mode uses only same-origin /api. */
window.DataService = (() => {
  const key = 'wps-demo-todos-v1';
  const delay = (value) => new Promise((resolve) => setTimeout(() => resolve(value), AppConfig.mode === 'demo' ? 80 : 0));

  const demoTodos = [
    { id: 'AF20260724001', taskId: 'task-AF20260724001', affairId: 'AF20260724001', workflowInstanceId: 'WF20260724001', businessNumber: 'AP-2026-018', title: '审批 Q3 协作空间预算', status: 'approving', owner: '陈静', date: '今天' },
    { id: 'AF20260724002', taskId: 'task-AF20260724002', affairId: 'AF20260724002', workflowInstanceId: 'WF20260724002', businessNumber: 'AP-2026-017', title: '确认销售周会会议纪要', status: 'approving', owner: '刘洋', date: '今天' },
    { id: 'AF20260724004', taskId: 'task-AF20260724004', affairId: 'AF20260724004', workflowInstanceId: 'WF20260724004', businessNumber: 'AP-2026-012', title: '归档产品发布复盘文档', status: 'completed', owner: '王蕾', date: '昨天' }
  ];

  const data = {
    comateSessions: [
      {
        id: 'comate-today',
        name: '今日任务',
        roleName: '今日任务助理',
        capabilities: [
          { id: 'today-task-summary', name: '今日任务汇总' },
          { id: 'deadline-reminder', name: '临期任务提醒' },
          { id: 'task-management-tracking', name: '任务管理与跟踪' }
        ],
        defaultActivity: '今日任务汇总',
        purpose: '每天汇总日程、待办和重点工作',
        placeholder: '继续询问今日任务，例如：只看今天到期的事项',
        demoReply: '已重新检查当前演示数据。你可以继续问我：哪些任务今天到期、哪些事项需要优先处理，或帮你按时间安排执行顺序。',
        avatar: '今',
        time: '刚刚',
        lastMessage: '今天 6 项安排，2 项需要优先处理',
        unread: 0,
        messages: [
          {
            type: 'comate',
            activity: '今日任务汇总',
            content: '早上好，已完成 7 月 30 日今日任务汇总。\n\n今天共有 6 项安排\n\n优先处理\n• 09:30 审批 Q3 协作空间预算（今天到期）\n• 11:00 确认销售周会会议纪要（需要回复）\n\n日程安排\n• 10:00 项目周会｜协作空间 V2.0\n• 14:30 客户方案评审｜线上会议\n\n继续推进\n• 完成 WPS 工作台宿主验证\n• 整理泛微 OA 接入问题清单\n\n建议先处理两项临期任务；右侧“执行与反馈”已同步展示相关事项。'
          }
        ]
      },
      {
        id: 'comate-ppt',
        name: 'PPT 制作',
        roleName: 'PPT 创作助理',
        capabilities: [
          { id: 'ppt-generation', name: 'PPT生成' },
          { id: 'document-delivery-check', name: '文档交付检查' },
          { id: 'cross-department-material-collection', name: '跨部门材料收集协调' }
        ],
        defaultActivity: 'PPT 方案整理',
        purpose: '根据提供的材料策划和生成演示文稿',
        placeholder: '上传材料并说明汇报对象、时长和页面数量',
        demoReply: '可以，请添加 Word、PDF、表格或图片材料，并告诉我汇报对象、时长和希望的页面数量。',
        avatar: 'P',
        time: '昨天',
        lastMessage: '等待上传项目汇报材料',
        unread: 0,
        messages: [
          {
            type: 'comate',
            activity: 'PPT 制作准备',
            content: 'PPT 制作工作区已就绪。\n\n请添加需要整理的材料，并说明：\n• 汇报对象\n• 演讲时长\n• 期望页数\n• 视觉风格\n\n我会先给出内容结构和页面大纲，再生成演示文稿。'
          }
        ]
      },
      {
        id: 'comate-minutes',
        name: '会议纪要',
        roleName: '会议纪要助理',
        capabilities: [
          { id: 'post-meeting-action-loop', name: '会后行动闭环' },
          { id: 'people-collaboration-profile', name: '人员协作画像' },
          { id: 'task-management-tracking', name: '任务管理与跟踪' }
        ],
        defaultActivity: '会议纪要整理',
        purpose: '整理会议录音、转写稿、结论和行动项',
        placeholder: '添加会议录音或转写稿，生成纪要与行动项',
        demoReply: '可以，添加录音或转写稿后，我会提取结论、责任人、截止时间和待确认事项。',
        avatar: '会',
        time: '昨天',
        lastMessage: '等待添加会议录音或转写稿',
        unread: 0,
        messages: [
          {
            type: 'comate',
            activity: '会议纪要准备',
            content: '会议纪要工作区已就绪。\n\n添加会议录音、转写稿或聊天记录后，我将固定输出：\n• 会议结论\n• 行动项与责任人\n• 截止时间\n• 风险和待确认事项'
          }
        ]
      },
      {
        id: 'comate-weekly',
        name: '周报生成',
        roleName: '周报助理',
        capabilities: [
          { id: 'periodic-report-generation', name: '日/周/月报生成' },
          { id: 'document-delivery-check', name: '文档交付检查' },
          { id: 'data-anomaly-alert', name: '数据异动告警' }
        ],
        defaultActivity: '周报汇总',
        purpose: '汇总本周进展、风险和下周计划',
        placeholder: '添加本周材料，生成结构化周报',
        demoReply: '请添加本周任务、会议纪要或项目资料，我会整理为进展、风险和下周计划。',
        avatar: '周',
        time: '上周',
        lastMessage: '等待汇总本周项目材料',
        unread: 0,
        messages: [
          {
            type: 'comate',
            activity: '周报工作区准备',
            content: '周报工作区已就绪。请添加本周材料，我会整理为：本周进展、关键成果、风险阻塞和下周计划。'
          }
        ]
      },
      {
        id: 'comate-reminder',
        name: '临期任务提醒',
        roleName: '任务提醒助理',
        capabilities: [
          { id: 'deadline-reminder', name: '临期任务提醒' },
          { id: 'task-management-tracking', name: '任务管理与跟踪' },
          { id: 'today-task-summary', name: '今日任务汇总' }
        ],
        defaultActivity: '临期任务检查',
        purpose: '追踪临期、逾期和需要催办的事项',
        placeholder: '查询临期任务，例如：未来 3 天有哪些事项到期',
        demoReply: '你可以查询今天、未来 3 天或本周到期的事项，我会按紧急程度整理。',
        avatar: '提',
        time: '上周',
        lastMessage: '发现 2 项今天到期的任务',
        unread: 2,
        messages: [
          {
            type: 'comate',
            activity: '临期任务检查',
            content: '已发现 2 项今天到期的任务，以及 1 项将在未来 3 天内到期的任务。需要时我可以按紧急程度继续展开。'
          }
        ]
      },
      {
        id: 'comate-alert',
        name: '数据异动告警',
        roleName: '数据分析助理',
        capabilities: [
          { id: 'data-anomaly-alert', name: '数据异动告警' },
          { id: 'periodic-report-generation', name: '日/周/月报生成' },
          { id: 'document-delivery-check', name: '文档交付检查' }
        ],
        defaultActivity: '数据异动分析',
        purpose: '分析业务数据变化和异常信号',
        placeholder: '选择数据源或上传表格，检查异常变化',
        demoReply: '请添加表格或选择业务数据源，我会检查异常变化并说明影响。',
        avatar: '数',
        time: '7 月 25 日',
        lastMessage: '等待选择需要监控的数据源',
        unread: 0,
        messages: [
          {
            type: 'comate',
            activity: '数据源检查',
            content: '数据异动工作区已就绪。请添加表格或选择业务数据源，我会标出异常变化、可能原因和影响范围。'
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
      const response = window.DemoTaskData.getTodos();
      const items = [...savedTodos(), ...(response.data?.items || [])];
      return { ...response, data: { items, total: items.length } };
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
      const saved = savedTodos().find((todo) => todo.taskId === taskId);
      if (saved) {
        return {
          success: true,
          data: {
            id: saved.taskId,
            source: { type: 'oa', system: 'local-demo', sourceId: saved.workflowInstanceId },
            businessNumber: saved.businessNumber,
            title: saved.title,
            status: saved.status,
            priority: saved.priority,
            applicant: saved.applicant,
            createdAt: saved.createdAt,
            deadline: saved.deadline,
            completedAt: null,
            currentNode: { id: 'DEMO-NODE', name: '待处理', handlerName: '陈静' },
            formSummary: [{ label: '事项来源', value: '本机创建的演示待办' }],
            approvalHistory: [{ nodeName: '创建待办', operatorName: '陈静', action: 'submit', comment: null, operatedAt: saved.createdAt }],
            relatedResources: []
          },
          traceId: `demo-${Date.now()}`
        };
      }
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
    getComateSessions: () => liveOrDemo(() => data.comateSessions, '/comate/sessions'),
    getTodoList: () => liveOrDemo(allTodos, '/todo/list'),
    getOATodos,
    getOAWorkflowDetail,
    getTaskDetail,
    getOADepartments,
    async createTodo({ title }) {
      if (AppConfig.mode !== 'demo') {
        throw new Error('正式待办写入需要用户确认，当前 live 阶段仅开放只读接口');
      }
      const timestamp = Date.now();
      const affairId = `AF${timestamp}`;
      const createdAt = new Date(timestamp).toISOString();
      const todo = {
        id: affairId,
        taskId: `task-${affairId}`,
        affairId,
        workflowInstanceId: `WF${timestamp}`,
        businessNumber: `DEMO-${timestamp.toString().slice(-6)}`,
        title,
        businessState: 'pending',
        status: 'pending',
        priority: 'normal',
        applicant: { id: 'DEMO-USER', name: '陈静', department: { id: 'DEMO-DEPT', name: '我的待办' } },
        createdAt,
        deadline: null,
        category: '个人待办',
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
