/**
 * @description 应用入口（事件处理层）
 * @note 连接状态管理和渲染，处理用户交互
 */

(() => {
  // 创建状态管理器
  const stateManager = window.createStateManager();
  
  // 竞态控制：当前请求 ID
  let currentDetailRequestId = 0;

  // 订阅状态变化，触发渲染
  stateManager.subscribe((state) => {
    window.Renderer.renderContextCards(state, {
      onToggleContext: (id) => stateManager.toggleContext(id)
    });
    window.Renderer.renderContextSummary(state);
    window.Renderer.updateComposerPlaceholder(state);
    window.Renderer.renderHistory(state, {
      onSwitchChat: (id) => stateManager.switchChat(id)
    });
    window.Renderer.renderMessages(state, {
      onToast: (msg) => window.Renderer.toast(msg)
    });
    
    // 统一渲染待办面板
    window.Renderer.renderTodoPanel(state.todoPanel, {
      onSelectTask: (taskId) => loadTaskDetail(taskId),
      onBackToList: () => stateManager.clearTaskDetail(),
      onRetry: () => loadTodos()
    });
  });

  // ===== 数据加载函数 =====

  /**
   * 加载待办列表（统一入口）
   */
  async function loadTodos() {
    stateManager.setState(prev => ({
      todoPanel: { ...prev.todoPanel, status: 'loading', error: null }
    }));

    try {
      const response = await DataService.getOATodos();
      if (response.success && response.data) {
        const items = response.data.items || [];
        stateManager.setState(prev => ({
          todoPanel: {
            ...prev.todoPanel,
            status: items.length > 0 ? 'success' : 'empty',
            items: items,
            source: AppConfig.mode === 'demo' ? 'demo' : 'real'
          }
        }));
      } else {
        // demo 模式下不显示错误
        if (AppConfig.mode === 'demo') {
          stateManager.setState(prev => ({
            todoPanel: { ...prev.todoPanel, status: 'empty', items: [] }
          }));
        } else {
          stateManager.setState(prev => ({
            todoPanel: {
              ...prev.todoPanel,
              status: 'error',
              error: response.error || { message: '获取待办失败' }
            }
          }));
        }
      }
    } catch (error) {
      // demo 模式下不显示错误
      if (AppConfig.mode === 'demo') {
        stateManager.setState(prev => ({
          todoPanel: { ...prev.todoPanel, status: 'empty', items: [] }
        }));
      } else {
        stateManager.setState(prev => ({
          todoPanel: {
            ...prev.todoPanel,
            status: 'error',
            error: {
              code: error.code || 'UNKNOWN_ERROR',
              message: error.message || 'OA 服务异常，请稍后重试',
              retryable: error.retryable !== false
            }
          }
        }));
      }
    }
  }

  /**
   * 加载任务详情（统一接口，带竞态控制）
   */
  async function loadTaskDetail(taskId) {
    if (!taskId) return;
    
    // 增加请求 ID，用于竞态控制
    const requestId = ++currentDetailRequestId;
    
    // 设置选中任务和加载状态
    stateManager.selectTask(taskId);
    
    try {
      const response = await DataService.getTaskDetail(taskId);
      
      // 检查是否是最新的请求
      if (requestId !== currentDetailRequestId) {
        console.log('[loadTaskDetail] Stale response ignored', { requestId, current: currentDetailRequestId });
        return;
      }
      
      if (response.success && response.data) {
        stateManager.setTaskDetail({
          status: 'success',
          data: response.data,
          error: null,
          traceId: response.traceId || null
        });
      } else {
        // 根据错误类型设置状态
        const error = response.error || {};
        let status = 'error';
        if (error.code === 'TASK_NOT_FOUND' || error.httpStatus === 404) {
          status = 'not-found';
        } else if (error.httpStatus === 403 || error.code === 'TASK_ACCESS_DENIED') {
          status = 'forbidden';
        }
        
        stateManager.setTaskDetail({
          status,
          error: {
            code: error.code || 'UNKNOWN_ERROR',
            message: error.message || '获取详情失败',
            retryable: error.retryable !== false
          },
          traceId: response.traceId || null
        });
      }
    } catch (error) {
      // 检查是否是最新的请求
      if (requestId !== currentDetailRequestId) {
        return;
      }
      
      let status = 'error';
      if (error.status === 404 || error.code === 'TASK_NOT_FOUND') {
        status = 'not-found';
      } else if (error.status === 403 || error.code === 'TASK_ACCESS_DENIED') {
        status = 'forbidden';
      }
      
      stateManager.setTaskDetail({
        status,
        error: {
          code: error.code || 'UNKNOWN_ERROR',
          message: error.message || '服务异常，请稍后重试',
          retryable: error.retryable !== false
        },
        traceId: error.traceId || null
      });
    }
  }

  // ===== 发送消息 =====

  function sendMessage() {
    const input = document.getElementById('chatInput');
    const content = input.value.trim();
    const state = stateManager.getState();
    const chat = state.comateSessions.find(c => c.id === state.currentChatId);

    if (!content || !chat || state.replyPending) return;

    stateManager.setState({ isNewTask: false });
    stateManager.addMessage({ type: 'user', content });
    input.value = '';
    input.style.height = 'auto';
    stateManager.setState({ replyPending: true });

    window.setTimeout(() => {
      stateManager.addMessage({
        type: 'comate',
        content: '演示模式：我已识别这是一项办公协作请求。建议先明确责任人、截止日期和需要同步的文档，再将要点添加到待办流程。'
      });
      stateManager.setState({ replyPending: false });
    }, AppConfig.demoDelay);
  }

  // ===== 快速演示场景 =====

  function handleQuickDemo(prompt) {
    const scenario = DataService.getDemoScenario(prompt);
    if (!scenario) return;

    const chat = {
      id: `chat-demo-${Date.now()}`,
      name: prompt,
      kind: '演示场景',
      lastMessage: scenario.userMessage.slice(0, 20),
      avatar: '演',
      unread: 0,
      time: '刚刚',
      messages: []
    };

    // 创建会话并切换
    stateManager.addChat(chat);
    
    // 确保退出新任务模式
    stateManager.setState({ isNewTask: false });
    
    // 添加用户消息
    stateManager.addMessage({ type: 'user', content: scenario.userMessage });
    
    // 显示加载状态
    stateManager.setState({ replyPending: true });

    window.setTimeout(() => {
      // 添加助手回复（含附件）
      stateManager.addMessage({
        type: 'comate',
        content: scenario.response.content,
        files: scenario.response.files
      });
      
      // 移除加载状态
      stateManager.setState({ replyPending: false });
      
      // 最后显示完成提示
      window.Renderer.toast(`Demo 演示：${prompt}场景完成`);
    }, AppConfig.demoDelay);
  }

  // ===== 创建待办 =====

  async function createTodo() {
    const title = document.getElementById('todoTitleInput').value.trim();
    const status = document.getElementById('todoTypeSelect').value;

    if (!title) {
      window.Renderer.toast('请填写待办标题');
      return;
    }

    try {
      const todo = await DataService.createTodo({ title, status });
      stateManager.setState(prev => ({
        todos: [todo, ...prev.todos]
      }));
      document.getElementById('todoTitleInput').value = '';
      toggleModal(false);
      window.Renderer.toast('待办已创建并保存到本机');
    } catch (_) {
      window.Renderer.toast('创建待办失败，请稍后再试');
    }
  }

  // ===== 模态框 =====

  function toggleModal(open) {
    const node = document.getElementById('todoModal');
    node.classList.toggle('active', open);
    node.setAttribute('aria-hidden', String(!open));
    if (open) document.getElementById('todoTitleInput').focus();
  }

  // ===== 缩放器 =====

  function initResizers() {
    const resizers = document.querySelectorAll('.resizer');
    let currentResizer = null;
    let startX = 0;
    let startWidth = 0;

    resizers.forEach((resizer) => {
      resizer.addEventListener('mousedown', (e) => {
        currentResizer = resizer;
        startX = e.clientX;
        const panel = resizer.dataset.panel === 'left'
          ? document.querySelector('.context-panel')
          : document.querySelector('.todo-panel');
        startWidth = panel.getBoundingClientRect().width;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
        e.preventDefault();
      });
    });

    document.addEventListener('mousemove', (e) => {
      if (!currentResizer) return;
      const diff = currentResizer.dataset.panel === 'left'
        ? e.clientX - startX
        : startX - e.clientX;
      const newWidth = Math.max(220, Math.min(500, startWidth + diff));
      if (currentResizer.dataset.panel === 'left') {
        document.documentElement.style.setProperty('--context-w', `${newWidth}px`);
      } else {
        document.documentElement.style.setProperty('--todo-w', `${newWidth}px`);
      }
    });

    document.addEventListener('mouseup', () => {
      if (currentResizer) {
        currentResizer = null;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    });
  }

  // ===== 初始化 =====

  async function init() {
    try {
      // 加载上下文卡片
      stateManager.setState({ contextGroups: DataService.getWorkContext() });

      // 加载 Comate 会话
      const sessions = await DataService.getComateSessions();
      const comateSessions = sessions.length ? sessions : [{
        id: 'empty-chat',
        name: '新对话',
        kind: '新任务',
        lastMessage: '等待输入任务',
        avatar: '新',
        unread: 0,
        time: '刚刚',
        messages: []
      }];

      stateManager.setState({
        comateSessions,
        currentChatId: comateSessions[0].id
      });

      // 加载待办
      const todos = await DataService.getTodoList();
      stateManager.setState({ todos });

      // 异步加载统一待办面板
      loadTodos().catch(() => {});
    } catch (_) {
      window.Renderer.toast('演示数据加载失败');
    }

    // 绑定事件

    // 快速演示按钮
    document.querySelectorAll('[data-demo-prompt]').forEach((button) => {
      button.addEventListener('click', () => handleQuickDemo(button.dataset.demoPrompt));
    });

    // 新任务按钮
    const newTaskBtn = document.getElementById('newTaskBtn');
    if (newTaskBtn) {
      newTaskBtn.addEventListener('click', () => {
        const chat = {
          id: `chat-${Date.now()}`,
          name: '新对话',
          kind: '新任务',
          lastMessage: '等待输入任务',
          avatar: '新',
          unread: 0,
          time: '刚刚',
          messages: []
        };
        stateManager.addChat(chat);
        stateManager.setState({ isNewTask: true });
        document.getElementById('chatInput').focus();
      });
    }

    // 演示操作 Toast
    document.querySelectorAll('[data-demo-action]').forEach((button) => {
      button.addEventListener('click', () =>
        window.Renderer.toast(`Demo 演示：${button.dataset.demoAction}功能规划中`)
      );
    });

    // 聊天输入
    const chatInput = document.getElementById('chatInput');
    chatInput.addEventListener('input', (event) => {
      event.target.style.height = 'auto';
      event.target.style.height = `${Math.min(event.target.scrollHeight, 120)}px`;
      document.getElementById('sendBtn').disabled = !event.target.value.trim();
    });

    chatInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
      }
    });

    document.getElementById('sendBtn').addEventListener('click', sendMessage);

    // 待办筛选
    document.querySelectorAll('.status-btn').forEach((button) => {
      button.addEventListener('click', () => {
        stateManager.setState({ todoStatus: button.dataset.status });
        document.querySelectorAll('.status-btn').forEach((item) =>
          item.classList.toggle('active', item === button)
        );
      });
    });

    document.getElementById('todoSearch').addEventListener('input', (event) => {
      stateManager.setState({ todoQuery: event.target.value });
    });

    // 待办创建
    document.getElementById('todoAddBtn').addEventListener('click', () => toggleModal(true));
    document.getElementById('todoCancelBtn').addEventListener('click', () => toggleModal(false));
    document.getElementById('todoConfirmBtn').addEventListener('click', createTodo);

    // OA 刷新按钮
    const oaRefreshBtn = document.getElementById('oaRefreshBtn');
    if (oaRefreshBtn) {
      oaRefreshBtn.addEventListener('click', loadTodos);
    }

    // 待办面板切换
    document.getElementById('todoToggle').addEventListener('click', () => {
      const open = !document.getElementById('todoPanel').classList.contains('open');
      document.getElementById('todoPanel').classList.toggle('open', open);
      document.getElementById('todoToggle').setAttribute('aria-expanded', String(open));
    });

    document.getElementById('todoCloseBtn').addEventListener('click', () => {
      document.getElementById('todoPanel').classList.remove('open');
      document.getElementById('todoToggle').setAttribute('aria-expanded', 'false');
    });

    // 模态框 Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && document.getElementById('todoModal').classList.contains('active')) {
        toggleModal(false);
      }
    });

    document.getElementById('todoModal').addEventListener('click', (event) => {
      if (event.target === document.getElementById('todoModal')) {
        toggleModal(false);
      }
    });

    // 初始化缩放器
    initResizers();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
