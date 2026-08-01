/**
 * @description 演示模式本地 TaskDetail 数据
 * @note 与后端 TaskDetail 契约完全一致
 */

// 演示待办列表
const DEMO_TODO_LIST = [
  {
    id: 'AF20260724001',
    taskId: 'task-AF20260724001',
    affairId: 'AF20260724001',
    workflowInstanceId: 'WF20260724001',
    businessNumber: 'AP-2026-018',
    title: '审批 Q3 协作空间预算',
    businessState: 'pending',
    status: 'pending',
    priority: 'high',
    applicant: { id: 'USER001', name: '张明', department: { id: 'DEPT001', name: '行政部' } },
    createdAt: '2026-07-24T09:30:00+08:00',
    deadline: '2026-07-26T18:00:00+08:00',
    category: '采购审批'
  },
  {
    id: 'AF20260724002',
    taskId: 'task-AF20260724002',
    affairId: 'AF20260724002',
    workflowInstanceId: 'WF20260724002',
    businessNumber: 'AP-2026-017',
    title: '确认销售周会会议纪要',
    businessState: 'unread',
    status: 'pending',
    priority: 'urgent',
    applicant: { id: 'USER002', name: '李华', department: { id: 'DEPT002', name: '市场部' } },
    createdAt: '2026-07-23T14:20:00+08:00',
    deadline: '2026-07-25T18:00:00+08:00',
    category: '方案审批'
  },
  {
    id: 'AF20260724004',
    taskId: 'task-AF20260724004',
    affairId: 'AF20260724004',
    workflowInstanceId: 'WF20260724004',
    businessNumber: 'AP-2026-012',
    title: '归档产品发布复盘文档',
    businessState: 'handled',
    status: 'completed',
    priority: 'normal',
    applicant: { id: 'USER004', name: '周敏', department: { id: 'DEPT004', name: '产品部' } },
    createdAt: '2026-07-20T10:00:00+08:00',
    deadline: '2026-07-24T18:00:00+08:00',
    completedAt: '2026-07-22T09:45:00+08:00',
    category: '项目管理'
  },
  {
    id: 'AF20260724005',
    taskId: 'task-AF20260724005',
    affairId: 'AF20260724005',
    workflowInstanceId: 'WF20260724005',
    businessNumber: 'NT-2026-006',
    title: '查阅信息安全制度更新',
    businessState: 'read',
    status: 'completed',
    priority: 'normal',
    applicant: { id: 'USER005', name: '赵宁', department: { id: 'DEPT005', name: '信息安全部' } },
    createdAt: '2026-07-22T15:00:00+08:00',
    deadline: null,
    completedAt: '2026-07-23T09:10:00+08:00',
    category: '制度通知'
  }
];

// 演示 TaskDetail 数据（与后端契约一致）
const DEMO_TASK_DETAILS = {
  'task-AF20260724001': {
    id: 'task-AF20260724001',
    source: { type: 'oa', system: 'seeyon-oa', sourceId: 'WF20260724001' },
    businessNumber: 'AP-2026-018',
    title: '审批 Q3 协作空间预算',
    status: 'processing',
    priority: 'high',
    applicant: {
      id: 'USER001',
      name: '张明',
      department: { id: 'DEPT001', name: '行政部' }
    },
    createdAt: '2026-07-24T09:30:00+08:00',
    deadline: '2026-07-26T18:00:00+08:00',
    completedAt: null,
    currentNode: {
      id: 'NODE003',
      name: '部门经理审批',
      handlerName: '陈静'
    },
    formSummary: [
      { label: '申请事由', value: '因业务扩展需要，申请采购笔记本电脑 5 台' },
      { label: '预算金额', value: '35000 元' },
      { label: '供应商', value: '待定' }
    ],
    approvalHistory: [
      { nodeName: '申请人提交', operatorName: '张明', action: 'submit', comment: null, operatedAt: '2026-07-24T09:30:00+08:00' },
      { nodeName: '直属主管审批', operatorName: '刘洋', action: 'approve', comment: '同意采购，请部门经理审批', operatedAt: '2026-07-24T10:45:00+08:00' }
    ],
    relatedResources: []
  },
  'task-AF20260724002': {
    id: 'task-AF20260724002',
    source: { type: 'oa', system: 'seeyon-oa', sourceId: 'WF20260724002' },
    businessNumber: 'AP-2026-017',
    title: '确认销售周会会议纪要',
    status: 'processing',
    priority: 'urgent',
    applicant: {
      id: 'USER002',
      name: '李华',
      department: { id: 'DEPT002', name: '市场部' }
    },
    createdAt: '2026-07-23T14:20:00+08:00',
    deadline: '2026-07-25T18:00:00+08:00',
    completedAt: null,
    currentNode: {
      id: 'NODE002',
      name: '市场总监审批',
      handlerName: '王磊'
    },
    formSummary: [
      { label: '推广主题', value: 'Q3 新品发布会暨渠道伙伴大会' },
      { label: '预算金额', value: '150000 元' },
      { label: '推广渠道', value: '线上广告、线下活动、媒体合作' }
    ],
    approvalHistory: [
      { nodeName: '申请人提交', operatorName: '李华', action: 'submit', comment: null, operatedAt: '2026-07-23T14:20:00+08:00' },
      { nodeName: '直属主管审批', operatorName: '赵强', action: 'approve', comment: '方案可行，请市场总监审批', operatedAt: '2026-07-24T09:15:00+08:00' }
    ],
    relatedResources: []
  },
  'task-AF20260724004': {
    id: 'task-AF20260724004',
    source: { type: 'oa', system: 'seeyon-oa', sourceId: 'WF20260724004' },
    businessNumber: 'AP-2026-012',
    title: '归档产品发布复盘文档',
    status: 'completed',
    priority: 'normal',
    applicant: {
      id: 'USER004',
      name: '周敏',
      department: { id: 'DEPT004', name: '产品部' }
    },
    createdAt: '2026-07-20T10:00:00+08:00',
    deadline: '2026-07-24T18:00:00+08:00',
    completedAt: '2026-07-22T09:45:00+08:00',
    currentNode: null,
    formSummary: [
      { label: '文档类型', value: '项目复盘报告' },
      { label: '项目名称', value: '协作空间 V2.0' },
      { label: '归档原因', value: '项目已完成，按流程归档复盘文档' }
    ],
    approvalHistory: [
      { nodeName: '申请人提交', operatorName: '周敏', action: 'submit', comment: null, operatedAt: '2026-07-20T10:00:00+08:00' },
      { nodeName: '直属主管审批', operatorName: '陈静', action: 'approve', comment: '复盘内容完整，同意归档', operatedAt: '2026-07-21T14:30:00+08:00' },
      { nodeName: '知识库管理员审批', operatorName: '刘洋', action: 'approve', comment: '已归档至产品知识库', operatedAt: '2026-07-22T09:45:00+08:00' }
    ],
    relatedResources: []
  },
  'task-AF20260724005': {
    id: 'task-AF20260724005',
    source: { type: 'oa', system: 'enterprise-oa-demo', sourceId: 'WF20260724005' },
    businessNumber: 'NT-2026-006',
    title: '查阅信息安全制度更新',
    status: 'completed',
    priority: 'normal',
    applicant: {
      id: 'USER005',
      name: '赵宁',
      department: { id: 'DEPT005', name: '信息安全部' }
    },
    createdAt: '2026-07-22T15:00:00+08:00',
    deadline: null,
    completedAt: '2026-07-23T09:10:00+08:00',
    currentNode: null,
    formSummary: [
      { label: '通知类型', value: '信息安全制度更新' },
      { label: '发布部门', value: '信息安全部' },
      { label: '阅读状态', value: '已阅' }
    ],
    approvalHistory: [
      { nodeName: '通知发布', operatorName: '赵宁', action: 'submit', comment: null, operatedAt: '2026-07-22T15:00:00+08:00' },
      { nodeName: '用户查阅', operatorName: '陈静', action: 'complete', comment: null, operatedAt: '2026-07-23T09:10:00+08:00' }
    ],
    relatedResources: []
  }
};

// 导出演示数据
window.DemoTaskData = {
  todoList: DEMO_TODO_LIST,
  taskDetails: DEMO_TASK_DETAILS,
  
  /**
   * 获取演示待办列表
   */
  getTodos() {
    return {
      success: true,
      data: { items: DEMO_TODO_LIST, total: DEMO_TODO_LIST.length }
    };
  },
  
  /**
   * 获取演示任务详情
   * @param {string} taskId
   * @returns {Object}
   */
  getTaskDetail(taskId) {
    const detail = DEMO_TASK_DETAILS[taskId];
    if (detail) {
      return { success: true, data: detail, traceId: `demo-${Date.now()}` };
    }
    return {
      success: false,
      error: { code: 'TASK_NOT_FOUND', message: '任务不存在或已删除', retryable: false },
      traceId: `demo-${Date.now()}`
    };
  }
};
