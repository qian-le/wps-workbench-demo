/**
 * @description 前端渲染器（纯渲染，不修改业务状态）
 * @note 只负责将状态渲染为 DOM，不发起请求、不修改状态
 */

const allowedTypes = new Set(['user', 'comate']);
const allowedStatuses = new Set(['approving', 'completed']);

const $ = (id) => document.getElementById(id);

const make = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
};

/**
 * 渲染上下文卡片
 * @param {Object} state - 状态对象
 * @param {Object} actions - 动作回调
 */
function renderContextCards(state, actions = {}) {
  const container = $('contextCards');
  if (!container) return;
  container.replaceChildren();

  state.contextGroups.forEach((group) => {
    const section = make('section', null, 'context-group');
    const label = make('h3', group.label, 'context-group-label');
    section.append(label);

    group.cards.forEach((card) => {
      const article = make('article', null, 'context-card');
      article.setAttribute('aria-pressed', String(state.selectedContexts.has(card.id)));
      if (state.selectedContexts.has(card.id)) {
        article.classList.add('card-selected-animate');
      }

      const header = make('div', null, 'card-header');
      const icon = make('span', card.icon, `card-icon ${card.type}`);
      const info = make('div', null, 'card-info');
      info.append(make('strong', card.title), make('small', card.info));
      if (card.detail) {
        info.append(make('span', card.detail, 'card-detail'));
      }
      header.append(icon, info);

      const actionsDiv = make('div', null, 'card-actions');

      const selectBtn = make('button',
        state.selectedContexts.has(card.id) ? '已选择 ✓' : '选择',
        'card-select-btn'
      );
      selectBtn.type = 'button';
      selectBtn.setAttribute('aria-pressed', String(state.selectedContexts.has(card.id)));
      selectBtn.addEventListener('click', () => {
        if (actions.onToggleContext) {
          actions.onToggleContext(card.id);
        }
      });

      const openLink = make('a', '在 WPS 中打开', 'card-open-link');
      openLink.href = card.deeplink;
      openLink.setAttribute('aria-label', `在 WPS 中打开 ${card.title}`);

      actionsDiv.append(selectBtn, openLink);
      article.append(header, actionsDiv);
      section.append(article);
    });

    container.append(section);
  });
}

/**
 * 渲染上下文摘要
 * @param {Object} state - 状态对象
 */
function renderContextSummary(state) {
  const allCards = state.contextGroups.flatMap((g) => g.cards);
  const selectedCards = allCards.filter((c) => state.selectedContexts.has(c.id));

  // 左栏内联摘要
  const inline = $('contextSummaryInline');
  if (inline) {
    if (selectedCards.length > 0) {
      inline.classList.add('visible');
      inline.replaceChildren();
      const text = make('span', `已选择 ${selectedCards.length} 项内容`);
      const tags = make('div', null, 'summary-tags');
      selectedCards.forEach((c) => {
        tags.append(make('span', c.title, 'summary-tag'));
      });
      inline.append(text, tags);
    } else {
      inline.classList.remove('visible');
      inline.replaceChildren();
    }
  }

  // 中栏摘要
  const middle = $('contextSummary');
  if (middle) {
    if (selectedCards.length > 0) {
      middle.classList.add('visible');
      middle.replaceChildren();
      const label = make('span', `已选择 ${selectedCards.length} 项 WPS 内容`, 'summary-label');
      const items = make('div', null, 'summary-items');
      selectedCards.forEach((c) => {
        items.append(make('span', c.title, 'summary-item'));
      });
      middle.append(label, items);
    } else {
      middle.classList.remove('visible');
      middle.replaceChildren();
    }
  }
}

/**
 * 更新输入框占位符
 * @param {Object} state - 状态对象
 */
function updateComposerPlaceholder(state) {
  const allCards = state.contextGroups.flatMap((g) => g.cards);
  const selectedCards = allCards.filter((c) => state.selectedContexts.has(c.id));
  const input = $('chatInput');

  if (input) {
    if (selectedCards.length > 0) {
      const names = selectedCards.map((c) => c.title).join('、');
      input.placeholder = `基于 ${names}，你想完成什么任务？`;
    } else {
      input.placeholder = '描述你想完成的任务，输入 @ 可以添加 WPS 内容';
    }
  }
}

/**
 * 渲染会话历史
 * @param {Object} state - 状态对象
 * @param {Object} actions - 动作回调
 */
function renderHistory(state, actions = {}) {
  const list = $('historyList');
  if (!list) return;
  list.replaceChildren();

  state.comateSessions.forEach((chat) => {
    const button = make('button', null,
      `history-item${chat.id === state.currentChatId ? ' active' : ''}`
    );
    button.type = 'button';
    button.setAttribute('role', 'option');
    button.append(make('strong', chat.name), make('small', chat.time));
    button.addEventListener('click', () => {
      if (actions.onSwitchChat) {
        actions.onSwitchChat(chat.id);
      }
    });
    list.append(button);
  });
}

/**
 * 渲染聊天消息
 * @param {Object} state - 状态对象
 * @param {Object} actions - 动作回调
 */
function renderMessages(state, actions = {}) {
  const chatArea = document.querySelector('.chat-area');
  if (chatArea) {
    chatArea.classList.toggle('new-task-mode', state.isNewTask);
  }

  const box = $('chatMessages');
  if (!box) return;
  box.replaceChildren();

  if (state.isNewTask) return;

  const chat = state.comateSessions.find(c => c.id === state.currentChatId);
  if (!chat || !chat.messages.length) {
    box.append(make('div', '这是一个新的演示对话。可以让我整理会议纪要、起草协作通知或创建待办。', 'empty-state'));
    return;
  }

  chat.messages.forEach((message) => {
    const type = allowedTypes.has(message.type) ? message.type : 'comate';
    const row = make('article', null, `message ${type}`);
    const body = make('div', null, 'message-body');

    if (Array.isArray(message.files)) {
      const files = make('div', null, 'message-files');
      message.files.forEach((file) => {
        const card = make('button', null, 'message-file');
        card.type = 'button';
        card.append(
          make('span', file.icon, 'message-file-icon'),
          make('span', null, 'message-file-detail')
        );
        card.lastChild.append(make('small', file.type), make('strong', file.name));
        card.addEventListener('click', () => {
          if (actions.onToast) {
            actions.onToast(`Demo 演示：打开 ${file.name}`);
          }
        });
        files.append(card);
      });
      body.append(files);
    }

    body.append(make('div', message.content, 'message-content'));
    row.append(make('span', type === 'user' ? '我' : 'C', 'avatar'), body);
    box.append(row);
  });

  if (state.replyPending) {
    box.append(make('div', 'Comate 正在基于演示数据整理协作建议…', 'typing'));
  }

  box.scrollTop = box.scrollHeight;
}

/**
 * 渲染待办列表
 * @param {Object} state - 状态对象
 * @param {Object[]} filteredTodos - 筛选后的待办
 * @param {Object} actions - 动作回调
 */
function renderTodos(state, filteredTodos, actions = {}) {
  const list = $('todoList');
  const countEl = $('todoCount');
  if (!list) return;

  list.replaceChildren();
  if (countEl) {
    countEl.textContent = `共 ${filteredTodos.length} 条待办`;
  }

  if (!filteredTodos.length) {
    list.append(make('div', '没有匹配的待办', 'empty-state'));
    return;
  }

  filteredTodos.forEach((todo) => {
    const card = make('article', null, 'todo-item');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    // 使用明确的 taskId，不拼接
    const taskId = todo.taskId || `task-${todo.id}`;
    if (!taskId || !taskId.startsWith('task-')) {
      console.error('[renderTodos] Invalid taskId:', { todo, taskId });
      return;
    }
    card.setAttribute('data-task-id', taskId);
    
    const head = make('header');
    head.append(
      make('strong', todo.title),
      make('span',
        todo.status === 'approving' ? '审批中' : '已结束',
        `status ${allowedStatuses.has(todo.status) ? todo.status : 'approving'}`
      )
    );
    card.append(head, make('p', `${todo.businessNumber || todo.id} · ${todo.owner} · ${todo.date}`));
    
    // 绑定点击事件
    card.addEventListener('click', () => {
      const taskId = card.getAttribute('data-task-id');
      if (actions.onSelectTask) {
        actions.onSelectTask(taskId);
      }
    });
    
    // 键盘支持
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const taskId = card.getAttribute('data-task-id');
        if (actions.onSelectTask) {
          actions.onSelectTask(taskId);
        }
      }
    });
    
    list.append(card);
  });
}

/**
 * 统一渲染待办面板
 * @param {Object} todoPanelState - 统一的 TodoPanel 状态
 * @param {Object} actions - 动作回调
 */
function renderTodoPanel(todoPanelState, actions = {}) {
  const container = $('todoPanelContent');
  if (!container) return;
  
  const { status, items, error, selectedTaskId, detail, source, mode } = todoPanelState;
  
  // 清空容器
  container.replaceChildren();
  
  // 如果有选中的任务，显示详情
  if (selectedTaskId && detail.status !== 'idle') {
    renderDetailInPanel(container, detail, actions);
    return;
  }
  
  // 根据状态渲染
  switch (status) {
    case 'loading':
      container.append(make('div', '加载中...', 'oa-loading'));
      break;
      
    case 'error':
      renderErrorState(container, error, actions);
      break;
      
    case 'empty':
      container.append(make('div', '暂无待办事项', 'oa-empty'));
      break;
      
    case 'success':
      renderTodoList(container, items, actions);
      break;
      
    default:
      container.append(make('div', '暂无待办事项', 'oa-empty'));
  }
}

/**
 * 渲染错误状态
 */
function renderErrorState(container, error, actions) {
  const errorDiv = make('div', null, 'oa-error');
  const errorMsg = make('p', error?.message || 'OA 服务异常，请稍后重试');
  const retryBtn = make('button', '重试', 'oa-retry-btn');
  retryBtn.type = 'button';
  retryBtn.addEventListener('click', () => {
    if (actions.onRetry) actions.onRetry();
  });
  
  if (error?.traceId) {
    const traceInfo = make('div', `追踪ID: ${error.traceId}`, 'oa-trace-id');
    errorDiv.append(errorMsg, traceInfo, retryBtn);
  } else {
    errorDiv.append(errorMsg, retryBtn);
  }
  
  container.append(errorDiv);
}

/**
 * 渲染待办列表
 */
function renderTodoList(container, items, actions) {
  if (!items || !items.length) {
    container.append(make('div', '暂无待办事项', 'oa-empty'));
    return;
  }
  
  items.forEach((todo) => {
    const card = make('article', null, 'oa-todo-item');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('data-task-id', todo.taskId);
    
    const head = make('header');
    const title = make('strong', todo.title);
    const priorityClass = todo.priority === 'urgent' ? 'priority-urgent' :
                          todo.priority === 'high' ? 'priority-high' : '';
    if (priorityClass) title.classList.add(priorityClass);
    
    const statusLabel = todo.status === 'pending' ? '待处理' :
                        todo.status === 'processing' ? '处理中' :
                        todo.status === 'completed' ? '已完成' : todo.status;
    const status = make('span', statusLabel, `oa-status ${todo.status}`);
    head.append(title, status);
    
    const info = make('div', null, 'oa-todo-info');
    const applicant = make('span', todo.applicant?.name || '未知');
    const category = make('span', todo.category || '审批');
    const deadline = todo.deadline
      ? make('span', `截止: ${new Date(todo.deadline).toLocaleDateString()}`)
      : null;
    info.append(applicant, category);
    if (deadline) info.append(deadline);
    
    card.append(head, info);
    
    // 点击事件
    card.addEventListener('click', () => {
      if (actions.onSelectTask && todo.taskId) {
        actions.onSelectTask(todo.taskId);
      }
    });
    
    // 键盘支持
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (actions.onSelectTask && todo.taskId) {
          actions.onSelectTask(todo.taskId);
        }
      }
    });
    
    container.append(card);
  });
}

/**
 * 在面板内渲染详情
 */
function renderDetailInPanel(container, detail, actions) {
  // 返回按钮
  const backBtn = make('button', '← 返回待办列表', 'oa-back-btn');
  backBtn.type = 'button';
  backBtn.addEventListener('click', () => {
    if (actions.onBackToList) actions.onBackToList();
  });
  container.append(backBtn);
  
  // 加载状态
  if (detail.status === 'loading') {
    const loadingDiv = make('div', null, 'oa-loading');
    loadingDiv.append(make('div', '加载中...', null));
    container.append(loadingDiv);
    return;
  }
  
  // 错误状态
  if (detail.status === 'error' || detail.status === 'not-found' || detail.status === 'forbidden') {
    renderDetailError(container, detail, actions);
    return;
  }
  
  // 成功状态
  if (detail.status === 'success' && detail.data) {
    renderDetailContent(container, detail.data);
  }
}

/**
 * 渲染详情错误
 */
function renderDetailError(container, detail, actions) {
  const errorDiv = make('div', null, 'oa-error');
  let errorMsg;
  
  switch (detail.status) {
    case 'not-found':
      errorMsg = make('p', '该业务可能已删除或不再可用。');
      break;
    case 'forbidden':
      errorMsg = make('p', '当前账号无权查看该业务详情。');
      break;
    default:
      errorMsg = make('p', detail.error?.message || '服务异常，请稍后重试');
  }
  
  errorDiv.append(errorMsg);
  
  if (detail.traceId) {
    const traceInfo = make('div', `追踪ID: ${detail.traceId}`, 'oa-trace-id');
    errorDiv.append(traceInfo);
  }
  
  if (detail.error?.retryable && actions.onRetry) {
    const retryBtn = make('button', '重试', 'oa-retry-btn');
    retryBtn.type = 'button';
    retryBtn.addEventListener('click', () => actions.onRetry(detail.data?.id));
    errorDiv.append(retryBtn);
  }
  
  container.append(errorDiv);
}

/**
 * 渲染详情内容
 */
function renderDetailContent(container, detail) {
  // 标题和状态
  const headerSection = make('div', null, 'task-detail-header');
  const title = make('h3', detail.title, 'task-detail-title');
  headerSection.append(title);
  
  const statusLabel = getStatusLabel(detail.status);
  const statusBadge = make('span', statusLabel, `status-badge ${detail.status}`);
  headerSection.append(statusBadge);
  container.append(headerSection);
  
  // 业务编号
  if (detail.businessNumber) {
    const numberDiv = make('div', null, 'task-detail-number');
    numberDiv.append(make('span', '业务编号: ', 'label'), make('span', detail.businessNumber, 'value'));
    container.append(numberDiv);
  }
  
  // 基本信息
  const infoSection = make('div', null, 'task-detail-info');
  const infoItems = [
    { label: '申请人', value: detail.applicant?.name || '未知' },
    { label: '部门', value: detail.applicant?.department?.name || '暂无' },
    { label: '创建时间', value: detail.createdAt ? new Date(detail.createdAt).toLocaleString() : null },
    { label: '截止时间', value: detail.deadline ? new Date(detail.deadline).toLocaleString() : null },
    { label: '完成时间', value: detail.completedAt ? new Date(detail.completedAt).toLocaleString() : null }
  ].filter(item => item.value);
  
  infoItems.forEach(item => {
    const row = make('div', null, 'info-row');
    row.append(make('span', item.label + '：', 'info-label'), make('span', item.value, 'info-value'));
    infoSection.append(row);
  });
  container.append(infoSection);
  
  // 当前审批节点
  if (detail.status !== 'completed' && detail.currentNode?.name) {
    const currentNodeSection = make('div', null, 'task-detail-current-node');
    currentNodeSection.append(make('h4', '当前审批节点'));
    const nodeInfo = make('div', null, 'node-info');
    nodeInfo.append(make('div', `节点：${detail.currentNode.name}`));
    if (detail.currentNode.handlerName) {
      nodeInfo.append(make('div', `处理人：${detail.currentNode.handlerName}`));
    }
    currentNodeSection.append(nodeInfo);
    container.append(currentNodeSection);
  }
  
  // 表单摘要
  if (detail.formSummary?.length) {
    const formSection = make('div', null, 'task-detail-form');
    formSection.append(make('h4', '表单信息'));
    const formList = make('dl', null, 'form-list');
    detail.formSummary.forEach(item => {
      formList.append(make('dt', item.label, 'form-label'));
      formList.append(make('dd', item.value, 'form-value'));
    });
    formSection.append(formList);
    container.append(formSection);
  }
  
  // 审批历史
  if (detail.approvalHistory?.length) {
    const historySection = make('div', null, 'task-detail-history');
    historySection.append(make('h4', '审批进度'));
    const historyList = make('div', null, 'approval-history-list');
    
    detail.approvalHistory.forEach((record, index) => {
      const historyItem = make('div', null, 'history-item');
      const isLast = index === detail.approvalHistory.length - 1;
      
      const icon = make('div', null, `history-icon ${isLast ? 'current' : 'completed'}`);
      icon.textContent = isLast ? '◉' : '✓';
      
      const content = make('div', null, 'history-content');
      content.append(make('div', record.nodeName || '未知节点', 'history-node-name'));
      
      const actionLine = make('div', null, 'history-action');
      actionLine.append(make('span', record.operatorName || '未知'));
      if (record.action) {
        actionLine.append(make('span', ` · ${getActionLabel(record.action)}`));
      }
      content.append(actionLine);
      
      if (record.operatedAt) {
        content.append(make('div', new Date(record.operatedAt).toLocaleString(), 'history-time'));
      }
      
      historyItem.append(icon, content);
      historyList.append(historyItem);
    });
    
    historySection.append(historyList);
    container.append(historySection);
  }
  
  // 只读提示
  const notice = make('div', null, 'task-detail-notice');
  notice.textContent = '当前 Demo 仅支持查询，审批操作将在获得正式接口权限后接入。';
  container.append(notice);
}

/**
 * 渲染 OA 流程详情
 * @param {Object} state - 状态对象
 * @param {Object} actions - 动作回调
 */
function renderOAWorkflowDetail(state, actions = {}) {
  const container = $('oaWorkflowDetail');
  if (!container) return;
  container.replaceChildren();

  // 加载状态
  if (state.oaWorkflowStatus === 'loading') {
    container.append(make('div', '加载流程详情...', 'oa-loading'));
    container.classList.add('visible');
    return;
  }

  // 错误状态
  if (state.oaWorkflowStatus === 'error') {
    const errorDiv = make('div', null, 'oa-error');
    const errorMsg = make('p', state.oaWorkflowError?.message || '流程详情加载失败');
    const backBtn = make('button', '返回列表', 'oa-back-btn');
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => {
      if (actions.onBackToList) {
        actions.onBackToList();
      }
    });
    errorDiv.append(errorMsg, backBtn);
    container.append(errorDiv);
    container.classList.add('visible');
    return;
  }

  // 成功状态
  if (state.oaWorkflowStatus === 'success' && state.oaWorkflowDetail) {
    const detail = state.oaWorkflowDetail;

    const backBtn = make('button', '← 返回待办列表', 'oa-back-btn');
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => {
      if (actions.onBackToList) {
        actions.onBackToList();
      }
    });

    const title = make('h3', detail.title, 'oa-workflow-title');

    const info = make('div', null, 'oa-workflow-info');
    info.append(
      make('div', `申请人: ${detail.applicant?.name || '未知'}`),
      make('div', `状态: ${detail.status === 'pending' ? '待处理' : detail.status === 'processing' ? '处理中' : '已完成'}`),
      make('div', `创建时间: ${new Date(detail.createdAt).toLocaleString()}`)
    );

    if (detail.currentNode?.name) {
      const currentNode = make('div', null, 'oa-current-node');
      currentNode.append(
        make('strong', '当前节点: '),
        make('span', detail.currentNode.name)
      );
      if (detail.currentNode.handlerName) {
        currentNode.append(make('span', ` (${detail.currentNode.handlerName})`));
      }
      info.append(currentNode);
    }

    if (detail.formSummary?.length) {
      const formSection = make('div', null, 'oa-form-section');
      formSection.append(make('h4', '表单信息'));
      const formList = make('dl', null, 'oa-form-list');
      detail.formSummary.forEach(item => {
        formList.append(make('dt', item.label));
        formList.append(make('dd', item.value));
      });
      formSection.append(formList);
      info.append(formSection);
    }

    if (detail.approvalHistory?.length) {
      const historySection = make('div', null, 'oa-history-section');
      historySection.append(make('h4', '审批记录'));
      const historyList = make('div', null, 'oa-history-list');
      detail.approvalHistory.forEach(record => {
        const historyItem = make('div', null, 'oa-history-item');
        historyItem.append(
          make('div', record.nodeName || '未知节点', 'oa-history-node'),
          make('div', `${record.operatorName || '未知'} - ${record.action || '未知操作'}`, 'oa-history-action'),
          record.operatedAt ? make('div', new Date(record.operatedAt).toLocaleString(), 'oa-history-time') : null
        );
        historyList.append(historyItem);
      });
      historySection.append(historyList);
      info.append(historySection);
    }

    container.append(backBtn, title, info);
    container.classList.add('visible');
  }
}

/**
 * 渲染 Task 详情（统一模型）
 * @param {Object} state - 状态对象
 * @param {Object} actions - 动作回调
 */
function renderTaskDetail(state, actions = {}) {
  const container = $('taskDetailContainer');
  if (!container) return;
  
  // 获取详情容器和列表容器
  const todoListSection = $('oaTodoList');
  const workflowDetailSection = $('oaWorkflowDetail');
  
  const { selectedTaskId, taskDetail } = state;
  
  // 如果没有选中任务，隐藏详情，显示列表
  if (!selectedTaskId || taskDetail.status === 'idle') {
    container.classList.remove('visible');
    container.replaceChildren();
    if (todoListSection) todoListSection.style.display = '';
    if (workflowDetailSection) workflowDetailSection.style.display = '';
    return;
  }
  
  // 显示详情容器，隐藏列表
  container.classList.add('visible');
  container.replaceChildren();
  if (todoListSection) todoListSection.style.display = 'none';
  if (workflowDetailSection) workflowDetailSection.style.display = 'none';
  
  // 返回按钮（所有状态都显示）
  const backBtn = make('button', '← 返回待办列表', 'oa-back-btn');
  backBtn.type = 'button';
  backBtn.addEventListener('click', () => {
    if (actions.onBackToList) {
      actions.onBackToList();
    }
  });
  container.append(backBtn);
  
  // 加载状态
  if (taskDetail.status === 'loading') {
    const loadingDiv = make('div', null, 'oa-loading');
    loadingDiv.append(make('div', '加载中...', null));
    const spinner = make('div', null, 'loading-spinner');
    loadingDiv.prepend(spinner);
    container.append(loadingDiv);
    return;
  }
  
  // 错误状态
  if (taskDetail.status === 'error' || taskDetail.status === 'not-found' || taskDetail.status === 'forbidden') {
    const errorDiv = make('div', null, 'oa-error');
    let errorMsg;
    let retryable = false;
    
    switch (taskDetail.status) {
      case 'not-found':
        errorMsg = make('p', '该业务可能已删除或不再可用。');
        break;
      case 'forbidden':
        errorMsg = make('p', '当前账号无权查看该业务详情。');
        break;
      default:
        errorMsg = make('p', taskDetail.error?.message || '服务异常，请稍后重试');
        retryable = taskDetail.error?.retryable !== false;
    }
    
    errorDiv.append(errorMsg);
    
    // 显示 traceId
    if (taskDetail.traceId) {
      const traceInfo = make('div', `追踪ID: ${taskDetail.traceId}`, 'oa-trace-id');
      errorDiv.append(traceInfo);
    }
    
    // 重试按钮
    if (retryable && actions.onRetry) {
      const retryBtn = make('button', '重试', 'oa-retry-btn');
      retryBtn.type = 'button';
      retryBtn.addEventListener('click', () => actions.onRetry(selectedTaskId));
      errorDiv.append(retryBtn);
    }
    
    container.append(errorDiv);
    return;
  }
  
  // 成功状态
  if (taskDetail.status === 'success' && taskDetail.data) {
    const detail = taskDetail.data;
    
    // 标题和状态
    const headerSection = make('div', null, 'task-detail-header');
    const title = make('h3', detail.title, 'task-detail-title');
    headerSection.append(title);
    
    // 状态标签
    const statusLabel = getStatusLabel(detail.status);
    const statusBadge = make('span', statusLabel, `status-badge ${detail.status}`);
    headerSection.append(statusBadge);
    container.append(headerSection);
    
    // 业务编号
    if (detail.businessNumber) {
      const numberDiv = make('div', null, 'task-detail-number');
      numberDiv.append(make('span', '业务编号: ', 'label'), make('span', detail.businessNumber, 'value'));
      container.append(numberDiv);
    }
    
    // 基本信息
    const infoSection = make('div', null, 'task-detail-info');
    const infoItems = [
      { label: '申请人', value: detail.applicant?.name || '未知' },
      { label: '部门', value: detail.applicant?.department || '未知' },
      { label: '创建时间', value: detail.createdAt ? new Date(detail.createdAt).toLocaleString() : null },
      { label: '截止时间', value: detail.deadline ? new Date(detail.deadline).toLocaleString() : null },
      { label: '完成时间', value: detail.completedAt ? new Date(detail.completedAt).toLocaleString() : null }
    ].filter(item => item.value);
    
    infoItems.forEach(item => {
      const row = make('div', null, 'info-row');
      row.append(make('span', item.label + '：', 'info-label'), make('span', item.value, 'info-value'));
      infoSection.append(row);
    });
    container.append(infoSection);
    
    // 当前审批节点（仅审批中显示）
    if (detail.status !== 'completed' && detail.currentNode?.name) {
      const currentNodeSection = make('div', null, 'task-detail-current-node');
      currentNodeSection.append(make('h4', '当前审批节点'));
      const nodeInfo = make('div', null, 'node-info');
      nodeInfo.append(make('div', `节点：${detail.currentNode.name}`));
      if (detail.currentNode.handlerName) {
        nodeInfo.append(make('div', `处理人：${detail.currentNode.handlerName}`));
      }
      currentNodeSection.append(nodeInfo);
      container.append(currentNodeSection);
    }
    
    // 表单摘要
    if (detail.formSummary?.length) {
      const formSection = make('div', null, 'task-detail-form');
      formSection.append(make('h4', '表单信息'));
      const formList = make('dl', null, 'form-list');
      detail.formSummary.forEach(item => {
        formList.append(make('dt', item.label, 'form-label'));
        formList.append(make('dd', item.value, 'form-value'));
      });
      formSection.append(formList);
      container.append(formSection);
    }
    
    // 审批历史
    if (detail.approvalHistory?.length) {
      const historySection = make('div', null, 'task-detail-history');
      historySection.append(make('h4', '审批进度'));
      const historyList = make('div', null, 'approval-history-list');
      
      detail.approvalHistory.forEach((record, index) => {
        const historyItem = make('div', null, 'history-item');
        const isLast = index === detail.approvalHistory.length - 1;
        
        // 节点图标
        const icon = make('div', null, `history-icon ${isLast ? 'current' : 'completed'}`);
        icon.textContent = isLast ? '◉' : '✓';
        
        // 节点内容
        const content = make('div', null, 'history-content');
        content.append(make('div', record.nodeName || '未知节点', 'history-node-name'));
        
        const actionLine = make('div', null, 'history-action');
        actionLine.append(make('span', record.operatorName || '未知'));
        if (record.action) {
          actionLine.append(make('span', ` · ${getActionLabel(record.action)}`));
        }
        content.append(actionLine);
        
        if (record.operatedAt) {
          content.append(make('div', new Date(record.operatedAt).toLocaleString(), 'history-time'));
        }
        
        historyItem.append(icon, content);
        historyList.append(historyItem);
      });
      
      historySection.append(historyList);
      container.append(historySection);
    }
    
    // 相关资源
    if (detail.relatedResources?.length) {
      const resourcesSection = make('div', null, 'task-detail-resources');
      resourcesSection.append(make('h4', '相关资源'));
      detail.relatedResources.forEach(resource => {
        const resourceItem = make('div', null, 'resource-item');
        resourceItem.append(make('span', resource.type || '附件', 'resource-type'));
        resourceItem.append(make('span', resource.title || resource.id, 'resource-title'));
        resourcesSection.append(resourceItem);
      });
      container.append(resourcesSection);
    }
    
    // 只读提示
    const notice = make('div', null, 'task-detail-notice');
    notice.textContent = '当前 Demo 仅支持查询，审批操作将在获得正式接口权限后接入。';
    container.append(notice);
  }
}

/**
 * 获取状态显示文本
 */
function getStatusLabel(status) {
  const labels = {
    pending: '待处理',
    processing: '审批中',
    completed: '已结束',
    rejected: '已拒绝',
    unknown: '未知'
  };
  return labels[status] || '未知';
}

/**
 * 获取审批动作显示文本
 */
function getActionLabel(action) {
  const labels = {
    submit: '提交',
    approve: '同意',
    reject: '拒绝',
    transfer: '转办',
    complete: '完成'
  };
  return labels[action] || action;
}

/**
 * 显示 Toast 提示
 * @param {string} text - 提示文本
 */
let toastTimer;
function toast(text) {
  const node = $('toast');
  if (!node) return;
  node.textContent = text;
  node.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('show'), 2200);
}

// 导出渲染函数
window.Renderer = {
  renderContextCards,
  renderContextSummary,
  updateComposerPlaceholder,
  renderHistory,
  renderMessages,
  renderTodos,
  renderTodoPanel,
  toast
};
