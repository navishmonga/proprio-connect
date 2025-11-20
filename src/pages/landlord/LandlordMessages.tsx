import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Search, Send, Paperclip, Filter } from "lucide-react";

export default function LandlordMessages() {
  const [message, setMessage] = useState("");
  const [selectedConversation, setSelectedConversation] = useState(1);

  const conversations = [
    {
      id: 1,
      tenant: "Sarah Johnson",
      unit: "4B - Maple Apartments",
      lastMessage: "That works perfectly. Thank you!",
      time: "2h ago",
      unread: 0,
      avatar: "SJ",
      property: "Maple Apartments",
    },
    {
      id: 2,
      tenant: "Mike Wilson",
      unit: "5C - Maple Apartments",
      lastMessage: "When will the pest control visit happen?",
      time: "5h ago",
      unread: 2,
      avatar: "MW",
      property: "Maple Apartments",
    },
    {
      id: 3,
      tenant: "Jane Smith",
      unit: "2A - Maple Apartments",
      lastMessage: "Got it, thanks for the update",
      time: "1d ago",
      unread: 0,
      avatar: "JS",
      property: "Maple Apartments",
    },
    {
      id: 4,
      tenant: "Bob Johnson",
      unit: "3A - Maple Apartments",
      lastMessage: "I'll be available after 3 PM",
      time: "2d ago",
      unread: 1,
      avatar: "BJ",
      property: "Maple Apartments",
    },
  ];

  const messages = [
    {
      id: 1,
      sender: "Sarah Johnson",
      content: "Hi, I need to report a maintenance issue with the kitchen sink. It's been leaking since yesterday.",
      time: "10:15 AM",
      isOwn: false,
    },
    {
      id: 2,
      sender: "You",
      content: "Hi Sarah, thank you for letting me know. I've received your maintenance request. Can you send a photo of the leak?",
      time: "10:20 AM",
      isOwn: true,
    },
    {
      id: 3,
      sender: "Sarah Johnson",
      content: "Sure! I'll take one and send it right away.",
      time: "10:25 AM",
      isOwn: false,
    },
    {
      id: 4,
      sender: "You",
      content: "Perfect. I'll send a contractor tomorrow morning around 9 AM. Will that work for you?",
      time: "10:40 AM",
      isOwn: true,
    },
    {
      id: 5,
      sender: "Sarah Johnson",
      content: "That works perfectly. Thank you!",
      time: "10:42 AM",
      isOwn: false,
    },
  ];

  const currentConversation = conversations.find(c => c.id === selectedConversation);

  return (
    <SidebarProvider>
      <Sidebar userRole="landlord" />
      <SidebarInset>
        <Header userRole="landlord" userName="John Smith" unreadNotifications={5} />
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
                  <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search conversations..."
                      className="pl-9"
                    />
                  </div>
                  <Button variant="outline" size="sm" className="w-full">
                    <Filter className="mr-2 h-4 w-4" />
                    Filter by Property
                  </Button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {conversations.map((conversation) => (
                    <button
                      key={conversation.id}
                      onClick={() => setSelectedConversation(conversation.id)}
                      className={`flex w-full items-center gap-3 border-b border-border p-4 text-left transition-colors hover:bg-accent ${
                        selectedConversation === conversation.id ? "bg-accent" : ""
                      }`}
                    >
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {conversation.avatar}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold">{conversation.tenant}</p>
                          {conversation.unread > 0 && (
                            <Badge variant="default" className="h-5 min-w-5 px-1">
                              {conversation.unread}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{conversation.unit}</p>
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
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {currentConversation?.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{currentConversation?.tenant}</p>
                    <p className="text-xs text-muted-foreground">{currentConversation?.unit}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">Create Maintenance</Button>
                  <Button variant="outline" size="sm">Schedule Visit</Button>
                </div>
              </header>

              {/* Tenant Info Panel */}
              <div className="border-b border-border bg-surface p-4">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Lease End</p>
                    <p className="font-medium">Mar 31, 2025</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Monthly Rent</p>
                    <p className="font-medium">$1,850</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Payment Status</p>
                    <Badge className="bg-success/10 text-success">Up to date</Badge>
                  </div>
                </div>
              </div>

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
