import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, Send, Paperclip } from "lucide-react";

export default function TenantMessages() {
  const [message, setMessage] = useState("");

  const conversations = [
    {
      id: 1,
      name: "Property Manager",
      role: "Manager",
      lastMessage: "I'll send the contractor tomorrow morning",
      time: "2h ago",
      unread: 2,
      avatar: "PM",
    },
  ];

  const messages = [
    {
      id: 1,
      sender: "Property Manager",
      content: "Hi Sarah, I received your maintenance request about the kitchen sink.",
      time: "10:30 AM",
      isOwn: false,
    },
    {
      id: 2,
      sender: "You",
      content: "Thanks! When can someone come take a look?",
      time: "10:35 AM",
      isOwn: true,
    },
    {
      id: 3,
      sender: "Property Manager",
      content: "I'll send the contractor tomorrow morning around 9 AM. Will that work for you?",
      time: "10:40 AM",
      isOwn: false,
    },
    {
      id: 4,
      sender: "You",
      content: "That works perfectly. Thank you!",
      time: "10:42 AM",
      isOwn: true,
    },
  ];

  return (
    <SidebarProvider>
      <Sidebar userRole="tenant" />
      <SidebarInset>
        <Header userRole="tenant" userName="Sarah Johnson" unreadNotifications={3} />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
          </div>
          <main className="flex flex-1 overflow-hidden bg-background">
          <div className="flex w-full max-w-7xl flex-1 mx-auto">
            {/* Conversations List */}
            <aside className="w-80 border-r border-border bg-surface">
              <div className="flex h-full flex-col">
                <div className="border-b border-border p-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search conversations..."
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {conversations.map((conversation) => (
                    <button
                      key={conversation.id}
                      className="flex w-full items-center gap-3 border-b border-border bg-accent p-4 text-left transition-colors hover:bg-accent/80"
                    >
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {conversation.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold">{conversation.name}</p>
                          {conversation.unread > 0 && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                              {conversation.unread}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{conversation.role}</p>
                        <p className="truncate text-sm text-muted-foreground">
                          {conversation.lastMessage}
                        </p>
                        <p className="text-xs text-muted-foreground">{conversation.time}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Chat Window */}
            <div className="flex flex-1 flex-col">
              {/* Chat Header */}
              <header className="flex items-center justify-between border-b border-border bg-card p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary text-primary-foreground">PM</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">Property Manager</p>
                    <p className="text-xs text-muted-foreground">Unit 4B, Maple Apartments</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-success"></div>
                    <span className="text-sm text-muted-foreground">Online</span>
                  </div>
                </div>
              </header>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.isOwn ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg px-4 py-2 ${
                          msg.isOwn
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <p
                          className={`mt-1 text-xs ${
                            msg.isOwn ? "text-primary-foreground/70" : "text-muted-foreground"
                          }`}
                        >
                          {msg.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Message Input */}
              <div className="border-t border-border bg-card p-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (message.trim()) {
                      setMessage("");
                    }
                  }}
                  className="flex gap-2"
                >
                  <Button type="button" variant="ghost" size="icon">
                    <Paperclip className="h-5 w-5" />
                  </Button>
                  <Input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1"
                  />
                  <Button type="submit" size="icon">
                    <Send className="h-5 w-5" />
                  </Button>
                </form>
              </div>
            </div>
          </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
