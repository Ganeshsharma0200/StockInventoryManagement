/**
 * MadyAI – Chat Panel
 *
 * Manages the slide-in/out glassmorphism chat panel, message list, typing
 * indicator, and hosts the InputBar.
 */

import { InputBar } from './InputBar';
import { MessageBubble } from './MessageBubble';

export class ChatPanel {
  public element: HTMLElement;
  public isOpen = false;
  public messages: Array<{ role: 'user' | 'assistant'; content: string; timestamp: Date }> = [];

  private messagesContainer: HTMLElement;
  private inputBar: InputBar;
  private typingElement: HTMLElement | null = null;
  private streamingBubble: HTMLElement | null = null;
  private streamingContent = '';

  private sendCallback: ((text: string) => void) | null = null;

  constructor(container: HTMLElement) {
    // Build DOM
    this.element = document.createElement('div');
    this.element.className = 'chat-panel';
    this.element.id = 'chat-panel';

    // Header
    const header = document.createElement('div');
    header.className = 'chat-header';

    const title = document.createElement('span');
    title.className = 'chat-title';
    title.textContent = 'MadyAI';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'chat-close-btn';
    closeBtn.innerHTML = '&times;';
    closeBtn.addEventListener('click', () => this.close());

    header.appendChild(title);
    header.appendChild(closeBtn);
    this.element.appendChild(header);

    // Messages area
    this.messagesContainer = document.createElement('div');
    this.messagesContainer.className = 'chat-messages';
    this.messagesContainer.id = 'chat-messages';
    this.element.appendChild(this.messagesContainer);

    // Input area
    const inputArea = document.createElement('div');
    inputArea.className = 'chat-input-area';
    this.inputBar = new InputBar();
    inputArea.appendChild(this.inputBar.element);
    this.element.appendChild(inputArea);

    // Append to container
    container.appendChild(this.element);

    // Internal handlers
    this.inputBar.onSend((text) => this.handleSend(text));
  }

  /* ---- Open / Close ---- */

  toggle(): void {
    this.isOpen ? this.close() : this.open();
  }

  open(): void {
    this.isOpen = true;
    this.element.classList.add('open');
    this.inputBar.focus();
  }

  close(): void {
    this.isOpen = false;
    this.element.classList.remove('open');
  }

  /* ---- Messages ---- */

  addMessage(role: 'user' | 'assistant', content: string): void {
    const timestamp = new Date();
    this.messages.push({ role, content, timestamp });

    const el = MessageBubble.createElement(role, content, timestamp);
    this.messagesContainer.appendChild(el);
    this.scrollToBottom();
  }

  /** Begin a streaming assistant message. */
  beginStreaming(): void {
    this.streamingContent = '';
    const timestamp = new Date();
    this.streamingBubble = MessageBubble.createElement('assistant', '', timestamp);
    this.messagesContainer.appendChild(this.streamingBubble);
    this.scrollToBottom();
  }

  /** Append a chunk to the current streaming message. */
  appendStreamChunk(chunk: string): void {
    if (!this.streamingBubble) {
      this.beginStreaming();
    }
    this.streamingContent += chunk;
    MessageBubble.updateContent(this.streamingBubble!, this.streamingContent);
    this.scrollToBottom();
  }

  /** Finalize the streaming message. */
  endStreaming(): void {
    if (this.streamingContent) {
      this.messages.push({
        role: 'assistant',
        content: this.streamingContent,
        timestamp: new Date(),
      });
    }
    this.streamingBubble = null;
    this.streamingContent = '';
  }

  /* ---- Typing Indicator ---- */

  showTypingIndicator(): void {
    if (this.typingElement) return;
    this.typingElement = MessageBubble.createTypingIndicator();
    this.messagesContainer.appendChild(this.typingElement);
    this.scrollToBottom();
  }

  hideTypingIndicator(): void {
    if (this.typingElement) {
      this.typingElement.remove();
      this.typingElement = null;
    }
  }

  /* ---- Scrolling ---- */

  scrollToBottom(): void {
    requestAnimationFrame(() => {
      this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    });
  }

  /* ---- Callbacks ---- */

  onSendMessage(callback: (text: string) => void): void {
    this.sendCallback = callback;
  }

  /** Expose InputBar mic toggle. */
  onMicToggle(callback: (isRecording: boolean) => void): void {
    this.inputBar.onMicToggle(callback);
  }

  setInputEnabled(enabled: boolean): void {
    this.inputBar.setEnabled(enabled);
  }

  /* ---- Internal ---- */

  private handleSend(text: string): void {
    this.addMessage('user', text);
    this.sendCallback?.(text);
  }
}
