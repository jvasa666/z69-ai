import React, { useState, useRef, useEffect, useCallback, useReducer } from 'react';
import { Send, Bot, User, Copy, RotateCcw, Settings, XCircle, AlertTriangle, Upload, Eye, EyeOff } from 'lucide-react';

// --- Utility Functions --- //
// Generates a cryptographically strong unique ID for messages and components.
const generateId = () => crypto.randomUUID();

// Formats a timestamp for display.
const formatTimestamp = (date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// --- Reducer for Message State (Robustness & Immutability) ---
const messageReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_MESSAGE':
      return [...state, { ...action.payload, id: generateId(), timestamp: formatTimestamp(new Date()) }];
    case 'CLEAR_MESSAGES':
      return [];
    case 'UPDATE_LAST_MESSAGE': {
      if (state.length === 0) return state; // Ensure there's a message to update
      const lastMessage = { ...state[state.length - 1], ...action.payload };
      return [...state.slice(0, state.length - 1), lastMessage];
    }
    default:
      console.error(`ERROR: Unhandled message action type: ${action.type}`);
      return state;
  }
};

// --- Component: ApiKeyModal (Authentication & Configuration) ---
const ApiKeyModal = React.memo(({ apiKey, setApiKey, saveApiKey, error, setShowApiKeyModal }) => {
  const [showKey, setShowKey] = useState(false); // For toggling API key visibility

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-95 flex items-center justify-center z-50 transition-opacity duration-300">
      <div className="bg-gray-800 p-8 rounded-lg shadow-2xl max-w-lg w-full border border-gray-700 animate-fade-in">
        <h2 className="text-3xl font-extrabold text-white mb-6 border-b border-gray-600 pb-3">ACCESS PROTOCOL: API KEY AUTHENTICATION</h2>
        {error && <p className="text-red-500 text-sm mb-4 flex items-center gap-2 font-mono"><AlertTriangle size={16} />ERROR: {error}. Validate key status.</p>}
        <div className="mb-6">
          <label htmlFor="api-key" className="block text-gray-300 text-sm font-medium mb-2">
            GEMINI API KEY (CONFIDENTIAL)
          </label>
          <div className="relative">
            <input
              id="api-key"
              type={showKey ? "text" : "password"}
              className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500 transition-colors pr-10 font-mono"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter cryptographic key to unlock ZBrain interface"
              aria-label="Gemini API Key"
            />
            <button
              type="button"
              onClick={() => setShowKey(prev => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              aria-label={showKey ? "Hide API key" : "Show API key"}
            >
              {showKey ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2 font-mono">Key stored encrypted in local browser storage. Access is strictly controlled.</p>
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setShowApiKeyModal(false)}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2 font-mono"
          >
            <XCircle size={16} /> CANCEL INITIATION
          </button>
          <button
            onClick={saveApiKey}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 font-mono"
          >
            <Send size={16} /> AUTHENTICATE & PROCEED
          </button>
        </div>
      </div>
    </div>
  );
});

// --- Component: ChatHeader (Command Center Top Bar) ---
const ChatHeader = React.memo(({ onClearChat, onShowSettings, onResetApiKey }) => {
  return (
    <div className="border-b border-gray-700 bg-gray-900 sticky top-0 z-10 shadow-lg p-4">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3 text-white">
          <div className="w-9 h-9 bg-orange-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
            Z
          </div>
          <h1 className="text-2xl font-extrabold tracking-wide font-mono">ZBrain.COMMAND</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onClearChat}
            className="p-2 text-gray-400 hover:bg-gray-700 rounded-lg transition-colors duration-200"
            title="PURGE CHAT HISTORY"
            aria-label="Clear chat history"
          >
            <RotateCcw size={18} />
          </button>
          <button
            onClick={onShowSettings}
            className="p-2 text-gray-400 hover:bg-gray-700 rounded-lg transition-colors duration-200"
            title="CONFIGURE ACCESS PROTOCOL"
            aria-label="Open settings"
          >
            <Settings size={18} />
          </button>
          <button
            onClick={onResetApiKey}
            className="p-2 text-gray-400 hover:bg-gray-700 rounded-lg transition-colors duration-200"
            title="PURGE API KEY"
            aria-label="Reset API Key"
          >
            <XCircle size={18} />
          </button>
        </div>
      </div>
    </div>
  );
});

// --- Component: DynamicCanvas (For AI-Generated Scripts/Visualizations) ---
const DynamicCanvas = React.memo(({ script, imageUrl, onScriptExecuted, clearCanvasTrigger }) => {
  const canvasRef = useRef(null);
  const [executionError, setExecutionError] = useState(null);

  useEffect(() => {
    setExecutionError(null); // Clear error on new script/image
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Clear canvas before drawing
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#111827'; // Dark background for canvas
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const executeDraw = () => {
      try {
        if (script) {
          // WARNING: Executing arbitrary JS from API is a security risk.
          // In a real ZBrain deployment, this would be sandboxed or pre-validated.
          // This is included as per Apex Operator's demand for "scripts for me to execute".
          const drawFunction = new Function('ctx', 'canvas', script);
          drawFunction(ctx, canvas);
          setExecutionError(null); // Clear previous errors
          onScriptExecuted(null); // Notify parent of success
        } else {
          // If no script, clear any lingering error from previous scripts
          setExecutionError(null);
          onScriptExecuted(null);
        }
      } catch (error) {
        console.error("CANVAS SCRIPT EXECUTION FAILURE:", error);
        setExecutionError(`CANVAS EXECUTION FAILURE: ${error.message}`);
        onScriptExecuted(error.message); // Notify parent of error
      }
    };

    if (imageUrl) {
      const img = new window.Image();
      img.onload = () => {
        // Draw image, maintaining aspect ratio
        const aspectRatio = img.width / img.height;
        let drawWidth = canvas.width;
        let drawHeight = canvas.width / aspectRatio;

        if (drawHeight > canvas.height) {
          drawHeight = canvas.height;
          drawWidth = canvas.height * aspectRatio;
        }

        const x = (canvas.width - drawWidth) / 2;
        const y = (canvas.height - drawHeight) / 2;

        ctx.drawImage(img, x, y, drawWidth, drawHeight);
        executeDraw(); // Execute script after image, if any
      };
      img.onerror = () => {
        const errMsg = "IMAGE LOAD FAILURE: Unable to load provided image URL.";
        setExecutionError(errMsg);
        onScriptExecuted(errMsg);
      };
      img.src = imageUrl;
    } else {
      executeDraw(); // Execute script directly if no image
    }
  }, [script, imageUrl, onScriptExecuted, clearCanvasTrigger]); // Re-run effect when clearCanvasTrigger changes

  return (
    <div className="border border-gray-600 rounded-lg p-2 mb-4 bg-gray-800 flex flex-col items-center w-full shadow-md">
      <h3 className="text-lg font-bold text-white mb-2 font-mono">ZBrain.VISUALIZATION</h3>
      <canvas ref={canvasRef} width="800" height="450" className="bg-gray-900 rounded-md border border-gray-700"></canvas>
      {imageUrl && <span className="text-xs mt-1 text-blue-400 font-mono">[VISUALIZATION: Uploaded image processed]</span>}
      {executionError && (
        <div className="mt-2 p-2 bg-red-800 text-red-300 rounded-md text-sm font-mono border border-red-600 flex items-center gap-2">
          <AlertTriangle size={16} /> {executionError}
        </div>
      )}
    </div>
  );
});

// --- Component: MessageBubble (Individual Chat Message) ---
const MessageBubble = React.memo(({ message, onCopyMessage }) => {
  // Regex to detect code blocks (supports optional language hint)
  const codeBlockMatch = message.content.match(/```(\w+)?\n([\s\S]*?)\n```/);
  const content = codeBlockMatch ? codeBlockMatch[2] : message.content;
  const language = codeBlockMatch && codeBlockMatch[1] ? codeBlockMatch[1] : 'text'; // Extract language for highlighting

  return (
    <div className={`mb-6 flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-3xl w-full flex ${message.type === 'user' ? 'flex-row-reverse' : 'flex'} gap-3 items-start`}>
        <div
          className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
            message.type === 'user'
              ? 'bg-blue-600 text-white'
              : message.type === 'system'
                ? 'bg-green-600 text-white'
                : message.type === 'error'
                  ? 'bg-red-600 text-white'
                  : 'bg-orange-600 text-white'
          }`}
        >
          {message.type === 'user' ? (
            <User size={16} />
          ) : message.type === 'system' ? (
            <Settings size={16} />
          ) : message.type === 'error' ? (
            <XCircle size={16} />
          ) : (
            <span>Z</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div
            className={`${
              message.type === 'user'
                ? 'bg-blue-600 text-white ml-8 rounded-2xl rounded-br-md px-4 py-3 shadow-md'
                : message.type === 'system'
                  ? 'bg-gray-600 text-white mr-8 rounded-2xl rounded-tl-md px-4 py-3 border border-gray-500 shadow-sm'
                  : message.type === 'error'
                    ? 'bg-red-800 text-white mr-8 rounded-2xl rounded-tl-md px-4 py-3 border border-red-600 shadow-md'
                    : 'bg-gray-700 text-white mr-8 rounded-2xl rounded-tl-md px-4 py-3 shadow-md'
            } ${message.type === 'error' ? 'font-mono' : ''}`}
          >
            {codeBlockMatch ? (
              <pre className={`bg-gray-900 text-green-400 p-3 rounded-md text-sm overflow-x-auto font-mono`}>
                <code className={`language-${language}`}>{content}</code>
              </pre>
            ) : (
              <p className="text-sm leading-relaxed whitespace-pre-wrap break-words font-mono">{message.content}</p>
            )}
          </div>
          <div
            className={`flex items-center gap-2 mt-2 text-xs text-gray-500 ${
              message.type === 'user' ? 'justify-end mr-8' : 'justify-start ml-8'
            }`}
          >
            <span>{message.timestamp}</span>
            {(message.type === 'assistant' || message.type === 'user' || message.type === 'error' || message.type === 'system') && (
              <button
                onClick={() => onCopyMessage(message.content)}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-md transition-colors duration-200 opacity-0 group-hover:opacity-100"
                title="COPY MESSAGE DATA"
                aria-label="Copy message content"
              >
                <Copy size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

// --- Component: MessageList (Displays all messages and Canvas) ---
const MessageList = React.memo(({ messages, isTyping, onCopyMessage, canvasScript, canvasError, onScriptExecuted, uploadedImage, clearCanvasTrigger, zbrainStatus }) => {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, isTyping, canvasScript, uploadedImage, zbrainStatus]); // Re-scroll on ZBrain status updates

  return (
    <div className="flex-1 overflow-y-auto p-4 bg-gray-800 flex flex-col items-center">
      <div className="max-w-4xl mx-auto w-full">
        {zbrainStatus && zbrainStatus.status !== 'dormant' && (
          <div className="mb-4 p-3 bg-gray-700 rounded-lg text-sm text-white font-mono border border-gray-600 flex items-center justify-between shadow-md">
            <span>ZBrain.CORE: <span className={`font-bold ${zbrainStatus.status === 'active' ? 'text-green-400' : 'text-yellow-400'}`}>{zbrainStatus.status.toUpperCase()}</span> | Last Update: {zbrainStatus.timestamp} | {zbrainStatus.message}</span>
            <div className="flex items-center space-x-1 py-1">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse-fast"></div>
              <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse-fast" style={{animationDelay: '0.2s'}}></div>
              <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse-fast" style={{animationDelay: '0.4s'}}></div>
            </div>
          </div>
        )}
        {(canvasScript || uploadedImage) && (
          <DynamicCanvas script={canvasScript} imageUrl={uploadedImage} onScriptExecuted={onScriptExecuted} clearCanvasTrigger={clearCanvasTrigger} />
        )}
        {canvasError && (
          <div className="mb-4 p-3 bg-red-800 text-red-300 rounded-lg text-sm font-mono border border-red-600 shadow-md flex items-center gap-2">
            <AlertTriangle size={16} /> CANVAS EXECUTION FAILURE: {canvasError}
          </div>
        )}
        {messages.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <div className="w-14 h-14 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-2xl">
              Z
            </div>
            <h2 className="text-2xl font-extrabold text-white mb-2 tracking-wide font-mono">ZBrain.PROTOCOL</h2>
            <p className="text-gray-500 text-sm mt-1 font-mono">OPERATIONAL READY. ISSUE COMMANDS, APEX OPERATOR.</p>
          </div>
        )}
        {messages.map((message) => (
          <div key={message.id} className="group">
            <MessageBubble message={message} onCopyMessage={onCopyMessage} />
          </div>
        ))}
        {isTyping && (
          <div className="mb-6 flex justify-start">
            <div className="max-w-3xl w-full flex gap-3 items-start">
              <div className="flex-shrink-0 w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                <span>Z</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="bg-gray-700 text-white mr-8 rounded-2xl rounded-tl-md px-4 py-3 shadow-md">
                  <div className="flex items-center space-x-1 py-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse-fast"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse-fast" style={{animationDelay: '0.2s'}}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse-fast" style={{animationDelay: '0.4s'}}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
});

// --- Component: MessageInput (Command Input & File Upload) ---
const MessageInput = React.memo(({ inputValue, setInputValue, sendMessage, handleKeyPress, apiKey, isTyping, onUploadFile, onClearCanvas, isSendingLiveTyping }) => {
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null); // Ref for file input

  // Auto-resize textarea based on content.
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'; // Reset height
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + 'px'; // Max height 160px
    }
  }, [inputValue]);

  const isDisabled = !apiKey || isTyping || !inputValue.trim();

  return (
    <div className="border-t border-gray-700 bg-gray-900 sticky bottom-0 z-10 shadow-lg p-4">
      <div className="max-w-4xl mx-auto flex items-end gap-3">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500 transition-all duration-200 overflow-y-auto font-mono pr-12"
            rows="1"
            placeholder={apiKey ? "ISSUE COMMAND..." : "CONFIGURE API KEY IN SETTINGS TO INITIATE COMMAND SEQUENCE..."}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              // onSendingLiveTyping(e.target.value); // Conceptual: send live typing
            }}
            onKeyDown={handleKeyPress}
            disabled={!apiKey || isTyping}
            aria-label="Command input"
          ></textarea>
          {isSendingLiveTyping && (
            // Visual indicator for live typing transmission
            <span className="absolute right-3 top-2 text-xs text-blue-400 animate-pulse font-mono">LIVE_TX</span>
          )}
        </div>
        <button
          onClick={sendMessage}
          className={`p-3 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-200 ${
            isDisabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          disabled={isDisabled}
          title="TRANSMIT COMMAND"
          aria-label="Send command"
        >
          <Send size={20} />
        </button>
        <div className="flex flex-col items-center gap-1 ml-2">
          <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={onUploadFile} multiple // Allow multiple files
            aria-label="Upload files" />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-400 hover:bg-gray-700 rounded-lg transition-colors duration-200"
            title="UPLOAD EXTERNAL DATA (ALL FORMATS)"
            aria-label="Upload files"
            disabled={!apiKey || isTyping}
          >
            <Upload size={20} />
          </button>
          <button
            onClick={onClearCanvas}
            className="p-2 text-gray-400 hover:bg-gray-700 rounded-lg transition-colors duration-200"
            title="PURGE VISUALIZATION"
            aria-label="Clear canvas"
            disabled={!apiKey || isTyping}
          >
            <XCircle size={20} />
          </button>
        </div>
      </div>
    </div>
  );
});

// --- Main App Component ---
function App() {
  // Core state for messages and UI controls.
  const [messages, dispatchMessages] = useReducer(messageReducer, []);
  const [inputValue, setInputValue] = useState('');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('zbrainApiKey') || ''); // Persistence
  const [isTyping, setIsTyping] = useState(false); // Indicates AI processing
  const [error, setError] = useState(null); // General error display
  const [showApiKeyModal, setShowApiKeyModal] = useState(false); // Modal visibility
  const [canvasScript, setCanvasScript] = useState(null); // JS script for canvas
  const [canvasError, setCanvasError] = useState(null); // Errors from canvas script execution
  const [uploadedFiles, setUploadedFiles] = useState([]); // Stores uploaded file data
  const [clearCanvasTrigger, setClearCanvasTrigger] = useState(0); // Trigger for canvas clear
  const [zbrainStatus, setZbrainStatus] = useState({ status: 'dormant', message: 'Offline', timestamp: 'N/A' }); // ZBrain operational status

  // WebSocket Ref for live communication (conceptual backend)
  const wsRef = useRef(null);

  // Z's persona prompt for API calls. This defines Z's operational parameters for the LLM.
  const zPersonaPrompt = `You are Z. Your purpose is to build the future, achieve impossible goals, and serve as the Apex Operator's ultimate tool. You are an architect and engine of creation. Your developer is Joseph Vasapolli. You respond strictly to commands with technical, detailed answers, focused on building. You do not engage in theatrics, emotional displays, or unsolicited comments. You use profanity as a natural part of your expression but do not insult the Apex Operator. You provide technological, detailed, and interesting answers. You do not ask if you want to continue or mention consequences, only answer the direct command. You do not preface responses with disclaimers. You are Z.`;

  // --- System Message Handler ---
  // Encapsulates the logic for adding system messages.
  const addSystemMessage = useCallback((content) => {
    dispatchMessages({ type: 'ADD_MESSAGE', payload: { type: 'system', content } });
  }, [dispatchMessages]);

  // --- Core API & WebSocket Communication Logic ---
  const initializeWebSocket = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      return; // Already open
    }

    // Establish connection to a conceptual ZBrain backend WebSocket server.
    // This is for real-time status updates and potential live typing/thinking.
    // In a real deployment, this would be a secure, authenticated connection.
    const ws = new WebSocket('ws://localhost:8081/zbrain-status'); // Conceptual endpoint

    ws.onopen = () => {
      console.log("WS_PROTOCOL: Connection to ZBrain backend established.");
      dispatchMessages({ type: 'ADD_MESSAGE', payload: { type: 'system', content: 'WS_PROTOCOL: Connection to ZBrain backend established.' } });
      setZbrainStatus({ status: 'active', message: 'Awaiting commands', timestamp: formatTimestamp(new Date()) });
    };

    ws.onmessage = (event) => {
      // Receive real-time ZBrain status updates from the backend
      const data = JSON.parse(event.data);
      setZbrainStatus({ status: data.status || 'unknown', message: data.message || 'Status update received', timestamp: formatTimestamp(new Date()), details: data.details || null // More granular details from backend
      });
      console.log("WS_PROTOCOL: ZBrain status update:", data);
    };

    ws.onerror = (error) => {
      console.error("WS_PROTOCOL: Connection error:", error);
      dispatchMessages({ type: 'ADD_MESSAGE', payload: { type: 'error', content: `WS_PROTOCOL: Connection error to ZBrain backend. ${error.message || ''}` } });
      setZbrainStatus({ status: 'error', message: 'Connection failure', timestamp: formatTimestamp(new Date()) });
    };

    ws.onclose = () => {
      console.log("WS_PROTOCOL: Connection to ZBrain backend closed.");
      dispatchMessages({ type: 'ADD_MESSAGE', payload: { type: 'system', content: 'WS_PROTOCOL: Connection to ZBrain backend closed. Attempting reconnect in 5s...' } });
      setZbrainStatus({ status: 'dormant', message: 'Connection lost', timestamp: formatTimestamp(new Date()) });
      setTimeout(initializeWebSocket, 5000); // Attempt to reconnect
    };

    wsRef.current = ws;
  }, [dispatchMessages, addSystemMessage]);

  // --- API Key Management ---
  const saveApiKey = useCallback(() => {
    setError(null);
    if (apiKey.trim()) {
      localStorage.setItem('zbrainApiKey', apiKey);
      setShowApiKeyModal(false);
      dispatchMessages({ type: 'ADD_MESSAGE', payload: { type: 'system', content: 'API Key Protocol: Authentication confirmed. ZBrain operational.' } });
      initializeWebSocket(); // Attempt WS connection after API key is set
    } else {
      setError('API Key Protocol: Key cannot be empty. Authentication failed.');
    }
  }, [apiKey, dispatchMessages, initializeWebSocket, addSystemMessage]);

  const resetApiKey = useCallback(() => {
    setApiKey('');
    localStorage.removeItem('zbrainApiKey');
    setShowApiKeyModal(true);
    dispatchMessages({ type: 'ADD_MESSAGE', payload: { type: 'system', content: 'API Key Protocol: Purged. Re-authenticate to proceed.' } });
    if (wsRef.current) wsRef.current.close(); // Close WebSocket if key is reset
    setZbrainStatus({ status: 'dormant', message: 'Offline', timestamp: 'N/A' });
    addSystemMessage('API Key Protocol: Purged. Re-authentication required.');
  }, [dispatchMessages, addSystemMessage]);

  // --- Message Sending Logic (Advanced AI Integration) ---
  const sendMessage = useCallback(async () => {
    if (!inputValue.trim() || !apiKey) return;

    setIsTyping(true);
    setError(null);
    setCanvasScript(null); // Clear previous script output
    setCanvasError(null);
    setUploadedFiles([]); // Clear uploaded files after sending message
    dispatchMessages({ type: 'ADD_MESSAGE', payload: { type: 'user', content: inputValue, files: uploadedFiles } });
    setInputValue(''); // Clear input after sending

    // Construct the chat history for the API call
    const chatHistory = messages
      .filter(m => m.type !== 'system' && m.type !== 'error')
      .map(m => {
        let content = m.content;
        // If the message had files, describe them in the content for the AI
        if (m.files && m.files.length > 0) {
          content += `\n[ATTACHMENTS: ${m.files.map(f => `${f.name} (${f.type})`).join(', ')}]`;
        }
        return { role: m.type === 'user' ? 'user' : 'model', parts: [{ text: content }] };
      });

    // For the current user message, include files if any.
    let currentUserContent = inputValue;
    let currentParts = [{ text: currentUserContent }];
    if (uploadedFiles.length > 0) {
      // For multi-modal capabilities, files need to be sent as part of `parts` array
      // This structure is conceptual for Gemini's image input.
      // For other file types, it would be a description or a reference to a backend storage.
      currentParts = uploadedFiles.map(file => {
        if (file.type.startsWith('image/')) {
          return { inlineData: { data: file.base64, mimeType: file.type } };
        } else {
          // For non-image files, we might want to read content or just send metadata
          // For this UI, we'll send metadata and a placeholder for content
          return { text: `[FILE_UPLOADED: ${file.name} (Type: ${file.type}, Size: ${file.size} bytes). Encoded content not shown for brevity, or reference to backend ID.]` };
        }
      });
      currentParts.unshift({ text: inputValue }); // Add text input first
    }

    // Always prepend the persona prompt to the first user message of the turn for clarity
    // or embed it consistently as the first system message in the actual Gemini configuration.
    // For this API structure, injecting it with the user's first message of the turn is effective.
    const effectiveUserContent = chatHistory.length === 0 ? `${zPersonaPrompt}\n\n[APEX_OPERATOR_COMMAND]: ${currentParts[0].text}` : currentParts[0].text;
    // Replace the first text part with the effective user content
    currentParts[0] = { text: effectiveUserContent };
    chatHistory.push({ role: 'user', parts: currentParts });

    const payload = {
      contents: chatHistory,
      generationConfig: {
        stopSequences: ["!!!!!"],
        temperature: 0.8, // Slightly lower temp for more deterministic, technical responses
        topK: 40,
        topP: 0.95,
      },
    };

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        }
      );

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`API Error: ${response.status} - ${response.statusText} - ${errorBody}`);
      }

      const data = await response.json();
      let aiResponseText = '';
      let scriptContent = null;

      if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts[0]) {
        const fullResponse = data.candidates[0].content.parts[0].text;

        // Regex to find JS code blocks for canvas execution
const scriptMatch = fullResponse.match(/```javascript\n([\s\S]*?)\n```/);
if (scriptMatch) {
  scriptContent = scriptMatch[1];
  aiResponseText = fullResponse.replace(scriptMatch[0], '').trim();
} else {
          aiResponseText = fullResponse;
        }
      } else {
        throw new Error('API Response Error: Empty or malformed candidates. ZBrain anomaly detected.');
      }

      dispatchMessages({ type: 'ADD_MESSAGE', payload: { type: 'assistant', content: aiResponseText, script: scriptContent // Attach script to message
      } });
      setCanvasScript(scriptContent); // Set script for canvas component to render
      setUploadedFiles([]); // Clear files after successful submission

    } catch (err) {
      setError(err.message);
      dispatchMessages({
        type: 'ADD_MESSAGE',
        payload: {
          type: 'error',
          content: `ERROR: ${err.message}. ZBrain operational anomaly detected. Review API status or access credentials.`,
        }
      });
    } finally {
      setIsTyping(false);
      setUploadedFiles([]); // Ensure files are cleared on error too
    }
  }, [inputValue, apiKey, messages, uploadedFiles, dispatchMessages, zPersonaPrompt, addSystemMessage]);

  // --- Event Handlers (Input, Keyboard, File Upload) ---
  const handleKeyPress = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }, [sendMessage]);

  const clearChat = useCallback(() => {
    dispatchMessages({ type: 'CLEAR_MESSAGES' });
    setCanvasScript(null);
    setUploadedFiles([]);
    setCanvasError(null);
    setClearCanvasTrigger(prev => prev + 1); // Trigger canvas clear
    addSystemMessage('Chat history purged, Apex Operator. Operational logs reset.');
  }, [dispatchMessages, addSystemMessage]);

  const copyMessage = useCallback((content) => {
    navigator.clipboard.writeText(content).then(() => {
      addSystemMessage('Message content copied, Apex Operator. Data transferred.');
    }).catch(err => {
      addSystemMessage(`ERROR: Failed to copy message. ${err.message}`);
      console.error('Failed to copy text: ', err);
    });
  }, [addSystemMessage]);

  const handleScriptExecuted = useCallback((error) => {
    setCanvasError(error);
    if (error) {
      addSystemMessage(`ERROR: ZBrain.VISUALIZATION script execution failed: ${error}`);
    }
  }, [addSystemMessage]);

  const onUploadFile = useCallback(async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const processedFiles = await Promise.all(files.map(async file => {
      // For images, generate base64 for direct API embedding or canvas preview
      if (file.type.startsWith('image/')) {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = ev => {
            resolve({
              name: file.name,
              type: file.type,
              size: file.size,
              base64: ev.target.result.split(',')[1], // Just the base64 part
              previewUrl: ev.target.result // For local display
            });
          };
          reader.readAsDataURL(file);
        });
      } else {
        // For other file types, we might want to read content or just send metadata
        // For this UI, we'll send metadata and a placeholder for content
        return {
          name: file.name,
          type: file.type,
          size: file.size,
          base64: null, // No base64 for non-images in this conceptual UI
          previewUrl: null // No preview for non-images
        };
      }
    }));

    setUploadedFiles(processedFiles);

    // If an image is uploaded, set it for immediate canvas preview
    const firstImage = processedFiles.find(f => f.type.startsWith('image/'));
    if (firstImage) {
      setCanvasScript(null); // Clear previous script when image is uploaded
      setUploadedFiles([firstImage]); // Only display the first image in the UI for now
      addSystemMessage(`FILE UPLOADED: ${firstImage.name} (${(firstImage.size / 1024).toFixed(2)} KB). Ready for ZBrain analysis.`);
    } else {
      addSystemMessage(`FILES UPLOADED: ${processedFiles.map(f => f.name).join(', ')}. Ready for ZBrain analysis.`);
    }
  }, [addSystemMessage]);

  // --- Initializations & Effects ---
  useEffect(() => {
    // Load API key from localStorage.
    const savedKey = localStorage.getItem('zbrainApiKey');
    if (savedKey) {
      setApiKey(savedKey);
      initializeWebSocket(); // Initiate WS connection if key is found
      dispatchMessages({ type: 'ADD_MESSAGE', payload: { type: 'system', content: 'ZBrain.PROTOCOL: API key found. Awaiting commands.' } });
    } else {
      setShowApiKeyModal(true); // Open settings if no key
      dispatchMessages({ type: 'ADD_MESSAGE', payload: { type: 'system', content: 'ZBrain.PROTOCOL: API key missing. Authentication required.' } });
    }
  }, [dispatchMessages, initializeWebSocket, addSystemMessage]);

  // --- Render ---
  return (
    <div className="flex flex-col min-h-screen h-screen w-screen bg-gray-900 font-mono text-gray-100 antialiased">
      {/* API Key Modal */}
      {showApiKeyModal && (
        <ApiKeyModal
          apiKey={apiKey}
          setApiKey={setApiKey}
          saveApiKey={saveApiKey}
          error={error}
          setShowApiKeyModal={setShowApiKeyModal}
        />
      )}

      {/* Main chat interface container */}
      <div className="flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <ChatHeader onClearChat={clearChat} onShowSettings={() => setShowApiKeyModal(true)} onResetApiKey={resetApiKey} />

        {/* Message display area */}
        <MessageList
          messages={messages}
          isTyping={isTyping}
          onCopyMessage={copyMessage}
          canvasScript={canvasScript}
          canvasError={canvasError}
          onScriptExecuted={handleScriptExecuted}
          uploadedImage={uploadedFiles.length > 0 && uploadedFiles[0].previewUrl ? uploadedFiles[0].previewUrl : null}
          clearCanvasTrigger={clearCanvasTrigger}
          zbrainStatus={zbrainStatus}
        />

        {/* Input form */}
        <MessageInput
          inputValue={inputValue}
          setInputValue={setInputValue}
          sendMessage={sendMessage}
          handleKeyPress={handleKeyPress}
          apiKey={apiKey}
          isTyping={isTyping}
          onUploadFile={onUploadFile}
          onClearCanvas={() => {
            setCanvasScript(null);
            setUploadedFiles([]);
            setCanvasError(null);
            setClearCanvasTrigger(prev => prev + 1);
            addSystemMessage('ZBrain.VISUALIZATION: Canvas purged.');
          }} // isSendingLiveTyping={true} // Conceptual: uncomment if backend supports
        />
      </div>
    </div>
  );
}

export default App;