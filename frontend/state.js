/**
 * @description 前端状态管理（纯状态，不操作 DOM）
 * @note 遵循：状态 → 通知订阅者 → 执行渲染
 */

/**
 * 创建状态管理器
 * @param {Object} initialState - 初始状态
 * @returns {Object} 状态管理 API
 */
function createStateManager(initialState = {}) {
  // 内部状态
  let state = {
    // 上下文
    contextGroups: [],
    selectedContexts: new Set(),
    
    // 会话
    comateSessions: [],
    currentChatId: null,
    
    // 待办
    todos: [],
    todoStatus: 'all',
    todoQuery: '',
    
    // 聊天状态
    replyPending: false,
    isNewTask: false,
    
    // 待办状态（统一 TodoPanel）
    todoPanel: {
      mode: AppConfig?.mode || 'demo',
      source: 'demo', // demo | real
      status: 'idle', // idle | loading | success | empty | error
      items: [],
      error: null,
      traceId: null,
      selectedTaskId: null,
      detail: {
        status: 'idle',
        data: null,
        error: null
      }
    },
    
    // 待办筛选状态
    todoTab: 'all', // all | approving | completed
    todoSearch: '',
    
    // Assistant 响应
    assistantResponse: null,
    assistantStatus: 'idle', // idle | loading | success | error
    
    ...initialState
  };

  // 订阅者集合
  const listeners = new Set();

  /**
   * 订阅状态变化
   * @param {Function} listener - 监听函数
   * @returns {Function} 取消订阅函数
   */
  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  /**
   * 通知所有订阅者
   */
  function notify() {
    listeners.forEach(listener => {
      try {
        listener(state);
      } catch (error) {
        console.error('[StateManager] Listener error:', error);
      }
    });
  }

  /**
   * 更新状态（合并更新）
   * @param {Object|Function} patch - 状态补丁或更新函数
   */
  function setState(patch) {
    if (typeof patch === 'function') {
      state = { ...state, ...patch(state) };
    } else {
      state = { ...state, ...patch };
    }
    notify();
  }

  /**
   * 获取当前状态（只读副本）
   * @returns {Object}
   */
  function getState() {
    return { ...state };
  }

  /**
   * 获取当前会话
   * @returns {Object|null}
   */
  function getCurrentChat() {
    return state.comateSessions.find(item => item.id === state.currentChatId) || null;
  }

  /**
   * 获取筛选后的待办
   * @returns {Object[]}
   */
  function getFilteredTodos() {
    const q = state.todoQuery.toLowerCase();
    return state.todos.filter(
      todo =>
        (state.todoStatus === 'all' || todo.status === state.todoStatus) &&
        (!q || `${todo.title} ${todo.id}`.toLowerCase().includes(q))
    );
  }

  /**
   * 添加会话
   * @param {Object} chat - 会话对象
   */
  function addChat(chat) {
    setState(prev => ({
      comateSessions: [chat, ...prev.comateSessions],
      currentChatId: chat.id
    }));
  }

  /**
   * 切换会话
   * @param {string} chatId - 会话 ID
   */
  function switchChat(chatId) {
    setState({
      currentChatId: chatId,
      isNewTask: false
    });
  }

  /**
   * 切换上下文选择
   * @param {string} contextId - 上下文 ID
   */
  function toggleContext(contextId) {
    setState(prev => {
      const newSelected = new Set(prev.selectedContexts);
      if (newSelected.has(contextId)) {
        newSelected.delete(contextId);
      } else {
        newSelected.add(contextId);
      }
      return { selectedContexts: newSelected };
    });
  }

  /**
   * 添加消息到当前会话
   * @param {Object} message - 消息对象
   */
  function addMessage(message) {
    setState(prev => {
      const currentChat = prev.comateSessions.find(c => c.id === prev.currentChatId);
      if (!currentChat) return prev;

      const updatedSessions = prev.comateSessions.map(chat => {
        if (chat.id === prev.currentChatId) {
          return {
            ...chat,
            messages: [...chat.messages, message],
            name: chat.name === '新对话' && message.type === 'user'
              ? message.content.slice(0, 14)
              : chat.name
          };
        }
        return chat;
      });

      return { comateSessions: updatedSessions };
    });
  }

  /**
   * 设置选中的任务
   * @param {string|null} taskId - 任务 ID
   */
  function selectTask(taskId) {
    setState(prev => ({
      todoPanel: {
        ...prev.todoPanel,
        selectedTaskId: taskId,
        detail: taskId
          ? { status: 'loading', data: null, error: null }
          : { status: 'idle', data: null, error: null }
      }
    }));
  }

  /**
   * 更新任务详情状态
   * @param {Object} patch - 状态补丁
   */
  function setTaskDetail(patch) {
    setState(prev => ({
      todoPanel: {
        ...prev.todoPanel,
        detail: { ...prev.todoPanel.detail, ...patch }
      }
    }));
  }

  /**
   * 清除任务详情
   */
  function clearTaskDetail() {
    setState(prev => ({
      todoPanel: {
        ...prev.todoPanel,
        selectedTaskId: null,
        detail: { status: 'idle', data: null, error: null }
      }
    }));
  }

  return {
    subscribe,
    setState,
    getState,
    getCurrentChat,
    getFilteredTodos,
    addChat,
    switchChat,
    toggleContext,
    addMessage,
    selectTask,
    setTaskDetail,
    clearTaskDetail
  };
}

// 导出单例工厂（不是全局单例，每次调用创建新实例）
window.createStateManager = createStateManager;
