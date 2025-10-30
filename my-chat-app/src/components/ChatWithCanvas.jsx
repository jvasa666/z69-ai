import React, { useRef, useState } from "react";
import { useDropzone } from "react-dropzone";

export default function ChatWithCanvas() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [uploadedImage, setUploadedImage] = useState(null);

  // Dropzone Setup
  const { getRootProps, getInputProps } = useDropzone({
    accept: { "image/*": [] },
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setUploadedImage(e.target.result);
        };
        reader.readAsDataURL(file);
      }
    }
  });

  function sendMessage() {
    if (!input) return;
    setMessages([...messages, { text: input, type: "user" }]);
    setInput("");
    // Simulated AI response
    setTimeout(() => {
      setMessages(messages => [
        ...messages,
        { text: "Here is your code visually split:", type: "ai", code: "function foobar() {\n  return 42;\n}" }
      ]);
    }, 600);
  }

  return (
    <div style={{
      display: "flex",
      flexDirection: "row",
      height: "80vh",
      maxWidth: "1600px",
      margin: "0 auto",
      background: "#161716",
      border: "1px solid #2a2a2a",
      borderRadius: "16px",
      boxShadow: "0 2px 12px #0006",
      overflow: "hidden"
    }}>
      {/* Canvas/Image Section */}
      <div style={{
        flex: 2,
        background: "#222",
        padding: "32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: "50%"
      }}>
        {uploadedImage ? (
          <img src={uploadedImage} alt="upload preview" style={{ maxWidth: "100%", maxHeight: "60vh", borderRadius: "8px" }} />
        ) : (
          <div style={{ color: "#bbb" }}>Upload an image and it will show up here</div>
        )}
      </div>
      {/* Chat Section */}
      <div style={{ flex: 3, display: "flex", flexDirection: "column", background: "#1a1a1a", height: "100%" }}>
        {/* Messages */}
        <div style={{ flex: 1, padding: "24px", overflowY: "auto" }}>
          {messages.map((msg, idx) =>
            <div key={idx} style={{ marginBottom: "20px", textAlign: msg.type === "user" ? "right" : "left" }}>
              {msg.type === "ai" && msg.code ? (
                // Show code as block
                <pre style={{
                  background: "#222", color: "#e6f779",
                  whiteSpace: "pre-wrap", wordBreak: "break-word",
                  padding: "12px",
                  borderRadius: "6px",
                  fontSize: "1.15em"
                }}>{msg.code}</pre>
              ) : (
                <span style={{
                  background: msg.type === "user" ? "#3674FF" : "#222",
                  color: msg.type === "user" ? "#fff" : "#fff",
                  borderRadius: "8px",
                  padding: "10px 18px",
                  display: "inline-block",
                  maxWidth: "85%",
                  fontSize: "1.2em"
                }}>
                  {msg.text}
                </span>
              )}
            </div>
          )}
        </div>
        {/* Chat Input */}
        <div style={{ display: "flex", alignItems: "center", padding: "24px", borderTop: "1px solid #282828"}}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            style={{
              flex: 1,
              fontSize: "1.3em",
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #444",
              background: "#222",
              color: "#fff",
              marginRight: "18px",
              outline: "none"
            }}
            placeholder="Type your message..."
            onKeyDown={(e) => { if(e.key==="Enter")sendMessage(); }}
          />
          <button
            onClick={sendMessage}
            style={{
              fontSize: "1.1em",
              padding: "10px 18px",
              background: "#3674FF",
              color: "#fff",
              border: "none",
              borderRadius: "7px",
              cursor: "pointer"
            }}
          >Send</button>
          <div {...getRootProps()} style={{
            marginLeft: "18px",
            border: "2px dashed #555",
            borderRadius: "6px",
            padding: "12px",
            background: "#232329",
            cursor: "pointer"
          }}>
            <input {...getInputProps()} />
            <span style={{ color: "#aaa", fontWeight: "bold", fontSize: "1.1em" }}>Upload Image</span>
          </div>
        </div>
      </div>
    </div>
  );
}
