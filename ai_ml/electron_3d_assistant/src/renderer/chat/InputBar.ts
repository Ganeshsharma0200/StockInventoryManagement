/**
 * MadyAI – Input Bar
 *
 * Auto-resizing textarea with send and mic buttons.
 */

export class InputBar {
  public element: HTMLElement;
  private textarea: HTMLTextAreaElement;
  private sendBtn: HTMLButtonElement;
  private micBtn: HTMLButtonElement;

  private sendCallback: ((text: string) => void) | null = null;
  private micToggleCallback: ((isRecording: boolean) => void) | null = null;
  private _isRecording = false;

  constructor() {
    this.element = document.createElement('div');
    this.element.className = 'input-bar';

    // Textarea
    this.textarea = document.createElement('textarea');
    this.textarea.id = 'chat-input';
    this.textarea.placeholder = 'Type a message…';
    this.textarea.rows = 1;

    // Mic button
    this.micBtn = document.createElement('button');
    this.micBtn.className = 'mic-btn';
    this.micBtn.id = 'mic-btn';
    this.micBtn.title = 'Voice input';
    this.micBtn.textContent = '🎤';

    // Send button
    this.sendBtn = document.createElement('button');
    this.sendBtn.className = 'send-btn';
    this.sendBtn.id = 'send-btn';
    this.sendBtn.title = 'Send';
    this.sendBtn.textContent = '➤';

    this.element.appendChild(this.textarea);
    this.element.appendChild(this.micBtn);
    this.element.appendChild(this.sendBtn);

    this.bindEvents();
  }

  /* ---- Public API ---- */

  onSend(callback: (text: string) => void): void {
    this.sendCallback = callback;
  }

  onMicToggle(callback: (isRecording: boolean) => void): void {
    this.micToggleCallback = callback;
  }

  setEnabled(enabled: boolean): void {
    this.textarea.disabled = !enabled;
    this.sendBtn.disabled = !enabled;
    this.micBtn.disabled = !enabled;
  }

  clear(): void {
    this.textarea.value = '';
    this.resizeTextarea();
  }

  focus(): void {
    this.textarea.focus();
  }

  /* ---- Internal ---- */

  private bindEvents(): void {
    // Auto-resize textarea
    this.textarea.addEventListener('input', () => this.resizeTextarea());

    // Enter to send, Shift+Enter for newline
    this.textarea.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.handleSend();
      }
    });

    // Send button click
    this.sendBtn.addEventListener('click', () => this.handleSend());

    // Mic button toggle
    this.micBtn.addEventListener('click', () => {
      this._isRecording = !this._isRecording;
      this.micBtn.classList.toggle('recording', this._isRecording);
      this.micToggleCallback?.(this._isRecording);
    });
  }

  private handleSend(): void {
    const text = this.textarea.value.trim();
    if (!text) return;
    this.sendCallback?.(text);
    this.clear();
  }

  private resizeTextarea(): void {
    this.textarea.style.height = 'auto';
    this.textarea.style.height = `${Math.min(this.textarea.scrollHeight, 100)}px`;
  }
}
