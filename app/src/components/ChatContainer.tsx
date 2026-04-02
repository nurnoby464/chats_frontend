"use client";

import { useEffect, useRef, useState } from "react";
import useSocket from "../hook/useSocket";

interface Message {
  text: string;
  mine: boolean;
  time: string;
}

const contacts = [
  {
    name: "Ayesha Rahman",
    initials: "AR",
    color: "#EAF3DE",
    textColor: "#3B6D11",
    online: true,
  },
  {
    name: "Tanvir Hossain",
    initials: "TH",
    color: "#E6F1FB",
    textColor: "#185FA5",
    online: false,
  },
  {
    name: "Nadia Islam",
    initials: "NI",
    color: "#FAECE7",
    textColor: "#993C1D",
    online: true,
  },
  {
    name: "Rahim Chowdhury",
    initials: "RC",
    color: "#EEEDFE",
    textColor: "#534AB7",
    online: false,
  },
];

const getTime = () => {
  const now = new Date();
  return (
    now.getHours().toString().padStart(2, "0") +
    ":" +
    now.getMinutes().toString().padStart(2, "0")
  );
};

export default function ChatContainer() {
  const [messages, setMessages] = useState<Message[]>([]);

  const [input, setInput] = useState("");
  const [activeContact, setActiveContact] = useState(contacts[0]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { socket, isConnected } = useSocket();

  // ✅ listen for incoming messages from server
  useEffect(() => {
    socket.on("receive_megs", (msg: string) => {
      setMessages((prev) => [
        ...prev,
        { text: msg, mine: false, time: getTime() },
      ]);
      setIsTyping(false);
    });
    return () => {
      socket.off("receive_megs");
    };
  }, [socket]);

  // ✅ auto scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = () => {
    if (!input.trim()) return;
    const msg = input.trim();

    // add to local messages
    setMessages((prev) => [
      ...prev,
      { text: msg, mine: true, time: getTime() },
    ]);

    // ✅ emit to server
    socket.emit("message", msg);

    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleInput = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        Math.min(textareaRef.current.scrollHeight, 80) + "px";
    }
  };

  return (
    <div className="flex h-[580px] font-sans rounded-xl border border-gray-200 overflow-hidden bg-gray-50">
      {/* ── Sidebar ── */}
      <div className="w-60 bg-white border-r border-gray-100 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-800 mb-3">Messages</h2>
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
            <span className="text-gray-400 text-xs">🔍</span>
            <span className="text-xs text-gray-400">Search chats...</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {contacts.map((contact) => (
            <div
              key={contact.name}
              onClick={() => setActiveContact(contact)}
              className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${
                activeContact.name === contact.name
                  ? "bg-gray-50"
                  : "hover:bg-gray-50"
              }`}
            >
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold"
                  style={{
                    background: contact.color,
                    color: contact.textColor,
                  }}
                >
                  {contact.initials}
                </div>
                {contact.online && (
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-800 truncate">
                  {contact.name}
                </p>
                <p className="text-xs text-gray-400 truncate mt-0.5">
                  tap to chat
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main Chat ── */}
      <div className="flex-1 flex flex-col min-w-0 bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-100 px-5 py-3 flex items-center gap-3">
          <div className="relative flex-shrink-0">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold"
              style={{
                background: activeContact.color,
                color: activeContact.textColor,
              }}
            >
              {activeContact.initials}
            </div>
            {activeContact.online && (
              <div className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 rounded-full border-2 border-white" />
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-800">
              {activeContact.name}
            </p>
            <p
              className={`text-xs mt-0.5 ${activeContact.online ? "text-emerald-500" : "text-gray-400"}`}
            >
              {activeContact.online ? "● online" : "● offline"}
            </p>
          </div>
          {/* Socket status badge */}
          <div
            className={`text-xs px-2 py-1 rounded-full font-medium ${
              isConnected
                ? "bg-emerald-50 text-emerald-600"
                : "bg-red-50 text-red-500"
            }`}
          >
            {isConnected ? "🟢 connected" : "🔴 disconnected"}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-1">
          <div className="flex items-center gap-2 my-2">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">Today</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex items-end gap-2 ${msg.mine ? "flex-row-reverse" : ""} ${
                i > 0 && messages[i - 1].mine !== msg.mine ? "mt-3" : "mt-0.5"
              }`}
            >
              {/* Other person avatar */}
              {!msg.mine && (
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 mb-1"
                  style={{
                    background: activeContact.color,
                    color: activeContact.textColor,
                  }}
                >
                  {activeContact.initials}
                </div>
              )}

              <div>
                <div
                  className={`max-w-xs px-3 py-2 text-sm leading-relaxed ${
                    msg.mine
                      ? "bg-emerald-500 text-white rounded-2xl rounded-br-sm"
                      : "bg-white text-gray-800 border border-gray-100 rounded-2xl rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>
                <p
                  className={`text-xs mt-1 font-mono opacity-60 ${msg.mine ? "text-right text-gray-500" : "text-gray-400"}`}
                >
                  {msg.time}
                </p>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex items-end gap-2 mt-3">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
                style={{
                  background: activeContact.color,
                  color: activeContact.textColor,
                }}
              >
                {activeContact.initials}
              </div>
              <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1 items-center">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="bg-white border-t border-gray-100 px-4 py-3 flex items-end gap-3">
          <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50 transition-colors flex-shrink-0 text-sm">
            📎
          </button>

          <div className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-2 flex items-center gap-2 focus-within:border-emerald-400 transition-colors">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onInput={handleInput}
              rows={1}
              placeholder="Type a message..."
              className="flex-1 bg-transparent border-none outline-none text-sm text-gray-800 placeholder-gray-400 resize-none max-h-20 leading-relaxed"
            />
          </div>

          <button
            onClick={sendMessage}
            className="w-9 h-9 rounded-full bg-emerald-500 hover:bg-emerald-600 active:scale-95 flex items-center justify-center flex-shrink-0 transition-all"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
