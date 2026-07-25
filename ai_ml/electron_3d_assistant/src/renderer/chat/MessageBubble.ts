/**
 * MadyAI – Message Bubble
 *
 * Creates DOM elements for individual chat messages with simple markdown
 * rendering.
 */

import { formatTimestamp } from '../utils/helpers';

export class MessageBubble {
  /**
   * Create a full message element (bubble + timestamp).
   */
  static createElement(
    role: 'user' | 'assistant',
    content: string,
    timestamp?: Date
  ): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.className = `message ${role}`;

    const bubble = document.createElement('div');
    bubble.className = 'message-content';
    bubble.innerHTML = MessageBubble.renderMarkdown(content);
    wrapper.appendChild(bubble);

    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = formatTimestamp(timestamp ?? new Date());
    wrapper.appendChild(time);

    return wrapper;
  }

  /**
   * Create the "typing…" indicator (three bouncing dots).
   */
  static createTypingIndicator(): HTMLElement {
    const wrapper = document.createElement('div');
    wrapper.className = 'message assistant';
    wrapper.id = 'typing-indicator';

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';

    for (let i = 0; i < 3; i++) {
      const dot = document.createElement('span');
      dot.className = 'typing-dot';
      indicator.appendChild(dot);
    }

    wrapper.appendChild(indicator);
    return wrapper;
  }

  /**
   * Update an existing bubble's content (for streaming responses).
   */
  static updateContent(bubbleElement: HTMLElement, content: string): void {
    const contentEl = bubbleElement.querySelector('.message-content');
    if (contentEl) {
      contentEl.innerHTML = MessageBubble.renderMarkdown(content);
    }
  }

  /* ---- Simple Markdown ---- */

  /**
   * Very lightweight markdown:
   *  - ```code blocks```
   *  - `inline code`
   *  - **bold**
   *  - *italic*
   *  - Newlines → <br>
   */
  static renderMarkdown(text: string): string {
    let html = MessageBubble.escapeHtml(text);

    // Fenced code blocks (```…```)
    html = html.replace(
      /```(\w*)\n?([\s\S]*?)```/g,
      (_match, _lang, code) => `<pre><code>${code.trim()}</code></pre>`
    );

    // Inline code (`…`)
    html = html.replace(
      /`([^`]+)`/g,
      '<code>$1</code>'
    );

    // Bold (**…**)
    html = html.replace(
      /\*\*(.+?)\*\*/g,
      '<strong>$1</strong>'
    );

    // Italic (*…*)
    html = html.replace(
      /\*(.+?)\*/g,
      '<em>$1</em>'
    );

    // Newlines
    html = html.replace(/\n/g, '<br>');

    return html;
  }

  private static escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
